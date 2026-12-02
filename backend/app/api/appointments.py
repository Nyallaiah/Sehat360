from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime
import uuid

from app.db.mongodb import get_db

router = APIRouter(prefix="/appointments", tags=["Appointments"])

class AppointmentCreate(BaseModel):
    patient_id: str
    patient_name: str
    doctor_id: str
    doctor_name: str
    department: str
    date: str
    time: str
    type: str = "In-Person" # "In-Person" or "Tele-consult"
    notes: Optional[str] = None
    urgency_level: Optional[str] = "Level 3 Moderate"

class AppointmentUpdate(BaseModel):
    status: Optional[str] = None # "Scheduled", "In Consultation", "Completed", "Cancelled"
    date: Optional[str] = None
    time: Optional[str] = None

@router.get("/")
async def list_appointments(role: Optional[str] = None, user_id: Optional[str] = None):
    db = get_db()
    query = {}
    if user_id:
        if role == "doctor":
            query["doctor_id"] = user_id
        elif role == "patient":
            query["patient_id"] = user_id
            
    cursor = db["appointments"].find(query).sort("date", 1)
    items = await cursor.to_list(length=100)
    
    # Return seed data if empty
    if len(items) == 0:
        seed_appointments = [
            {
                "_id": "app-101",
                "patient_id": "p-01",
                "patient_name": "Ramesh Kumar",
                "doctor_id": "doc-01",
                "doctor_name": "Dr. Rajesh Sharma",
                "department": "Cardiology",
                "date": "2026-09-04",
                "time": "10:30 AM",
                "type": "In-Person",
                "status": "Scheduled",
                "urgency_level": "Level 2 High"
            },
            {
                "_id": "app-102",
                "patient_id": "p-02",
                "patient_name": "Priya Patel",
                "doctor_id": "doc-01",
                "doctor_name": "Dr. Rajesh Sharma",
                "department": "Cardiology",
                "date": "2026-09-04",
                "time": "11:15 AM",
                "type": "Tele-consult",
                "status": "Scheduled",
                "urgency_level": "Level 3 Moderate"
            }
        ]
        return seed_appointments

    return items

@router.post("/")
async def create_appointment(app_in: AppointmentCreate):
    db = get_db()
    app_id = f"app-{str(uuid.uuid4())[:8]}"
    doc = {
        "_id": app_id,
        "patient_id": app_in.patient_id,
        "patient_name": app_in.patient_name,
        "doctor_id": app_in.doctor_id,
        "doctor_name": app_in.doctor_name,
        "department": app_in.department,
        "date": app_in.date,
        "time": app_in.time,
        "type": app_in.type,
        "notes": app_in.notes or "",
        "status": "Scheduled",
        "urgency_level": app_in.urgency_level or "Level 3 Moderate",
        "created_at": datetime.utcnow().isoformat()
    }
    await db["appointments"].insert_one(doc)
    return doc

@router.put("/{appointment_id}")
async def update_appointment(appointment_id: str, app_up: AppointmentUpdate):
    db = get_db()
    existing = await db["appointments"].find_one({"_id": appointment_id})
    if not existing:
        raise HTTPException(status_code=404, detail="Appointment not found")

    update_fields = {}
    if app_up.status:
        update_fields["status"] = app_up.status
    if app_up.date:
        update_fields["date"] = app_up.date
    if app_up.time:
        update_fields["time"] = app_up.time

    await db["appointments"].update_one({"_id": appointment_id}, {"$set": update_fields})
    return {"message": "Appointment updated successfully", "appointment_id": appointment_id}
