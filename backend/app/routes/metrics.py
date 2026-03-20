from collections import Counter

from fastapi import APIRouter, HTTPException
from bson import ObjectId
from app.models.directorate import Directorate
from app.models.department import Department
from app.models.application import Application
from app.models.incident import Incident, ACTIVE_STATUSES
from app.models.alert import Alert, AlertStatus

router = APIRouter(prefix="/api/v1/metrics", tags=["metrics"])


@router.get("/overview")
async def get_overview_metrics():
    """Get global operational metrics"""
    applications = await Application.find_all().to_list()

    if applications:
        avg_uptime = sum(app.availability for app in applications) / len(applications)
    else:
        avg_uptime = 100.0

    active_statuses = [s.value for s in ACTIVE_STATUSES]
    active_incidents = await Incident.find(
        {"status": {"$in": active_statuses}}
    ).count()

    # Global CSAT: average of all process metrics CSAT scores
    from app.models.process_metrics import ProcessMetrics
    all_metrics = await ProcessMetrics.find_all().to_list()
    if all_metrics:
        global_csat = sum(m.csat_score for m in all_metrics) / len(all_metrics)
    else:
        global_csat = 98.0

    return {
        "average_uptime": round(avg_uptime, 2),
        "active_incidents": active_incidents,
        "global_csat": round(global_csat, 1),
    }


@router.get("/dashboard")
async def get_dashboard():
    """Get full dashboard data: all directorates + global active alerts"""
    directorates = await Directorate.find_all().to_list()
    result_dirs = []
    for d in directorates:
        departments = await Department.find(Department.directorate_id == d.id).to_list()
        result_dirs.append({
            "id": str(d.id),
            "name": d.name,
            "icon": d.icon,
            "status": d.status,
            "contact_center": d.contact_center,
            "departments_count": len(departments),
        })

    alerts = await Alert.find({"status": AlertStatus.ACTIVE}).sort("-created_at").to_list()
    result_alerts = [
        {
            "id": str(a.id),
            "alert_number": a.alert_number,
            "severity": a.severity,
            "description": a.description,
            "source": a.source,
            "created_at": a.created_at,
        }
        for a in alerts
    ]

    return {"directorates": result_dirs, "alerts": result_alerts}


@router.get("/directorate/{directorate_id}")
async def get_directorate_metrics(directorate_id: str):
    """Get full metrics for a specific directorate including business processes and process metrics"""
    if not ObjectId.is_valid(directorate_id):
        raise HTTPException(status_code=400, detail="Invalid directorate ID")

    directorate = await Directorate.get(ObjectId(directorate_id))
    if not directorate:
        raise HTTPException(status_code=404, detail="Directorate not found")

    departments = await Department.find(
        Department.directorate_id == directorate.id
    ).to_list()

    department_ids = [dept.id for dept in departments]

    applications = await Application.find(
        {"department_id": {"$in": department_ids}}
    ).to_list()

    application_ids = [app.id for app in applications]

    incidents = await Incident.find(
        {"application_id": {"$in": application_ids}}
    ).to_list()

    active_statuses = [s.value for s in ACTIVE_STATUSES]
    open_incidents = [inc for inc in incidents if inc.status in active_statuses]

    pri_counts = Counter(inc.priority for inc in incidents)
    severity_distribution = {
        "P1": pri_counts.get("P1", 0),
        "P2": pri_counts.get("P2", 0),
        "P3": pri_counts.get("P3", 0),
        "P4": pri_counts.get("P4", 0),
    }

    if applications:
        overall_health = sum(app.availability for app in applications) / len(applications)
    else:
        overall_health = 100.0

    # Business processes for all departments in this directorate
    from app.models.business_process import BusinessProcess
    from app.models.process_metrics import ProcessMetrics

    business_processes = await BusinessProcess.find(
        {"department_id": {"$in": department_ids}}
    ).sort("+flow_order").to_list()

    # Single query for all process metrics (avoids N+1 round-trips per business process)
    pm_by_bp_id = {}
    if business_processes:
        bp_ids = [bp.id for bp in business_processes]
        all_pm = await ProcessMetrics.find(
            {"business_process_id": {"$in": bp_ids}}
        ).to_list()
        pm_by_bp_id = {pm.business_process_id: pm for pm in all_pm}

    bp_list = []
    for bp in business_processes:
        metrics = pm_by_bp_id.get(bp.id)
        bp_data = {
            "id": str(bp.id),
            "name": bp.name,
            "department_id": str(bp.department_id),
            "flow_order": bp.flow_order,
            "availability_percent": bp.availability_percent,
            "kpi_target": bp.kpi_target,
            "kpi_status": bp.kpi_status,
        }
        if metrics:
            bp_data["metrics"] = {
                "id": str(metrics.id),
                "report_month": metrics.report_month,
                "availability_trend": [{"month": p.month, "value": p.value} for p in metrics.availability_trend],
                "csat_score": metrics.csat_score,
                "service_desk_stats": metrics.service_desk_stats.model_dump(),
                "monthly_stats": metrics.monthly_stats.model_dump(),
                "process_owner_name": metrics.process_owner_name,
                "process_owner_business": metrics.process_owner_business,
                "performance_improvements": metrics.performance_improvements,
                "change_requests": metrics.change_requests,
                "innovations": metrics.innovations,
                "planned_system_changes": metrics.planned_system_changes,
            }
        else:
            bp_data["metrics"] = None
        bp_list.append(bp_data)

    open_counts = Counter(str(inc.application_id) for inc in open_incidents)
    applications_payload = [
        {
            "id": str(app.id),
            "name": app.name,
            "department_id": str(app.department_id),
            "status": app.status.value,
            "availability": app.availability,
            "open_incidents": open_counts.get(str(app.id), 0),
            "business_process_id": str(app.business_process_id) if app.business_process_id else None,
            "flow_order": app.flow_order,
            "configuration_item_type": app.configuration_item_type,
            "in_spog": app.in_spog,
        }
        for app in sorted(applications, key=lambda a: (a.flow_order, a.name.lower()))
    ]

    return {
        "directorate_id": str(directorate.id),
        "directorate_name": directorate.name,
        "overall_health": round(overall_health, 2),
        "total_departments": len(departments),
        "total_applications": len(applications),
        "open_incidents": len(open_incidents),
        "severity_distribution": severity_distribution,
        "service_volume": {
            "incidents_closed": len([inc for inc in incidents if inc.status in ["Resolved", "Closed"]]),
            "incidents_raised": len(incidents)
        },
        "business_processes": bp_list,
        "applications": applications_payload,
    }
