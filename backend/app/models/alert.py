from beanie import Document
from pydantic import Field, ConfigDict
from typing import Optional
from datetime import datetime
from enum import Enum


class AlertSeverity(str, Enum):
    CRITICAL = "Critical"
    MAJOR = "Major"
    MINOR = "Minor"


class AlertStatus(str, Enum):
    ACTIVE = "Active"
    RESOLVED = "Resolved"


class Alert(Document):
    alert_number: str
    severity: AlertSeverity
    description: str
    source: str
    status: AlertStatus = AlertStatus.ACTIVE
    created_at: datetime = Field(default_factory=datetime.utcnow)
    resolved_at: Optional[datetime] = None

    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "alert_number": "Alert00100004",
                "severity": "Critical",
                "description": "Success factors under planned maintenance",
                "source": "ServiceWatch",
                "status": "Active"
            }
        }
    )

    class Settings:
        name = "alerts"
