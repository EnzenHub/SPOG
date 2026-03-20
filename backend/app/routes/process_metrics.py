from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel
from typing import List, Optional
from bson import ObjectId
from datetime import datetime
from app.models.process_metrics import ProcessMetrics, ServiceDeskStats, MonthlyStats, AvailabilityDataPoint

router = APIRouter(prefix="/api/v1/process-metrics", tags=["process-metrics"])


class ServiceDeskStatsIn(BaseModel):
    calls_to_helpdesk: int = 0
    users_called_more_than_once: int = 0
    resolved_at_first_call: int = 0
    passed_to_level_2: int = 0
    yet_to_be_resolved: int = 0


class MonthlyStatsIn(BaseModel):
    authorised_users: int = 0
    users_logged_in: int = 0
    user_transactions: int = 0
    new_connections: int = 0


class AvailabilityDataPointIn(BaseModel):
    month: str
    value: float


class ProcessMetricsCreate(BaseModel):
    business_process_id: str
    report_month: str = ""
    availability_trend: List[AvailabilityDataPointIn] = []
    csat_score: float = 0.0
    service_desk_stats: ServiceDeskStatsIn = ServiceDeskStatsIn()
    monthly_stats: MonthlyStatsIn = MonthlyStatsIn()
    process_owner_name: str = ""
    process_owner_business: str = ""
    performance_improvements: str = ""
    change_requests: str = ""
    innovations: str = ""
    planned_system_changes: str = ""


class ProcessMetricsUpdate(BaseModel):
    report_month: Optional[str] = None
    availability_trend: Optional[List[AvailabilityDataPointIn]] = None
    csat_score: Optional[float] = None
    service_desk_stats: Optional[ServiceDeskStatsIn] = None
    monthly_stats: Optional[MonthlyStatsIn] = None
    process_owner_name: Optional[str] = None
    process_owner_business: Optional[str] = None
    performance_improvements: Optional[str] = None
    change_requests: Optional[str] = None
    innovations: Optional[str] = None
    planned_system_changes: Optional[str] = None


def _serialize(m: ProcessMetrics) -> dict:
    return {
        "id": str(m.id),
        "business_process_id": str(m.business_process_id),
        "report_month": m.report_month,
        "availability_trend": [{"month": p.month, "value": p.value} for p in m.availability_trend],
        "csat_score": m.csat_score,
        "service_desk_stats": m.service_desk_stats.model_dump(),
        "monthly_stats": m.monthly_stats.model_dump(),
        "process_owner_name": m.process_owner_name,
        "process_owner_business": m.process_owner_business,
        "performance_improvements": m.performance_improvements,
        "change_requests": m.change_requests,
        "innovations": m.innovations,
        "planned_system_changes": m.planned_system_changes,
        "updated_at": m.updated_at,
    }


@router.get("", response_model=List[dict])
async def list_process_metrics(process_id: Optional[str] = Query(None)):
    """List all process metrics. Filter by process_id to get metrics for a specific process."""
    query = {}
    if process_id:
        if not ObjectId.is_valid(process_id):
            raise HTTPException(status_code=400, detail="Invalid process ID")
        query["business_process_id"] = ObjectId(process_id)

    metrics = await ProcessMetrics.find(query).to_list()
    return [_serialize(m) for m in metrics]


@router.get("/{metrics_id}", response_model=dict)
async def get_process_metrics(metrics_id: str):
    if not ObjectId.is_valid(metrics_id):
        raise HTTPException(status_code=400, detail="Invalid metrics ID")
    m = await ProcessMetrics.get(ObjectId(metrics_id))
    if not m:
        raise HTTPException(status_code=404, detail="Process metrics not found")
    return _serialize(m)


@router.post("", response_model=dict, status_code=201)
async def create_process_metrics(payload: ProcessMetricsCreate):
    if not ObjectId.is_valid(payload.business_process_id):
        raise HTTPException(status_code=400, detail="Invalid business_process_id")

    m = ProcessMetrics(
        business_process_id=ObjectId(payload.business_process_id),
        report_month=payload.report_month,
        availability_trend=[AvailabilityDataPoint(**p.model_dump()) for p in payload.availability_trend],
        csat_score=payload.csat_score,
        service_desk_stats=ServiceDeskStats(**payload.service_desk_stats.model_dump()),
        monthly_stats=MonthlyStats(**payload.monthly_stats.model_dump()),
        process_owner_name=payload.process_owner_name,
        process_owner_business=payload.process_owner_business,
        performance_improvements=payload.performance_improvements,
        change_requests=payload.change_requests,
        innovations=payload.innovations,
        planned_system_changes=payload.planned_system_changes,
    )
    await m.insert()
    return _serialize(m)


@router.put("/{metrics_id}", response_model=dict)
async def update_process_metrics(metrics_id: str, payload: ProcessMetricsUpdate):
    if not ObjectId.is_valid(metrics_id):
        raise HTTPException(status_code=400, detail="Invalid metrics ID")
    m = await ProcessMetrics.get(ObjectId(metrics_id))
    if not m:
        raise HTTPException(status_code=404, detail="Process metrics not found")

    update_data = payload.model_dump(exclude_none=True)

    if "availability_trend" in update_data:
        update_data["availability_trend"] = [
            AvailabilityDataPoint(**p) for p in update_data["availability_trend"]
        ]
    if "service_desk_stats" in update_data:
        update_data["service_desk_stats"] = ServiceDeskStats(**update_data["service_desk_stats"])
    if "monthly_stats" in update_data:
        update_data["monthly_stats"] = MonthlyStats(**update_data["monthly_stats"])

    for field, value in update_data.items():
        setattr(m, field, value)
    m.updated_at = datetime.utcnow()
    await m.save()
    return _serialize(m)


@router.delete("/{metrics_id}", status_code=204)
async def delete_process_metrics(metrics_id: str):
    if not ObjectId.is_valid(metrics_id):
        raise HTTPException(status_code=400, detail="Invalid metrics ID")
    m = await ProcessMetrics.get(ObjectId(metrics_id))
    if not m:
        raise HTTPException(status_code=404, detail="Process metrics not found")
    await m.delete()
