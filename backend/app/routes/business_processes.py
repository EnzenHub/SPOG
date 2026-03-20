from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional
from bson import ObjectId
from datetime import datetime
from app.models.business_process import BusinessProcess, KPIStatus

router = APIRouter(prefix="/api/v1/business-processes", tags=["business-processes"])


class BusinessProcessCreate(BaseModel):
    name: str
    department_id: str
    flow_order: int = 0
    availability_percent: float = 100.0
    kpi_target: float = 99.0
    kpi_status: str = "Meets KPI"
    description: Optional[str] = None


class BusinessProcessUpdate(BaseModel):
    name: Optional[str] = None
    flow_order: Optional[int] = None
    availability_percent: Optional[float] = None
    kpi_target: Optional[float] = None
    kpi_status: Optional[str] = None
    description: Optional[str] = None


def _serialize(bp: BusinessProcess) -> dict:
    return {
        "id": str(bp.id),
        "name": bp.name,
        "department_id": str(bp.department_id),
        "flow_order": bp.flow_order,
        "availability_percent": bp.availability_percent,
        "kpi_target": bp.kpi_target,
        "kpi_status": bp.kpi_status,
        "description": bp.description,
        "created_at": bp.created_at,
        "updated_at": bp.updated_at,
    }


@router.get("", response_model=List[dict])
async def list_business_processes(department_id: Optional[str] = None):
    query = {}
    if department_id:
        if not ObjectId.is_valid(department_id):
            raise HTTPException(status_code=400, detail="Invalid department ID")
        query["department_id"] = ObjectId(department_id)

    processes = await BusinessProcess.find(query).sort("+flow_order").to_list()
    return [_serialize(bp) for bp in processes]


@router.get("/{process_id}", response_model=dict)
async def get_business_process(process_id: str):
    if not ObjectId.is_valid(process_id):
        raise HTTPException(status_code=400, detail="Invalid process ID")

    bp = await BusinessProcess.get(ObjectId(process_id))
    if not bp:
        raise HTTPException(status_code=404, detail="Business process not found")

    return _serialize(bp)


@router.post("", response_model=dict, status_code=201)
async def create_business_process(payload: BusinessProcessCreate):
    if not ObjectId.is_valid(payload.department_id):
        raise HTTPException(status_code=400, detail="Invalid department ID")

    try:
        kpi_status = KPIStatus(payload.kpi_status)
    except ValueError:
        raise HTTPException(status_code=400, detail=f"Invalid kpi_status. Must be one of: {[e.value for e in KPIStatus]}")

    bp = BusinessProcess(
        name=payload.name,
        department_id=ObjectId(payload.department_id),
        flow_order=payload.flow_order,
        availability_percent=payload.availability_percent,
        kpi_target=payload.kpi_target,
        kpi_status=kpi_status,
        description=payload.description,
    )
    await bp.insert()
    return _serialize(bp)


@router.put("/{process_id}", response_model=dict)
async def update_business_process(process_id: str, payload: BusinessProcessUpdate):
    if not ObjectId.is_valid(process_id):
        raise HTTPException(status_code=400, detail="Invalid process ID")

    bp = await BusinessProcess.get(ObjectId(process_id))
    if not bp:
        raise HTTPException(status_code=404, detail="Business process not found")

    update_data = payload.model_dump(exclude_none=True)
    if "kpi_status" in update_data:
        try:
            update_data["kpi_status"] = KPIStatus(update_data["kpi_status"])
        except ValueError:
            raise HTTPException(status_code=400, detail=f"Invalid kpi_status. Must be one of: {[e.value for e in KPIStatus]}")

    for field, value in update_data.items():
        setattr(bp, field, value)
    bp.updated_at = datetime.utcnow()
    await bp.save()

    return _serialize(bp)


@router.delete("/{process_id}", status_code=204)
async def delete_business_process(process_id: str):
    if not ObjectId.is_valid(process_id):
        raise HTTPException(status_code=400, detail="Invalid process ID")

    bp = await BusinessProcess.get(ObjectId(process_id))
    if not bp:
        raise HTTPException(status_code=404, detail="Business process not found")

    await bp.delete()
