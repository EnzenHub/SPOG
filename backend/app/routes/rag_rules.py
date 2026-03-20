from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel
from typing import List, Optional
from bson import ObjectId
from app.models.rag_rule import RAGRule, seed_rag_rules

router = APIRouter(prefix="/api/v1/rag-rules", tags=["rag-rules"])


class RAGRuleCreate(BaseModel):
    configuration_item_type: str
    in_spog: bool = True
    incident_priority: str
    incident_status: str
    awaiting_user_reason: Optional[str] = None
    rag_status: str
    impact: str


class RAGRuleUpdate(BaseModel):
    rag_status: Optional[str] = None
    impact: Optional[str] = None
    in_spog: Optional[bool] = None


def _serialize(rule: RAGRule) -> dict:
    return {
        "id": str(rule.id),
        "configuration_item_type": rule.configuration_item_type,
        "in_spog": rule.in_spog,
        "incident_priority": rule.incident_priority,
        "incident_status": rule.incident_status,
        "awaiting_user_reason": rule.awaiting_user_reason,
        "rag_status": rule.rag_status,
        "impact": rule.impact,
    }


@router.get("", response_model=List[dict])
async def list_rag_rules(
    configuration_item_type: Optional[str] = Query(None),
    incident_priority: Optional[str] = Query(None),
):
    """List all RAG rules. Optionally filter by type or priority."""
    query = {}
    if configuration_item_type:
        query["configuration_item_type"] = configuration_item_type
    if incident_priority:
        query["incident_priority"] = incident_priority

    rules = await RAGRule.find(query).sort([("configuration_item_type", 1), ("incident_priority", 1)]).to_list()
    return [_serialize(r) for r in rules]


@router.get("/lookup", response_model=dict)
async def lookup_rag_rule(
    configuration_item_type: str = Query(...),
    incident_priority: str = Query(...),
    incident_status: str = Query(...),
    awaiting_user_reason: Optional[str] = Query(None),
):
    """
    Look up a single RAG rule by exact match.
    Use this to test the rule engine logic directly.
    """
    query = {
        "configuration_item_type": configuration_item_type,
        "incident_priority": incident_priority,
        "incident_status": incident_status,
    }
    if awaiting_user_reason:
        query["awaiting_user_reason"] = awaiting_user_reason
    else:
        query["awaiting_user_reason"] = None

    rule = await RAGRule.find_one(query)
    if not rule:
        # Fallback: ignore awaiting_user_reason and return best match
        fallback_query = {
            "configuration_item_type": configuration_item_type,
            "incident_priority": incident_priority,
            "incident_status": incident_status,
        }
        rule = await RAGRule.find_one(fallback_query)

    if not rule:
        return {"rag_status": "GREEN", "impact": "Available", "matched": False}

    result = _serialize(rule)
    result["matched"] = True
    return result


@router.post("", response_model=dict, status_code=201)
async def create_rag_rule(payload: RAGRuleCreate):
    rule = RAGRule(**payload.model_dump())
    await rule.insert()
    return _serialize(rule)


@router.put("/{rule_id}", response_model=dict)
async def update_rag_rule(rule_id: str, payload: RAGRuleUpdate):
    if not ObjectId.is_valid(rule_id):
        raise HTTPException(status_code=400, detail="Invalid rule ID")
    rule = await RAGRule.get(ObjectId(rule_id))
    if not rule:
        raise HTTPException(status_code=404, detail="RAG rule not found")

    for field, value in payload.model_dump(exclude_none=True).items():
        setattr(rule, field, value)
    await rule.save()
    return _serialize(rule)


@router.delete("/{rule_id}", status_code=204)
async def delete_rag_rule(rule_id: str):
    if not ObjectId.is_valid(rule_id):
        raise HTTPException(status_code=400, detail="Invalid rule ID")
    rule = await RAGRule.get(ObjectId(rule_id))
    if not rule:
        raise HTTPException(status_code=404, detail="RAG rule not found")
    await rule.delete()


@router.post("/seed", response_model=dict)
async def reseed_rag_rules():
    """Delete all existing rules and re-seed with defaults. Admin use only."""
    await RAGRule.delete_all()
    await seed_rag_rules()
    count = await RAGRule.count()
    return {"message": f"Re-seeded {count} RAG rules"}
