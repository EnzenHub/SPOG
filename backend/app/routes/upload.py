from fastapi import APIRouter, UploadFile, File, HTTPException
from app.services.data_ingestion import (
    ingest_hierarchy_from_excel,
    ingest_incidents_from_excel,
    ingest_alerts_from_excel,
    ingest_process_metrics_from_excel,
)
from app.services.status_engine import recalculate_all_statuses

router = APIRouter(prefix="/api/v1/upload", tags=["upload"])


def _validate_excel(file: UploadFile):
    if not file.filename.endswith(('.xlsx', '.xls')):
        raise HTTPException(status_code=400, detail="File must be an Excel file (.xlsx or .xls)")


@router.post("/mapping")
async def upload_mapping(file: UploadFile = File(...)):
    """
    Upload Excel file with directorate/department/application hierarchy.

    Required columns : Directorate, Department, Application
    Optional columns : Icon, Contact Center, Business Process, Flow Order,
                       Configuration Item Type
    """
    _validate_excel(file)
    try:
        contents = await file.read()
        result = await ingest_hierarchy_from_excel(contents)
        return result
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Error processing file: {str(e)}")


@router.post("/incidents")
async def upload_incidents(file: UploadFile = File(...)):
    """
    Upload Excel file with incident data.

    Required columns : Incident ID, Application, Priority, Severity,
                       Status, Raised Date, Description
    Optional columns : Support Group, Work Log, Awaiting User Reason,
                       Impacted Directorates, Impacted Business Processes,
                       Resolution Time Hours
    """
    _validate_excel(file)
    try:
        contents = await file.read()
        result = await ingest_incidents_from_excel(contents)
        await recalculate_all_statuses()
        return result
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Error processing file: {str(e)}")


@router.post("/alerts")
async def upload_alerts(file: UploadFile = File(...)):
    """
    Upload Excel file with global alerts.

    Required columns : Alert Number, Severity, Description, Source
    Optional columns : Status
    """
    _validate_excel(file)
    try:
        contents = await file.read()
        result = await ingest_alerts_from_excel(contents)
        return result
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Error processing file: {str(e)}")


@router.post("/process-metrics")
async def upload_process_metrics(file: UploadFile = File(...)):
    """
    Upload Excel file with process metrics (CSAT, service desk stats, etc).

    Required columns : Business Process, Report Month, CSAT Score
    Optional columns : Calls to Helpdesk, Users Called More Than Once,
                       Resolved at First Call, Passed to Level 2, Yet to Resolve,
                       Authorised Users, Users Logged In, User Transactions, New Connections,
                       Process Owner Name, Business Owner, Performance Improvements,
                       Change Requests, Innovations, Planned System Changes,
                       Avail Oct, Avail Nov, Avail Dec, Avail Jan, Avail Feb
    """
    _validate_excel(file)
    try:
        contents = await file.read()
        result = await ingest_process_metrics_from_excel(contents)
        return result
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Error processing file: {str(e)}")
