from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel
from typing import List, Optional
from bson import ObjectId
from datetime import datetime
from app.models.alert import Alert, AlertSeverity, AlertStatus

router = APIRouter(prefix="/api/v1/alerts", tags=["alerts"])


class AlertCreate(BaseModel):
    alert_number: str
    severity: str
    description: str
    source: str
    status: str = "Active"


class AlertUpdate(BaseModel):
    severity: Optional[str] = None
    description: Optional[str] = None
    source: Optional[str] = None
    status: Optional[str] = None


def _serialize(alert: Alert) -> dict:
    return {
        "id": str(alert.id),
        "alert_number": alert.alert_number,
        "severity": alert.severity,
        "description": alert.description,
        "source": alert.source,
        "status": alert.status,
        "created_at": alert.created_at,
        "resolved_at": alert.resolved_at,
    }


@router.get("", response_model=List[dict])
async def list_alerts(status: Optional[str] = Query(None)):
    """List global alerts. Filter by status=Active or status=Resolved."""
    query = {}
    if status:
        query["status"] = status
    alerts = await Alert.find(query).sort("-created_at").to_list()
    return [_serialize(a) for a in alerts]


@router.get("/{alert_id}", response_model=dict)
async def get_alert(alert_id: str):
    if not ObjectId.is_valid(alert_id):
        raise HTTPException(status_code=400, detail="Invalid alert ID")
    alert = await Alert.get(ObjectId(alert_id))
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")
    return _serialize(alert)


@router.post("", response_model=dict, status_code=201)
async def create_alert(payload: AlertCreate):
    try:
        severity = AlertSeverity(payload.severity)
        status = AlertStatus(payload.status)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    alert = Alert(
        alert_number=payload.alert_number,
        severity=severity,
        description=payload.description,
        source=payload.source,
        status=status,
    )
    await alert.insert()
    return _serialize(alert)


@router.put("/{alert_id}", response_model=dict)
async def update_alert(alert_id: str, payload: AlertUpdate):
    if not ObjectId.is_valid(alert_id):
        raise HTTPException(status_code=400, detail="Invalid alert ID")
    alert = await Alert.get(ObjectId(alert_id))
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")

    update_data = payload.model_dump(exclude_none=True)
    if "severity" in update_data:
        try:
            update_data["severity"] = AlertSeverity(update_data["severity"])
        except ValueError as e:
            raise HTTPException(status_code=400, detail=str(e))
    if "status" in update_data:
        try:
            update_data["status"] = AlertStatus(update_data["status"])
        except ValueError as e:
            raise HTTPException(status_code=400, detail=str(e))
        if update_data["status"] == AlertStatus.RESOLVED and not alert.resolved_at:
            update_data["resolved_at"] = datetime.utcnow()

    for field, value in update_data.items():
        setattr(alert, field, value)
    await alert.save()
    return _serialize(alert)


@router.delete("/{alert_id}", status_code=204)
async def delete_alert(alert_id: str):
    if not ObjectId.is_valid(alert_id):
        raise HTTPException(status_code=400, detail="Invalid alert ID")
    alert = await Alert.get(ObjectId(alert_id))
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")
    await alert.delete()
