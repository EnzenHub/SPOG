from beanie import Document, PydanticObjectId
from pydantic import Field, ConfigDict
from typing import Optional, Dict
from datetime import datetime
from app.models.directorate import HealthStatus


class Application(Document):
    name: str
    department_id: PydanticObjectId
    status: HealthStatus = HealthStatus.HEALTHY
    availability: float = 100.0
    metadata: Dict = Field(default_factory=dict)

    # ── New fields (Phase 1) ──────────────────────────────────────────
    business_process_id: Optional[PydanticObjectId] = None   # Link to BusinessProcess
    flow_order: int = 0                                        # Position in process flow (1, 2, 3…)
    configuration_item_type: str = "Applications"             # "Applications" | "Infrastructure"
    in_spog: bool = True                                       # Whether this app is tracked in SPOG
    # ─────────────────────────────────────────────────────────────────

    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "name": "SAP ECC",
                "department_id": "65f1a2b3c4d5e6f7g8h9i0j2",
                "status": "HEALTHY",
                "availability": 99.95,
                "business_process_id": "65f1a2b3c4d5e6f7g8h9i0j5",
                "flow_order": 2,
                "configuration_item_type": "Applications",
                "in_spog": True,
                "metadata": {
                    "vendor": "SAP",
                    "criticality": "high"
                }
            }
        }
    )

    class Settings:
        name = "applications"
