from beanie import Document
from pydantic import Field, ConfigDict
from typing import Optional
from datetime import datetime


class RAGRule(Document):
    """
    Configurable RAG (Red/Amber/Green) rule.
    Maps (configuration_item_type + priority + incident_status + awaiting_user_reason)
    to a RAG colour and business impact description.
    Seeded from the SPOG Colour Coding Rules table.
    """
    configuration_item_type: str        # "Applications" | "Infrastructure"
    in_spog: bool = True
    incident_priority: str              # "1" | "2" | "3" | "4"
    incident_status: str                # "Assigned" | "In Progress" | "Awaiting User Feedback" | etc.
    awaiting_user_reason: Optional[str] = None  # only relevant when status = "Awaiting User Feedback"
    rag_status: str                     # "RED" | "AMBER" | "GREEN"
    impact: str                         # e.g. "Not Available - High Impact"
    created_at: datetime = Field(default_factory=datetime.utcnow)

    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "configuration_item_type": "Applications",
                "in_spog": True,
                "incident_priority": "1",
                "incident_status": "Assigned",
                "awaiting_user_reason": None,
                "rag_status": "RED",
                "impact": "Not Available - High Impact"
            }
        }
    )

    class Settings:
        name = "rag_rules"


# -----------------------------------------------------------------------
# Default ruleset derived from the SPOG Colour Coding Rules image.
# Used to seed the database on first startup.
# -----------------------------------------------------------------------

DEFAULT_RAG_RULES = [
    # ── Applications / Priority 1 ──────────────────────────────────────
    {"configuration_item_type": "Applications", "in_spog": True, "incident_priority": "1", "incident_status": "Assigned",               "awaiting_user_reason": None,                             "rag_status": "RED",   "impact": "Not Available - High Impact"},
    {"configuration_item_type": "Applications", "in_spog": True, "incident_priority": "1", "incident_status": "In Progress",            "awaiting_user_reason": None,                             "rag_status": "RED",   "impact": "Not Available - High Impact"},
    {"configuration_item_type": "Applications", "in_spog": True, "incident_priority": "1", "incident_status": "Awaiting User Feedback", "awaiting_user_reason": "Screenshot required",            "rag_status": "RED",   "impact": "Not Available - High Impact"},
    {"configuration_item_type": "Applications", "in_spog": True, "incident_priority": "1", "incident_status": "Awaiting User Feedback", "awaiting_user_reason": "Further Information Required",   "rag_status": "RED",   "impact": "Not Available - High Impact"},
    {"configuration_item_type": "Applications", "in_spog": True, "incident_priority": "1", "incident_status": "Awaiting User Feedback", "awaiting_user_reason": "Resolution confirmation required","rag_status": "AMBER", "impact": "Monitoring"},
    {"configuration_item_type": "Applications", "in_spog": True, "incident_priority": "1", "incident_status": "Resolved",               "awaiting_user_reason": None,                             "rag_status": "GREEN", "impact": "Available"},
    {"configuration_item_type": "Applications", "in_spog": True, "incident_priority": "1", "incident_status": "New",                    "awaiting_user_reason": None,                             "rag_status": "RED",   "impact": "Not Available - High Impact"},
    {"configuration_item_type": "Applications", "in_spog": True, "incident_priority": "1", "incident_status": "Awaiting Change",        "awaiting_user_reason": None,                             "rag_status": "RED",   "impact": "Not Available - High Impact"},
    {"configuration_item_type": "Applications", "in_spog": True, "incident_priority": "1", "incident_status": "3rd Party",              "awaiting_user_reason": None,                             "rag_status": "RED",   "impact": "Not Available - High Impact"},
    {"configuration_item_type": "Applications", "in_spog": True, "incident_priority": "1", "incident_status": "Closed",                 "awaiting_user_reason": None,                             "rag_status": "GREEN", "impact": "Available"},
    {"configuration_item_type": "Applications", "in_spog": True, "incident_priority": "1", "incident_status": "Open",                   "awaiting_user_reason": None,                             "rag_status": "RED",   "impact": "Not Available - High Impact"},

    # ── Applications / Priority 2 ──────────────────────────────────────
    {"configuration_item_type": "Applications", "in_spog": True, "incident_priority": "2", "incident_status": "Assigned",               "awaiting_user_reason": None,                             "rag_status": "AMBER", "impact": "Not Available - Medium Impact"},
    {"configuration_item_type": "Applications", "in_spog": True, "incident_priority": "2", "incident_status": "In Progress",            "awaiting_user_reason": None,                             "rag_status": "AMBER", "impact": "Not Available - Medium Impact"},
    {"configuration_item_type": "Applications", "in_spog": True, "incident_priority": "2", "incident_status": "Awaiting User Feedback", "awaiting_user_reason": "Screenshot required",            "rag_status": "AMBER", "impact": "Monitoring"},
    {"configuration_item_type": "Applications", "in_spog": True, "incident_priority": "2", "incident_status": "Awaiting User Feedback", "awaiting_user_reason": "Further Information Required",   "rag_status": "AMBER", "impact": "Monitoring"},
    {"configuration_item_type": "Applications", "in_spog": True, "incident_priority": "2", "incident_status": "Awaiting User Feedback", "awaiting_user_reason": "Resolution confirmation required","rag_status": "AMBER", "impact": "Monitoring"},
    {"configuration_item_type": "Applications", "in_spog": True, "incident_priority": "2", "incident_status": "Resolved",               "awaiting_user_reason": None,                             "rag_status": "GREEN", "impact": "Available"},
    {"configuration_item_type": "Applications", "in_spog": True, "incident_priority": "2", "incident_status": "New",                    "awaiting_user_reason": None,                             "rag_status": "AMBER", "impact": "Not Available - Medium Impact"},
    {"configuration_item_type": "Applications", "in_spog": True, "incident_priority": "2", "incident_status": "Awaiting Change",        "awaiting_user_reason": None,                             "rag_status": "AMBER", "impact": "Not Available - Medium Impact"},
    {"configuration_item_type": "Applications", "in_spog": True, "incident_priority": "2", "incident_status": "3rd Party",              "awaiting_user_reason": None,                             "rag_status": "AMBER", "impact": "Not Available - Medium Impact"},
    {"configuration_item_type": "Applications", "in_spog": True, "incident_priority": "2", "incident_status": "Closed",                 "awaiting_user_reason": None,                             "rag_status": "GREEN", "impact": "Available"},
    {"configuration_item_type": "Applications", "in_spog": True, "incident_priority": "2", "incident_status": "Open",                   "awaiting_user_reason": None,                             "rag_status": "AMBER", "impact": "Not Available - Medium Impact"},

    # ── Applications / Priority 3 & 4 (GREEN for all active statuses) ──
    {"configuration_item_type": "Applications", "in_spog": True, "incident_priority": "3", "incident_status": "Assigned",               "awaiting_user_reason": None, "rag_status": "GREEN", "impact": "Monitoring"},
    {"configuration_item_type": "Applications", "in_spog": True, "incident_priority": "3", "incident_status": "In Progress",            "awaiting_user_reason": None, "rag_status": "GREEN", "impact": "Monitoring"},
    {"configuration_item_type": "Applications", "in_spog": True, "incident_priority": "3", "incident_status": "Resolved",               "awaiting_user_reason": None, "rag_status": "GREEN", "impact": "Available"},
    {"configuration_item_type": "Applications", "in_spog": True, "incident_priority": "3", "incident_status": "Closed",                 "awaiting_user_reason": None, "rag_status": "GREEN", "impact": "Available"},
    {"configuration_item_type": "Applications", "in_spog": True, "incident_priority": "3", "incident_status": "New",                    "awaiting_user_reason": None, "rag_status": "GREEN", "impact": "Monitoring"},
    {"configuration_item_type": "Applications", "in_spog": True, "incident_priority": "3", "incident_status": "Open",                   "awaiting_user_reason": None, "rag_status": "GREEN", "impact": "Monitoring"},
    {"configuration_item_type": "Applications", "in_spog": True, "incident_priority": "4", "incident_status": "Assigned",               "awaiting_user_reason": None, "rag_status": "GREEN", "impact": "Monitoring"},
    {"configuration_item_type": "Applications", "in_spog": True, "incident_priority": "4", "incident_status": "In Progress",            "awaiting_user_reason": None, "rag_status": "GREEN", "impact": "Monitoring"},
    {"configuration_item_type": "Applications", "in_spog": True, "incident_priority": "4", "incident_status": "Resolved",               "awaiting_user_reason": None, "rag_status": "GREEN", "impact": "Available"},
    {"configuration_item_type": "Applications", "in_spog": True, "incident_priority": "4", "incident_status": "Closed",                 "awaiting_user_reason": None, "rag_status": "GREEN", "impact": "Available"},
    {"configuration_item_type": "Applications", "in_spog": True, "incident_priority": "4", "incident_status": "New",                    "awaiting_user_reason": None, "rag_status": "GREEN", "impact": "Monitoring"},
    {"configuration_item_type": "Applications", "in_spog": True, "incident_priority": "4", "incident_status": "Open",                   "awaiting_user_reason": None, "rag_status": "GREEN", "impact": "Monitoring"},

    # ── Infrastructure / Priority 1 ────────────────────────────────────
    {"configuration_item_type": "Infrastructure", "in_spog": True, "incident_priority": "1", "incident_status": "Assigned",               "awaiting_user_reason": None,                             "rag_status": "RED",   "impact": "Not Available - High Impact"},
    {"configuration_item_type": "Infrastructure", "in_spog": True, "incident_priority": "1", "incident_status": "In Progress",            "awaiting_user_reason": None,                             "rag_status": "RED",   "impact": "Not Available - High Impact"},
    {"configuration_item_type": "Infrastructure", "in_spog": True, "incident_priority": "1", "incident_status": "Awaiting User Feedback", "awaiting_user_reason": "Screenshot required",            "rag_status": "RED",   "impact": "Monitoring"},
    {"configuration_item_type": "Infrastructure", "in_spog": True, "incident_priority": "1", "incident_status": "Awaiting User Feedback", "awaiting_user_reason": "Further Information Required",   "rag_status": "RED",   "impact": "Not Available - High Impact"},
    {"configuration_item_type": "Infrastructure", "in_spog": True, "incident_priority": "1", "incident_status": "Awaiting User Feedback", "awaiting_user_reason": "Resolution confirmation required","rag_status": "AMBER", "impact": "Monitoring"},
    {"configuration_item_type": "Infrastructure", "in_spog": True, "incident_priority": "1", "incident_status": "Resolved",               "awaiting_user_reason": None,                             "rag_status": "GREEN", "impact": "Available"},
    {"configuration_item_type": "Infrastructure", "in_spog": True, "incident_priority": "1", "incident_status": "New",                    "awaiting_user_reason": None,                             "rag_status": "RED",   "impact": "Not Available - High Impact"},
    {"configuration_item_type": "Infrastructure", "in_spog": True, "incident_priority": "1", "incident_status": "Awaiting Change",        "awaiting_user_reason": None,                             "rag_status": "RED",   "impact": "Not Available - High Impact"},
    {"configuration_item_type": "Infrastructure", "in_spog": True, "incident_priority": "1", "incident_status": "3rd Party",              "awaiting_user_reason": None,                             "rag_status": "RED",   "impact": "Not Available - High Impact"},
    {"configuration_item_type": "Infrastructure", "in_spog": True, "incident_priority": "1", "incident_status": "Closed",                 "awaiting_user_reason": None,                             "rag_status": "GREEN", "impact": "Available"},
    {"configuration_item_type": "Infrastructure", "in_spog": True, "incident_priority": "1", "incident_status": "Open",                   "awaiting_user_reason": None,                             "rag_status": "RED",   "impact": "Not Available - High Impact"},

    # ── Infrastructure / Priority 2 ────────────────────────────────────
    {"configuration_item_type": "Infrastructure", "in_spog": True, "incident_priority": "2", "incident_status": "Assigned",               "awaiting_user_reason": None,                             "rag_status": "AMBER", "impact": "Not Available - Medium Impact"},
    {"configuration_item_type": "Infrastructure", "in_spog": True, "incident_priority": "2", "incident_status": "In Progress",            "awaiting_user_reason": None,                             "rag_status": "AMBER", "impact": "Not Available - Medium Impact"},
    {"configuration_item_type": "Infrastructure", "in_spog": True, "incident_priority": "2", "incident_status": "Awaiting User Feedback", "awaiting_user_reason": "Screenshot required",            "rag_status": "AMBER", "impact": "Monitoring"},
    {"configuration_item_type": "Infrastructure", "in_spog": True, "incident_priority": "2", "incident_status": "Awaiting User Feedback", "awaiting_user_reason": "Further Information Required",   "rag_status": "AMBER", "impact": "Monitoring"},
    {"configuration_item_type": "Infrastructure", "in_spog": True, "incident_priority": "2", "incident_status": "Awaiting User Feedback", "awaiting_user_reason": "Resolution confirmation required","rag_status": "AMBER", "impact": "Monitoring"},
    {"configuration_item_type": "Infrastructure", "in_spog": True, "incident_priority": "2", "incident_status": "Resolved",               "awaiting_user_reason": None,                             "rag_status": "GREEN", "impact": "Available"},
    {"configuration_item_type": "Infrastructure", "in_spog": True, "incident_priority": "2", "incident_status": "New",                    "awaiting_user_reason": None,                             "rag_status": "AMBER", "impact": "Not Available - Medium Impact"},
    {"configuration_item_type": "Infrastructure", "in_spog": True, "incident_priority": "2", "incident_status": "Awaiting Change",        "awaiting_user_reason": None,                             "rag_status": "AMBER", "impact": "Not Available - Medium Impact"},
    {"configuration_item_type": "Infrastructure", "in_spog": True, "incident_priority": "2", "incident_status": "3rd Party",              "awaiting_user_reason": None,                             "rag_status": "AMBER", "impact": "Not Available - Medium Impact"},
    {"configuration_item_type": "Infrastructure", "in_spog": True, "incident_priority": "2", "incident_status": "Closed",                 "awaiting_user_reason": None,                             "rag_status": "GREEN", "impact": "Available"},
    {"configuration_item_type": "Infrastructure", "in_spog": True, "incident_priority": "2", "incident_status": "Open",                   "awaiting_user_reason": None,                             "rag_status": "AMBER", "impact": "Not Available - Medium Impact"},

    # ── Infrastructure / Priority 3 & 4 ───────────────────────────────
    {"configuration_item_type": "Infrastructure", "in_spog": True, "incident_priority": "3", "incident_status": "Assigned",   "awaiting_user_reason": None, "rag_status": "GREEN", "impact": "Monitoring"},
    {"configuration_item_type": "Infrastructure", "in_spog": True, "incident_priority": "3", "incident_status": "In Progress","awaiting_user_reason": None, "rag_status": "GREEN", "impact": "Monitoring"},
    {"configuration_item_type": "Infrastructure", "in_spog": True, "incident_priority": "3", "incident_status": "Resolved",   "awaiting_user_reason": None, "rag_status": "GREEN", "impact": "Available"},
    {"configuration_item_type": "Infrastructure", "in_spog": True, "incident_priority": "3", "incident_status": "Closed",     "awaiting_user_reason": None, "rag_status": "GREEN", "impact": "Available"},
    {"configuration_item_type": "Infrastructure", "in_spog": True, "incident_priority": "3", "incident_status": "New",        "awaiting_user_reason": None, "rag_status": "GREEN", "impact": "Monitoring"},
    {"configuration_item_type": "Infrastructure", "in_spog": True, "incident_priority": "3", "incident_status": "Open",       "awaiting_user_reason": None, "rag_status": "GREEN", "impact": "Monitoring"},
    {"configuration_item_type": "Infrastructure", "in_spog": True, "incident_priority": "4", "incident_status": "Assigned",   "awaiting_user_reason": None, "rag_status": "GREEN", "impact": "Monitoring"},
    {"configuration_item_type": "Infrastructure", "in_spog": True, "incident_priority": "4", "incident_status": "In Progress","awaiting_user_reason": None, "rag_status": "GREEN", "impact": "Monitoring"},
    {"configuration_item_type": "Infrastructure", "in_spog": True, "incident_priority": "4", "incident_status": "Resolved",   "awaiting_user_reason": None, "rag_status": "GREEN", "impact": "Available"},
    {"configuration_item_type": "Infrastructure", "in_spog": True, "incident_priority": "4", "incident_status": "Closed",     "awaiting_user_reason": None, "rag_status": "GREEN", "impact": "Available"},
    {"configuration_item_type": "Infrastructure", "in_spog": True, "incident_priority": "4", "incident_status": "New",        "awaiting_user_reason": None, "rag_status": "GREEN", "impact": "Monitoring"},
    {"configuration_item_type": "Infrastructure", "in_spog": True, "incident_priority": "4", "incident_status": "Open",       "awaiting_user_reason": None, "rag_status": "GREEN", "impact": "Monitoring"},
]


async def seed_rag_rules():
    """Insert default RAG rules if none exist yet."""
    count = await RAGRule.count()
    if count == 0:
        rules = [RAGRule(**r) for r in DEFAULT_RAG_RULES]
        await RAGRule.insert_many(rules)
        print(f"Seeded {len(rules)} RAG rules")
    else:
        print(f"RAG rules already seeded ({count} rules found)")
