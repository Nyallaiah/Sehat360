from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional, Dict, Any, List
from datetime import datetime
import uuid

from app.db.mongodb import get_db
from app.services.ai_triage_service import generate_soap_notes

router = APIRouter(prefix="/doctor", tags=["Doctor Workspace"])

class SOAPNoteRequest(BaseModel):
    patient_name: str
    symptoms: str
    vitals: Dict[str, Any]
    triage_result: Dict[str, Any]

class QueueStatusUpdate(BaseModel):
    status: str # "In Consultation", "Completed", "Referred", "Cancelled"

@router.get("/queue")
async def get_patient_queue(department: Optional[str] = None):
    db = get_db()
    query = {}
    if department:
        query["department"] = department
        
    cursor = db["doctor_queue"].find(query).sort("urgency_score", -1)
    queue = await cursor.to_list(length=100)

    # Seed default queue if empty for clinical presentation
    if len(queue) == 0:
        seed_queue = [
            {
                "_id": "q-1",
                "assessment_id": "assess-01",
                "patient_id": "p-101",
                "patient_name": "Ramesh Chandra",
                "urgency_level": "Level 1 Critical",
                "urgency_score": 94,
                "department": "Emergency & Trauma",
                "chief_complaint": "Acute chest pressure radiating to left arm, SpO2 91%",
                "wait_time_mins": 4,
                "status": "In Queue",
                "timestamp": datetime.utcnow().isoformat()
            },
            {
                "_id": "q-2",
                "assessment_id": "assess-02",
                "patient_id": "p-102",
                "patient_name": "Sunita Devi",
                "urgency_level": "Level 2 High",
                "urgency_score": 78,
                "department": "Cardiology",
                "chief_complaint": "Severe dyspnea on exertion, history of hypertension, BP 170/100",
                "wait_time_mins": 12,
                "status": "In Queue",
                "timestamp": datetime.utcnow().isoformat()
            },
            {
                "_id": "q-3",
                "assessment_id": "assess-03",
                "patient_id": "p-103",
                "patient_name": "Amit Kumar",
                "urgency_level": "Level 3 Moderate",
                "urgency_score": 52,
                "department": "General Medicine",
                "chief_complaint": "High fever with chills for 2 days, mild body ache",
                "wait_time_mins": 25,
                "status": "In Queue",
                "timestamp": datetime.utcnow().isoformat()
            }
        ]
        return seed_queue

    return queue

@router.post("/notes")
async def create_soap_notes(req: SOAPNoteRequest):
    notes = await generate_soap_notes(
        patient_name=req.patient_name,
        symptoms=req.symptoms,
        vitals=req.vitals,
        triage_result=req.triage_result
    )
    
    db = get_db()
    note_record = {
        "_id": str(uuid.uuid4()),
        "patient_name": req.patient_name,
        "soap_note": notes,
        "created_at": datetime.utcnow().isoformat()
    }
    await db["soap_notes"].insert_one(note_record)
    return note_record

@router.put("/queue/{queue_id}")
async def update_queue_status(queue_id: str, update: QueueStatusUpdate):
    db = get_db()
    await db["doctor_queue"].update_one({"_id": queue_id}, {"$set": {"status": update.status}})
    return {"message": "Queue status updated", "queue_id": queue_id, "new_status": update.status}
