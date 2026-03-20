from beanie import Document, PydanticObjectId
from pydantic import Field, ConfigDict
from typing import Optional
from datetime import datetime
from enum import Enum


class KPIStatus(str, Enum):
    ABOVE = "Above KPI"
    MEETS = "Meets KPI"
    BELOW = "Below KPI"


class BusinessProcess(Document):
    name: str
    department_id: PydanticObjectId
    flow_order: int = 0
    availability_percent: float = 100.0
    kpi_target: float = 99.0
    kpi_status: KPIStatus = KPIStatus.MEETS
    description: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "name": "Connections Process",
                "department_id": "65f1a2b3c4d5e6f7g8h9i0j2",
                "flow_order": 1,
                "availability_percent": 99.2,
                "kpi_target": 99.0,
                "kpi_status": "Above KPI",
                "description": "End-to-end connections business process"
            }
        }
    )

    class Settings:
        name = "business_processes"
