from beanie import Document
from pydantic import Field, ConfigDict
from typing import Optional, Dict
from datetime import datetime
from enum import Enum


class HealthStatus(str, Enum):
    HEALTHY = "HEALTHY"
    WARNING = "WARNING"
    CRITICAL = "CRITICAL"


class Directorate(Document):
    name: str
    icon: str = "building"
    status: HealthStatus = HealthStatus.HEALTHY
    contact_center: Optional[str] = None
    metadata: Dict = Field(default_factory=dict)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    
    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "name": "Finance",
                "icon": "wallet",
                "status": "HEALTHY",
                "contact_center": "Wilson House",
                "metadata": {
                    "total_departments": 4,
                    "total_applications": 12
                }
            }
        }
    )
    
    class Settings:
        name = "directorates"
