from beanie import Document, PydanticObjectId
from pydantic import Field, ConfigDict
from typing import Optional, List
from datetime import datetime
from enum import Enum


class Priority(str, Enum):
    P1 = "P1"
    P2 = "P2"
    P3 = "P3"
    P4 = "P4"


class Severity(str, Enum):
    CRITICAL = "CRITICAL"
    MAJOR = "MAJOR"
    MINOR = "MINOR"
    LOW = "LOW"


class IncidentStatus(str, Enum):
    # Legacy values (kept for backward compatibility with existing data)
    OPEN = "Open"
    CLOSED = "Closed"
    # ServiceNow-aligned statuses
    NEW = "New"
    ASSIGNED = "Assigned"
    IN_PROGRESS = "In Progress"
    AWAITING_USER_FEEDBACK = "Awaiting User Feedback"
    AWAITING_CHANGE = "Awaiting Change"
    THIRD_PARTY = "3rd Party"
    RESOLVED = "Resolved"


# All statuses that mean the incident is still active (not yet resolved/closed)
ACTIVE_STATUSES = [
    IncidentStatus.OPEN,
    IncidentStatus.NEW,
    IncidentStatus.ASSIGNED,
    IncidentStatus.IN_PROGRESS,
    IncidentStatus.AWAITING_USER_FEEDBACK,
    IncidentStatus.AWAITING_CHANGE,
    IncidentStatus.THIRD_PARTY,
]


class Incident(Document):
    incident_id: str
    application_id: PydanticObjectId
    priority: Priority
    severity: Severity
    status: IncidentStatus
    description: str
    raised_date: datetime
    resolved_date: Optional[datetime] = None

    # ── New fields (Phase 1) ──────────────────────────────────────────
    support_group: Optional[str] = None             # SNOW Assigned Group e.g. "BASIS"
    work_log: Optional[str] = None                  # Latest work log entry
    awaiting_user_reason: Optional[str] = None      # Sub-reason for "Awaiting User Feedback"
    impacted_directorates: List[str] = Field(default_factory=list)
    impacted_business_processes: List[str] = Field(default_factory=list)
    resolution_time_hours: Optional[float] = None   # Estimated / actual resolution time
    rag_status: Optional[str] = None                # Computed by RAG engine: RED | AMBER | GREEN
    impact: Optional[str] = None                    # Computed: "Not Available - High Impact" | etc.
    # ─────────────────────────────────────────────────────────────────

    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "incident_id": "INC0506226",
                "application_id": "65f1a2b3c4d5e6f7g8h9i0j3",
                "priority": "P2",
                "severity": "MAJOR",
                "status": "In Progress",
                "description": "SAP Mobile Platform 3.0 – test incident raised",
                "raised_date": "2026-03-01T10:00:00Z",
                "support_group": "Applications - SAP",
                "work_log": "SAP Mobile Platform 3.0 (SMP 3.0) - test incident raised",
                "awaiting_user_reason": None,
                "impacted_directorates": ["General Enquiries"],
                "impacted_business_processes": ["Connections Process"],
                "resolution_time_hours": 4.0
            }
        }
    )

    class Settings:
        name = "incidents"
