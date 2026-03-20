from fastapi import APIRouter, HTTPException
from typing import List
from bson import ObjectId
from datetime import datetime
from app.models.department import Department
from app.models.application import Application

router = APIRouter(prefix="/api/v1/departments", tags=["departments"])


@router.get("", response_model=List[dict])
async def list_departments():
    departments = await Department.find_all().to_list()
    result = []
    
    for dept in departments:
        applications = await Application.find(
            Application.department_id == dept.id
        ).to_list()
        
        result.append({
            "id": str(dept.id),
            "name": dept.name,
            "directorate_id": str(dept.directorate_id),
            "status": dept.status,
            "availability": dept.availability,
            "applications_count": len(applications),
            "metadata": dept.metadata
        })
    
    return result


@router.get("/{department_id}", response_model=dict)
async def get_department(department_id: str):
    if not ObjectId.is_valid(department_id):
        raise HTTPException(status_code=400, detail="Invalid department ID")
    
    department = await Department.get(ObjectId(department_id))
    if not department:
        raise HTTPException(status_code=404, detail="Department not found")
    
    applications = await Application.find(
        Application.department_id == department.id
    ).to_list()
    
    return {
        "id": str(department.id),
        "name": department.name,
        "directorate_id": str(department.directorate_id),
        "status": department.status,
        "availability": department.availability,
        "applications": [
            {
                "id": str(app.id),
                "name": app.name,
                "status": app.status,
                "availability": app.availability
            }
            for app in applications
        ],
        "metadata": department.metadata
    }


@router.post("", response_model=dict)
async def create_department(
    name: str,
    directorate_id: str,
    availability: float = 100.0
):
    if not ObjectId.is_valid(directorate_id):
        raise HTTPException(status_code=400, detail="Invalid directorate ID")
    
    department = Department(
        name=name,
        directorate_id=ObjectId(directorate_id),
        availability=availability
    )
    await department.insert()
    
    return {
        "id": str(department.id),
        "name": department.name,
        "directorate_id": str(department.directorate_id),
        "status": department.status,
        "availability": department.availability
    }
