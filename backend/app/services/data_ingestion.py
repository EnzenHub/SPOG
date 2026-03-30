import io
import pandas as pd
from typing import BinaryIO, Union
from datetime import datetime
from bson import ObjectId
from app.models.directorate import Directorate
from app.models.department import Department
from app.models.application import Application
from app.models.incident import Incident, Priority, Severity, IncidentStatus
from app.models.alert import Alert, AlertSeverity, AlertStatus
from app.models.business_process import BusinessProcess, KPIStatus
from app.models.process_metrics import ProcessMetrics, AvailabilityDataPoint, ServiceDeskStats, MonthlyStats


def _to_excel_buffer(file: Union[bytes, BinaryIO]) -> io.BytesIO:
    """Ensure we always pass a BytesIO object to pd.read_excel."""
    if isinstance(file, (bytes, bytearray)):
        return io.BytesIO(file)
    return file


def _safe_str(value, default=None):
    """Return stripped string or default if value is NaN/None."""
    if pd.isna(value) if not isinstance(value, str) else False:
        return default
    v = str(value).strip()
    return v if v else default


async def ingest_hierarchy_from_excel(file: BinaryIO):
    """
    Parse Excel mapping file and create the full hierarchy.

    Required columns : Directorate, Department, Application
    Optional columns : Icon, Contact Center, Business Process, Flow Order,
                       Configuration Item Type
    """
    df = pd.read_excel(_to_excel_buffer(file))

    required_columns = ['Directorate', 'Department', 'Application']
    if not all(col in df.columns for col in required_columns):
        raise ValueError(f"Excel must contain columns: {required_columns}")

    directorate_map = {}    # name → ObjectId
    department_map = {}     # "directorate:dept" → ObjectId
    process_map = {}        # "dept_id:process_name" → ObjectId

    for _, row in df.iterrows():
        directorate_name = _safe_str(row['Directorate'])
        department_name = _safe_str(row['Department'])
        application_name = _safe_str(row['Application'])

        if not all([directorate_name, department_name, application_name]):
            continue  # skip incomplete rows

        # ── Directorate ───────────────────────────────────────────────
        if directorate_name not in directorate_map:
            existing = await Directorate.find_one(Directorate.name == directorate_name)
            if existing:
                directorate_map[directorate_name] = existing.id
            else:
                directorate = Directorate(
                    name=directorate_name,
                    icon=_safe_str(row.get('Icon', 'building'), 'building'),
                    contact_center=_safe_str(row.get('Contact Center')) if 'Contact Center' in df.columns else None,
                )
                await directorate.insert()
                directorate_map[directorate_name] = directorate.id

        # ── Department ────────────────────────────────────────────────
        dept_key = f"{directorate_name}:{department_name}"
        if dept_key not in department_map:
            existing = await Department.find_one(
                Department.name == department_name,
                Department.directorate_id == directorate_map[directorate_name]
            )
            if existing:
                department_map[dept_key] = existing.id
            else:
                department = Department(
                    name=department_name,
                    directorate_id=directorate_map[directorate_name]
                )
                await department.insert()
                department_map[dept_key] = department.id

        # ── Business Process (optional) ───────────────────────────────
        bp_id = None
        flow_order = 0
        if 'Business Process' in df.columns:
            bp_name = _safe_str(row.get('Business Process'))
            if bp_name:
                proc_key = f"{department_map[dept_key]}:{bp_name}"
                if proc_key not in process_map:
                    existing_bp = await BusinessProcess.find_one(
                        BusinessProcess.name == bp_name,
                        BusinessProcess.department_id == department_map[dept_key]
                    )
                    if existing_bp:
                        process_map[proc_key] = existing_bp.id
                    else:
                        bp = BusinessProcess(
                            name=bp_name,
                            department_id=department_map[dept_key],
                        )
                        await bp.insert()
                        process_map[proc_key] = bp.id
                bp_id = process_map[proc_key]

            if 'Flow Order' in df.columns and not pd.isna(row.get('Flow Order')):
                try:
                    flow_order = int(row['Flow Order'])
                except (ValueError, TypeError):
                    flow_order = 0

        # ── Application ───────────────────────────────────────────────
        ci_type = _safe_str(row.get('Configuration Item Type', 'Applications'), 'Applications') \
            if 'Configuration Item Type' in df.columns else 'Applications'

        # Read per-application availability from the mapping sheet (optional column)
        app_availability = 100.0
        if 'Availability' in df.columns:
            try:
                raw_avail = row.get('Availability')
                if raw_avail is not None and not (isinstance(raw_avail, float) and pd.isna(raw_avail)):
                    app_availability = float(raw_avail)
            except (ValueError, TypeError):
                pass

        existing_app = await Application.find_one(
            Application.name == application_name,
            Application.department_id == department_map[dept_key]
        )
        if not existing_app:
            application = Application(
                name=application_name,
                department_id=department_map[dept_key],
                business_process_id=bp_id,
                flow_order=flow_order,
                configuration_item_type=ci_type,
                availability=app_availability,
            )
            await application.insert()
        else:
            # Update fields on existing record
            changed = False
            if bp_id and not existing_app.business_process_id:
                existing_app.business_process_id = bp_id
                changed = True
            if flow_order and existing_app.flow_order == 0:
                existing_app.flow_order = flow_order
                changed = True
            if ci_type != "Applications" and existing_app.configuration_item_type == "Applications":
                existing_app.configuration_item_type = ci_type
                changed = True
            # Always update availability if the column is present
            if 'Availability' in df.columns and abs(existing_app.availability - app_availability) > 0.001:
                existing_app.availability = app_availability
                changed = True
            if changed:
                existing_app.updated_at = datetime.utcnow()
                await existing_app.save()

    return {
        "directorates_created": len(directorate_map),
        "departments_created": len(department_map),
        "business_processes_created": len(process_map),
        "message": "Hierarchy imported successfully"
    }


async def ingest_incidents_from_excel(file: BinaryIO):
    """
    Parse Excel incident file and create incidents.

    Required columns : Incident ID, Application, Priority, Severity, Status,
                       Raised Date, Description
    Optional columns : Support Group, Work Log, Awaiting User Reason,
                       Impacted Directorates, Impacted Business Processes,
                       Resolution Time Hours
    """
    df = pd.read_excel(_to_excel_buffer(file))

    required_columns = ['Incident ID', 'Application', 'Priority', 'Severity',
                        'Status', 'Raised Date', 'Description']
    if not all(col in df.columns for col in required_columns):
        raise ValueError(f"Excel must contain columns: {required_columns}")

    incidents_created = 0
    incidents_skipped = 0

    for _, row in df.iterrows():
        application_name = _safe_str(row['Application'])
        if not application_name:
            continue

        application = await Application.find_one(Application.name == application_name)
        if not application:
            print(f"Warning: Application '{application_name}' not found, skipping incident")
            incidents_skipped += 1
            continue

        incident_id_val = _safe_str(row['Incident ID'])
        existing = await Incident.find_one(Incident.incident_id == incident_id_val)
        if existing:
            continue

        try:
            priority = Priority(row['Priority'])
            severity = Severity(row['Severity'])
            status = IncidentStatus(row['Status'])
        except ValueError as e:
            print(f"Warning: Invalid enum value — {e}")
            incidents_skipped += 1
            continue

        raised_date = pd.to_datetime(row['Raised Date'])

        # Optional new fields
        support_group = _safe_str(row.get('Support Group')) if 'Support Group' in df.columns else None
        work_log = _safe_str(row.get('Work Log')) if 'Work Log' in df.columns else None
        awaiting_reason = _safe_str(row.get('Awaiting User Reason')) if 'Awaiting User Reason' in df.columns else None

        impacted_dirs = []
        if 'Impacted Directorates' in df.columns and not pd.isna(row.get('Impacted Directorates', float('nan'))):
            impacted_dirs = [d.strip() for d in str(row['Impacted Directorates']).split(',') if d.strip()]

        impacted_bps = []
        if 'Impacted Business Processes' in df.columns and not pd.isna(row.get('Impacted Business Processes', float('nan'))):
            impacted_bps = [bp.strip() for bp in str(row['Impacted Business Processes']).split(',') if bp.strip()]

        resolution_time = None
        if 'Resolution Time Hours' in df.columns and not pd.isna(row.get('Resolution Time Hours', float('nan'))):
            try:
                resolution_time = float(row['Resolution Time Hours'])
            except (ValueError, TypeError):
                pass

        incident = Incident(
            incident_id=incident_id_val,
            application_id=application.id,
            priority=priority,
            severity=severity,
            status=status,
            description=_safe_str(row['Description'], ''),
            raised_date=raised_date,
            support_group=support_group,
            work_log=work_log,
            awaiting_user_reason=awaiting_reason,
            impacted_directorates=impacted_dirs,
            impacted_business_processes=impacted_bps,
            resolution_time_hours=resolution_time,
        )
        await incident.insert()
        incidents_created += 1

    return {
        "incidents_created": incidents_created,
        "incidents_skipped": incidents_skipped,
        "message": "Incidents imported successfully"
    }


async def ingest_alerts_from_excel(file: BinaryIO):
    """
    Parse Excel alerts file and create global alerts.

    Required columns : Alert Number, Severity, Description, Source
    Optional columns : Status
    """
    df = pd.read_excel(_to_excel_buffer(file))

    required_columns = ['Alert Number', 'Severity', 'Description', 'Source']
    if not all(col in df.columns for col in required_columns):
        raise ValueError(f"Excel must contain columns: {required_columns}")

    alerts_created = 0

    for _, row in df.iterrows():
        alert_number = _safe_str(row['Alert Number'])
        if not alert_number:
            continue

        existing = await Alert.find_one({"alert_number": alert_number})
        if existing:
            continue

        try:
            severity = AlertSeverity(row['Severity'])
        except ValueError:
            print(f"Warning: Invalid alert severity '{row['Severity']}', skipping")
            continue

        status_val = _safe_str(row.get('Status', 'Active'), 'Active') if 'Status' in df.columns else 'Active'
        try:
            status = AlertStatus(status_val)
        except ValueError:
            status = AlertStatus.ACTIVE

        alert = Alert(
            alert_number=alert_number,
            severity=severity,
            description=_safe_str(row['Description'], ''),
            source=_safe_str(row['Source'], ''),
            status=status,
        )
        await alert.insert()
        alerts_created += 1

    return {
        "alerts_created": alerts_created,
        "message": "Alerts imported successfully"
    }


async def ingest_process_metrics_from_excel(file: BinaryIO):
    """
    Parse Excel process metrics file and upsert ProcessMetrics records.

    Required columns : Business Process, Report Month, CSAT Score
    Optional columns : Calls to Helpdesk, Users Called More Than Once,
                       Resolved at First Call, Passed to Level 2, Yet to Resolve,
                       Authorised Users, Users Logged In, User Transactions, New Connections,
                       Process Owner Name, Business Owner, Performance Improvements,
                       Change Requests, Innovations, Planned System Changes,
                       Avail Oct, Avail Nov, Avail Dec, Avail Jan, Avail Feb
    """
    df = pd.read_excel(_to_excel_buffer(file))

    required_columns = ['Business Process', 'Report Month', 'CSAT Score']
    if not all(col in df.columns for col in required_columns):
        raise ValueError(f"Excel must contain columns: {required_columns}")

    records_created = 0
    records_updated = 0

    def _safe_int(val, default=0):
        try:
            if pd.isna(val):
                return default
            return int(val)
        except (ValueError, TypeError):
            return default

    def _safe_float(val, default=0.0):
        try:
            if pd.isna(val):
                return default
            return float(val)
        except (ValueError, TypeError):
            return default

    avail_months = ['Avail Oct', 'Avail Nov', 'Avail Dec', 'Avail Jan', 'Avail Feb']
    month_labels = ['Oct', 'Nov', 'Dec', 'Jan', 'Feb']

    for _, row in df.iterrows():
        bp_name = _safe_str(row['Business Process'])
        if not bp_name:
            continue

        bp = await BusinessProcess.find_one(BusinessProcess.name == bp_name)
        if not bp:
            print(f"Warning: Business Process '{bp_name}' not found, skipping metrics")
            continue

        availability_trend = []
        latest_avail = None
        for col, label in zip(avail_months, month_labels):
            if col in df.columns:
                val = _safe_float(row.get(col), None)
                if val is not None:
                    availability_trend.append(AvailabilityDataPoint(month=label, value=val))
                    latest_avail = val  # last non-None value = most recent month

        # Update the BusinessProcess availability_percent and kpi_status from latest trend value
        if latest_avail is not None:
            bp_changed = False
            if abs(bp.availability_percent - latest_avail) > 0.001:
                bp.availability_percent = latest_avail
                bp_changed = True
            # Derive kpi_status from availability
            if latest_avail >= 99.5:
                new_kpi = KPIStatus.ABOVE
            elif latest_avail >= 98.0:
                new_kpi = KPIStatus.MEETS
            else:
                new_kpi = KPIStatus.BELOW
            if bp.kpi_status != new_kpi:
                bp.kpi_status = new_kpi
                bp_changed = True
            if bp_changed:
                bp.updated_at = datetime.utcnow()
                await bp.save()

        service_desk = ServiceDeskStats(
            calls_to_helpdesk=_safe_int(row.get('Calls to Helpdesk', 0)),
            users_called_more_than_once=_safe_int(row.get('Users Called More Than Once', 0)),
            resolved_at_first_call=_safe_int(row.get('Resolved at First Call', 0)),
            passed_to_level_2=_safe_int(row.get('Passed to Level 2', 0)),
            yet_to_be_resolved=_safe_int(row.get('Yet to Resolve', 0)),
        )

        monthly = MonthlyStats(
            authorised_users=_safe_int(row.get('Authorised Users', 0)),
            users_logged_in=_safe_int(row.get('Users Logged In', 0)),
            user_transactions=_safe_int(row.get('User Transactions', 0)),
            new_connections=_safe_int(row.get('New Connections', 0)),
        )

        existing = await ProcessMetrics.find_one(
            ProcessMetrics.business_process_id == bp.id
        )

        if existing:
            existing.report_month = _safe_str(row['Report Month'], existing.report_month)
            existing.csat_score = _safe_float(row['CSAT Score'], existing.csat_score)
            if availability_trend:
                existing.availability_trend = availability_trend
            existing.service_desk_stats = service_desk
            existing.monthly_stats = monthly
            existing.process_owner_name = _safe_str(row.get('Process Owner Name'), existing.process_owner_name) or existing.process_owner_name
            existing.process_owner_business = _safe_str(row.get('Business Owner'), existing.process_owner_business) or existing.process_owner_business
            existing.performance_improvements = _safe_str(row.get('Performance Improvements'), existing.performance_improvements) or existing.performance_improvements
            existing.change_requests = _safe_str(row.get('Change Requests'), existing.change_requests) or existing.change_requests
            existing.innovations = _safe_str(row.get('Innovations'), existing.innovations) or existing.innovations
            existing.planned_system_changes = _safe_str(row.get('Planned System Changes'), existing.planned_system_changes) or existing.planned_system_changes
            existing.updated_at = datetime.utcnow()
            await existing.save()
            records_updated += 1
        else:
            m = ProcessMetrics(
                business_process_id=bp.id,
                report_month=_safe_str(row['Report Month'], ''),
                availability_trend=availability_trend,
                csat_score=_safe_float(row['CSAT Score'], 0.0),
                service_desk_stats=service_desk,
                monthly_stats=monthly,
                process_owner_name=_safe_str(row.get('Process Owner Name'), ''),
                process_owner_business=_safe_str(row.get('Business Owner'), ''),
                performance_improvements=_safe_str(row.get('Performance Improvements'), ''),
                change_requests=_safe_str(row.get('Change Requests'), ''),
                innovations=_safe_str(row.get('Innovations'), ''),
                planned_system_changes=_safe_str(row.get('Planned System Changes'), ''),
            )
            await m.insert()
            records_created += 1

    return {
        "records_created": records_created,
        "records_updated": records_updated,
        "message": "Process metrics imported successfully"
    }
