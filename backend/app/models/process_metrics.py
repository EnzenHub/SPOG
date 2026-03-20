from beanie import Document, PydanticObjectId
from pydantic import BaseModel, Field, ConfigDict
from typing import Optional, List
from datetime import datetime


class AvailabilityDataPoint(BaseModel):
    month: str      # e.g. "Oct", "Nov", "Dec", "Jan", "Feb"
    value: float    # e.g. 99.2


class ServiceDeskStats(BaseModel):
    calls_to_helpdesk: int = 0
    users_called_more_than_once: int = 0
    resolved_at_first_call: int = 0
    passed_to_level_2: int = 0
    yet_to_be_resolved: int = 0


class MonthlyStats(BaseModel):
    authorised_users: int = 0
    users_logged_in: int = 0
    user_transactions: int = 0
    new_connections: int = 0


class ProcessMetrics(Document):
    business_process_id: PydanticObjectId
    report_month: str = ""          # e.g. "February 2026"
    availability_trend: List[AvailabilityDataPoint] = Field(default_factory=list)
    csat_score: float = 0.0
    service_desk_stats: ServiceDeskStats = Field(default_factory=ServiceDeskStats)
    monthly_stats: MonthlyStats = Field(default_factory=MonthlyStats)
    process_owner_name: str = ""
    process_owner_business: str = ""
    performance_improvements: str = ""
    change_requests: str = ""
    innovations: str = ""
    planned_system_changes: str = ""
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "business_process_id": "65f1a2b3c4d5e6f7g8h9i0j5",
                "report_month": "February 2026",
                "availability_trend": [
                    {"month": "Oct", "value": 98.5},
                    {"month": "Nov", "value": 99.0},
                    {"month": "Dec", "value": 99.1},
                    {"month": "Jan", "value": 99.3},
                    {"month": "Feb", "value": 99.2}
                ],
                "csat_score": 95.0,
                "service_desk_stats": {
                    "calls_to_helpdesk": 34,
                    "users_called_more_than_once": 2,
                    "resolved_at_first_call": 32,
                    "passed_to_level_2": 2,
                    "yet_to_be_resolved": 1
                },
                "monthly_stats": {
                    "authorised_users": 385,
                    "users_logged_in": 210,
                    "user_transactions": 23200,
                    "new_connections": 11200
                },
                "process_owner_name": "Mark Adolphus",
                "process_owner_business": "Steve Wood",
                "performance_improvements": "Database tuning improved quote generation by 12%\nPatch 1.23 applied to CRM",
                "change_requests": "3 New changes requests – SWO\n2 New change requests completed\n1 Rejected",
                "innovations": "Analytics on the CU library to identify CUs that need to be amended or decommissioned.",
                "planned_system_changes": "Upgrade SAP ECC to S/4HANA scheduled Q3"
            }
        }
    )

    class Settings:
        name = "process_metrics"
