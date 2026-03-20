from datetime import datetime
from app.models.directorate import Directorate, HealthStatus
from app.models.department import Department
from app.models.application import Application
from app.models.incident import Incident, ACTIVE_STATUSES
from app.models.rag_rule import RAGRule


# Map RAG string → HealthStatus
_RAG_TO_HEALTH = {
    "RED": HealthStatus.CRITICAL,
    "AMBER": HealthStatus.WARNING,
    "GREEN": HealthStatus.HEALTHY,
}


async def _lookup_rag(
    configuration_item_type: str,
    priority: str,          # "1" | "2" | "3" | "4"
    incident_status: str,
    awaiting_user_reason: str | None,
) -> tuple[str, str]:
    """
    Query the RAGRule collection for the best matching rule.
    Returns (rag_status, impact).  Falls back to GREEN/Available if no rule found.
    """
    query = {
        "configuration_item_type": configuration_item_type,
        "incident_priority": priority,
        "incident_status": incident_status,
        "awaiting_user_reason": awaiting_user_reason,
    }
    rule = await RAGRule.find_one(query)

    if not rule and awaiting_user_reason:
        # Fallback: ignore awaiting_user_reason
        fallback = {
            "configuration_item_type": configuration_item_type,
            "incident_priority": priority,
            "incident_status": incident_status,
        }
        rule = await RAGRule.find_one(fallback)

    if not rule:
        return "GREEN", "Available"

    return rule.rag_status, rule.impact


async def calculate_application_status(application: Application) -> HealthStatus:
    """
    Calculate application status by consulting the RAG rule engine for each
    active incident, then taking the worst (highest-severity) RAG result.
    Also persists rag_status + impact back to each incident.
    """
    active_statuses = [s.value for s in ACTIVE_STATUSES]
    open_incidents = await Incident.find(
        Incident.application_id == application.id,
        {"status": {"$in": active_statuses}}
    ).to_list()

    if not open_incidents:
        return HealthStatus.HEALTHY

    worst_rag = "GREEN"
    rag_priority_order = {"RED": 2, "AMBER": 1, "GREEN": 0}

    for inc in open_incidents:
        # Map Priority enum (P1→"1", P2→"2" …) to the rule table's string key
        priority_str = inc.priority.value.replace("P", "")

        rag_status, impact = await _lookup_rag(
            configuration_item_type=application.configuration_item_type,
            priority=priority_str,
            incident_status=inc.status.value,
            awaiting_user_reason=inc.awaiting_user_reason,
        )

        # Persist computed values back to the incident if they changed
        if inc.rag_status != rag_status or inc.impact != impact:
            inc.rag_status = rag_status
            inc.impact = impact
            inc.updated_at = datetime.utcnow()
            await inc.save()

        if rag_priority_order.get(rag_status, 0) > rag_priority_order.get(worst_rag, 0):
            worst_rag = rag_status

    return _RAG_TO_HEALTH.get(worst_rag, HealthStatus.HEALTHY)


async def calculate_department_status(department: Department) -> HealthStatus:
    """Calculate department status from its applications (worst wins)."""
    applications = await Application.find(
        Application.department_id == department.id
    ).to_list()

    if not applications:
        return HealthStatus.HEALTHY

    statuses = [app.status for app in applications]

    if HealthStatus.CRITICAL in statuses:
        return HealthStatus.CRITICAL
    elif HealthStatus.WARNING in statuses:
        return HealthStatus.WARNING
    return HealthStatus.HEALTHY


async def calculate_directorate_status(directorate: Directorate) -> HealthStatus:
    """Calculate directorate status from its departments (worst wins)."""
    departments = await Department.find(
        Department.directorate_id == directorate.id
    ).to_list()

    if not departments:
        return HealthStatus.HEALTHY

    statuses = [dept.status for dept in departments]

    if HealthStatus.CRITICAL in statuses:
        return HealthStatus.CRITICAL
    elif HealthStatus.WARNING in statuses:
        return HealthStatus.WARNING
    return HealthStatus.HEALTHY


async def recalculate_all_statuses():
    """Recalculate status for every entity in the hierarchy using the RAG engine."""
    print(f"[{datetime.utcnow()}] Starting status recalculation...")

    applications = await Application.find_all().to_list()
    for app in applications:
        new_status = await calculate_application_status(app)
        if app.status != new_status:
            app.status = new_status
            app.updated_at = datetime.utcnow()
            await app.save()
            print(f"  Updated application {app.name}: {new_status}")

    departments = await Department.find_all().to_list()
    for dept in departments:
        new_status = await calculate_department_status(dept)
        if dept.status != new_status:
            dept.status = new_status
            dept.updated_at = datetime.utcnow()
            await dept.save()
            print(f"  Updated department {dept.name}: {new_status}")

    directorates = await Directorate.find_all().to_list()
    for directorate in directorates:
        new_status = await calculate_directorate_status(directorate)
        if directorate.status != new_status:
            directorate.status = new_status
            directorate.updated_at = datetime.utcnow()
            await directorate.save()
            print(f"  Updated directorate {directorate.name}: {new_status}")

    print(f"[{datetime.utcnow()}] Status recalculation complete")
