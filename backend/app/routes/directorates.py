from fastapi import APIRouter, HTTPException
from typing import List
from bson import ObjectId
from datetime import datetime
from app.models.directorate import Directorate
from app.models.department import Department

router = APIRouter(prefix="/api/v1/directorates", tags=["directorates"])


@router.get("", response_model=List[dict])
async def list_directorates():
    directorates = await Directorate.find_all().to_list()
    result = []
    
    for directorate in directorates:
        departments = await Department.find(
            Department.directorate_id == directorate.id
        ).to_list()
        
        result.append({
            "id": str(directorate.id),
            "name": directorate.name,
            "icon": directorate.icon,
            "status": directorate.status,
            "contact_center": directorate.contact_center,
            "departments_count": len(departments),
            "metadata": directorate.metadata,
            "created_at": directorate.created_at,
            "updated_at": directorate.updated_at
        })
    
    return result


@router.get("/{directorate_id}", response_model=dict)
async def get_directorate(directorate_id: str):
    if not ObjectId.is_valid(directorate_id):
        raise HTTPException(status_code=400, detail="Invalid directorate ID")
    
    directorate = await Directorate.get(ObjectId(directorate_id))
    if not directorate:
        raise HTTPException(status_code=404, detail="Directorate not found")
    
    departments = await Department.find(
        Department.directorate_id == directorate.id
    ).to_list()
    
    return {
        "id": str(directorate.id),
        "name": directorate.name,
        "icon": directorate.icon,
        "status": directorate.status,
        "contact_center": directorate.contact_center,
        "departments": [
            {
                "id": str(dept.id),
                "name": dept.name,
                "status": dept.status,
                "availability": dept.availability
            }
            for dept in departments
        ],
        "metadata": directorate.metadata,
        "created_at": directorate.created_at,
        "updated_at": directorate.updated_at
    }


@router.post("", response_model=dict)
async def create_directorate(name: str, icon: str = "building", contact_center: str = None):
    directorate = Directorate(
        name=name,
        icon=icon,
        contact_center=contact_center
    )
    await directorate.insert()
    
    return {
        "id": str(directorate.id),
        "name": directorate.name,
        "icon": directorate.icon,
        "status": directorate.status,
        "contact_center": directorate.contact_center
    }


@router.put("/{directorate_id}", response_model=dict)
async def update_directorate(
    directorate_id: str,
    name: str = None,
    icon: str = None,
    contact_center: str = None
):
    if not ObjectId.is_valid(directorate_id):
        raise HTTPException(status_code=400, detail="Invalid directorate ID")
    
    directorate = await Directorate.get(ObjectId(directorate_id))
    if not directorate:
        raise HTTPException(status_code=404, detail="Directorate not found")
    
    if name:
        directorate.name = name
    if icon:
        directorate.icon = icon
    if contact_center:
        directorate.contact_center = contact_center
    
    directorate.updated_at = datetime.utcnow()
    await directorate.save()
    
    return {
        "id": str(directorate.id),
        "name": directorate.name,
        "icon": directorate.icon,
        "status": directorate.status,
        "contact_center": directorate.contact_center
    }


@router.delete("/{directorate_id}")
async def delete_directorate(directorate_id: str):
    if not ObjectId.is_valid(directorate_id):
        raise HTTPException(status_code=400, detail="Invalid directorate ID")
    
    directorate = await Directorate.get(ObjectId(directorate_id))
    if not directorate:
        raise HTTPException(status_code=404, detail="Directorate not found")
    
    await directorate.delete()
    return {"message": "Directorate deleted successfully"}
