from beanie import Document, PydanticObjectId
from pydantic import Field, ConfigDict
from typing import Optional, Dict
from datetime import datetime
from app.models.directorate import HealthStatus


class Department(Document):
    name: str
    directorate_id: PydanticObjectId
    status: HealthStatus = HealthStatus.HEALTHY
    availability: float = 100.0
    metadata: Dict = Field(default_factory=dict)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    
    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "name": "Accounts Payable",
                "directorate_id": "65f1a2b3c4d5e6f7g8h9i0j1",
                "status": "HEALTHY",
                "availability": 99.98,
                "metadata": {
                    "total_applications": 3
                }
            }
        }
    )
    
    class Settings:
        name = "departments"
