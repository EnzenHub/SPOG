from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel
from typing import List, Optional
from bson import ObjectId
from datetime import datetime
from app.models.incident import Incident, Priority, Severity, IncidentStatus, ACTIVE_STATUSES

router = APIRouter(prefix="/api/v1/incidents", tags=["incidents"])


class IncidentCreate(BaseModel):
    incident_id: str
    application_id: str
    priority: Priority
    severity: Severity
    status: IncidentStatus
    description: str
    raised_date: datetime
    support_group: Optional[str] = None
    work_log: Optional[str] = None
    awaiting_user_reason: Optional[str] = None
    impacted_directorates: List[str] = []
    impacted_business_processes: List[str] = []
    resolution_time_hours: Optional[float] = None


def _serialize(inc: Incident, full: bool = False) -> dict:
    base = {
        "id": str(inc.id),
        "incident_id": inc.incident_id,
        "application_id": str(inc.application_id),
        "priority": inc.priority,
        "severity": inc.severity,
        "status": inc.status,
        "description": inc.description,
        "raised_date": inc.raised_date,
        "resolved_date": inc.resolved_date,
        "support_group": inc.support_group,
        "rag_status": inc.rag_status,
        "impact": inc.impact,
    }
    if full:
        base.update({
            "work_log": inc.work_log,
            "awaiting_user_reason": inc.awaiting_user_reason,
            "impacted_directorates": inc.impacted_directorates,
            "impacted_business_processes": inc.impacted_business_processes,
            "resolution_time_hours": inc.resolution_time_hours,
            "created_at": inc.created_at,
            "updated_at": inc.updated_at,
        })
    return base


@router.get("", response_model=List[dict])
async def list_incidents(
    application_id: Optional[str] = Query(None),
    priority: Optional[Priority] = Query(None),
    status: Optional[IncidentStatus] = Query(None),
    active_only: bool = Query(False, description="Return only non-resolved incidents"),
):
    from app.models.application import Application

    query = {}

    if application_id:
        if not ObjectId.is_valid(application_id):
            raise HTTPException(status_code=400, detail="Invalid application ID")
        query["application_id"] = ObjectId(application_id)

    if priority:
        query["priority"] = priority

    if status:
        query["status"] = status
    elif active_only:
        query["status"] = {"$in": [s.value for s in ACTIVE_STATUSES]}

    incidents = await Incident.find(query).sort("-raised_date").to_list()

    # Bulk-fetch application names to avoid N+1 queries
    app_ids = list({inc.application_id for inc in incidents if inc.application_id})
    apps = await Application.find({"_id": {"$in": app_ids}}).to_list()
    app_name_map = {str(a.id): a.name for a in apps}

    result = []
    for inc in incidents:
        d = _serialize(inc, full=True)
        d["application_name"] = app_name_map.get(str(inc.application_id))
        result.append(d)
    return result


@router.get("/by-directorate/{directorate_id}", response_model=List[dict])
async def list_incidents_by_directorate(
    directorate_id: str,
    active_only: bool = Query(False),
):
    """
    Get all incidents for applications under a given directorate.
    IMPORTANT: Must be defined BEFORE /{incident_id} to avoid route conflict.
    """
    if not ObjectId.is_valid(directorate_id):
        raise HTTPException(status_code=400, detail="Invalid directorate ID")

    from app.models.directorate import Directorate
    from app.models.department import Department
    from app.models.application import Application

    directorate = await Directorate.get(ObjectId(directorate_id))
    if not directorate:
        raise HTTPException(status_code=404, detail="Directorate not found")

    departments = await Department.find(Department.directorate_id == directorate.id).to_list()
    dept_ids = [d.id for d in departments]

    applications = await Application.find({"department_id": {"$in": dept_ids}}).to_list()
    app_ids = [a.id for a in applications]
    app_name_map = {str(a.id): a.name for a in applications}

    query: dict = {"application_id": {"$in": app_ids}}
    if active_only:
        query["status"] = {"$in": [s.value for s in ACTIVE_STATUSES]}

    incidents = await Incident.find(query).sort("-raised_date").to_list()
    result = []
    for inc in incidents:
        d = _serialize(inc, full=True)
        d["application_name"] = app_name_map.get(str(inc.application_id))
        result.append(d)
    return result


@router.get("/{incident_id}", response_model=dict)
async def get_incident(incident_id: str):
    if not ObjectId.is_valid(incident_id):
        raise HTTPException(status_code=400, detail="Invalid incident ID")

    incident = await Incident.get(ObjectId(incident_id))
    if not incident:
        raise HTTPException(status_code=404, detail="Incident not found")

    # Enrich with application name
    from app.models.application import Application
    app = await Application.get(incident.application_id)

    result = _serialize(incident, full=True)
    result["application_name"] = app.name if app else None
    return result


@router.post("", response_model=dict, status_code=201)
async def create_incident(payload: IncidentCreate):
    if not ObjectId.is_valid(payload.application_id):
        raise HTTPException(status_code=400, detail="Invalid application ID")

    incident = Incident(
        incident_id=payload.incident_id,
        application_id=ObjectId(payload.application_id),
        priority=payload.priority,
        severity=payload.severity,
        status=payload.status,
        description=payload.description,
        raised_date=payload.raised_date,
        support_group=payload.support_group,
        work_log=payload.work_log,
        awaiting_user_reason=payload.awaiting_user_reason,
        impacted_directorates=payload.impacted_directorates,
        impacted_business_processes=payload.impacted_business_processes,
        resolution_time_hours=payload.resolution_time_hours,
    )
    await incident.insert()
    return _serialize(incident, full=True)
