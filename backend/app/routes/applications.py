from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel
from typing import List, Optional
from bson import ObjectId
from datetime import datetime
from app.models.application import Application
from app.models.incident import Incident, ACTIVE_STATUSES

router = APIRouter(prefix="/api/v1/applications", tags=["applications"])


class ApplicationCreate(BaseModel):
    name: str
    department_id: str
    availability: float = 100.0
    business_process_id: Optional[str] = None
    flow_order: int = 0
    configuration_item_type: str = "Applications"
    in_spog: bool = True


class ApplicationUpdate(BaseModel):
    name: Optional[str] = None
    availability: Optional[float] = None
    business_process_id: Optional[str] = None
    flow_order: Optional[int] = None
    configuration_item_type: Optional[str] = None
    in_spog: Optional[bool] = None


def _serialize(app: Application, open_incidents: int = 0) -> dict:
    return {
        "id": str(app.id),
        "name": app.name,
        "department_id": str(app.department_id),
        "status": app.status,
        "availability": app.availability,
        "open_incidents": open_incidents,
        "business_process_id": str(app.business_process_id) if app.business_process_id else None,
        "flow_order": app.flow_order,
        "configuration_item_type": app.configuration_item_type,
        "in_spog": app.in_spog,
        "metadata": app.metadata,
    }


@router.get("", response_model=List[dict])
async def list_applications(
    department_id: Optional[str] = Query(None),
    business_process_id: Optional[str] = Query(None),
):
    query = {}
    if department_id:
        if not ObjectId.is_valid(department_id):
            raise HTTPException(status_code=400, detail="Invalid department ID")
        query["department_id"] = ObjectId(department_id)
    if business_process_id:
        if not ObjectId.is_valid(business_process_id):
            raise HTTPException(status_code=400, detail="Invalid business process ID")
        query["business_process_id"] = ObjectId(business_process_id)

    applications = await Application.find(query).sort("+flow_order").to_list()
    result = []

    active_statuses = [s.value for s in ACTIVE_STATUSES]
    for app in applications:
        count = await Incident.find(
            Incident.application_id == app.id,
            {"status": {"$in": active_statuses}}
        ).count()
        result.append(_serialize(app, open_incidents=count))

    return result


@router.get("/with-rag-status", response_model=List[dict])
async def list_applications_with_rag():
    """
    Return all applications with their current RAG status and open incident count.
    Used by the global Incidents screen left panel.
    IMPORTANT: This route must be defined BEFORE /{application_id} to avoid
    FastAPI matching 'with-rag-status' as a path parameter.
    """
    applications = await Application.find_all().sort("+name").to_list()
    active_statuses = [s.value for s in ACTIVE_STATUSES]
    result = []

    for app in applications:
        incidents = await Incident.find(
            Incident.application_id == app.id,
            {"status": {"$in": active_statuses}}
        ).to_list()

        # Determine RAG from worst incident
        rag = "GREEN"
        for inc in incidents:
            if inc.rag_status == "RED":
                rag = "RED"
                break
            elif inc.rag_status == "AMBER" and rag != "RED":
                rag = "AMBER"

        result.append({
            "id": str(app.id),
            "name": app.name,
            "department_id": str(app.department_id),
            "status": app.status,
            "availability": app.availability,
            "rag_status": rag,
            "open_incidents": len(incidents),
            "configuration_item_type": app.configuration_item_type,
            "in_spog": app.in_spog,
        })

    return result


@router.get("/{application_id}", response_model=dict)
async def get_application(application_id: str):
    if not ObjectId.is_valid(application_id):
        raise HTTPException(status_code=400, detail="Invalid application ID")

    application = await Application.get(ObjectId(application_id))
    if not application:
        raise HTTPException(status_code=404, detail="Application not found")

    incidents = await Incident.find(
        Incident.application_id == application.id
    ).sort("-raised_date").to_list()

    result = _serialize(application)
    result["incidents"] = [
        {
            "id": str(inc.id),
            "incident_id": inc.incident_id,
            "priority": inc.priority,
            "severity": inc.severity,
            "status": inc.status,
            "description": inc.description,
            "raised_date": inc.raised_date,
            "support_group": inc.support_group,
            "rag_status": inc.rag_status,
            "impact": inc.impact,
        }
        for inc in incidents
    ]
    return result


@router.post("", response_model=dict, status_code=201)
async def create_application(payload: ApplicationCreate):
    if not ObjectId.is_valid(payload.department_id):
        raise HTTPException(status_code=400, detail="Invalid department ID")

    bp_id = None
    if payload.business_process_id:
        if not ObjectId.is_valid(payload.business_process_id):
            raise HTTPException(status_code=400, detail="Invalid business process ID")
        bp_id = ObjectId(payload.business_process_id)

    application = Application(
        name=payload.name,
        department_id=ObjectId(payload.department_id),
        availability=payload.availability,
        business_process_id=bp_id,
        flow_order=payload.flow_order,
        configuration_item_type=payload.configuration_item_type,
        in_spog=payload.in_spog,
    )
    await application.insert()
    return _serialize(application)


@router.put("/{application_id}", response_model=dict)
async def update_application(application_id: str, payload: ApplicationUpdate):
    if not ObjectId.is_valid(application_id):
        raise HTTPException(status_code=400, detail="Invalid application ID")

    application = await Application.get(ObjectId(application_id))
    if not application:
        raise HTTPException(status_code=404, detail="Application not found")

    update_data = payload.model_dump(exclude_none=True)
    if "business_process_id" in update_data:
        if update_data["business_process_id"] and not ObjectId.is_valid(update_data["business_process_id"]):
            raise HTTPException(status_code=400, detail="Invalid business process ID")
        update_data["business_process_id"] = ObjectId(update_data["business_process_id"]) if update_data["business_process_id"] else None

    for field, value in update_data.items():
        setattr(application, field, value)
    application.updated_at = datetime.utcnow()
    await application.save()
    return _serialize(application)
