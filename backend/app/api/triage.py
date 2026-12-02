from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from typing import Optional, Dict, Any, List
from datetime import datetime
import uuid

from app.db.mongodb import get_db
from app.services.ai_triage_service import analyze_triage
from app.api.auth import get_current_user

router = APIRouter(prefix="/triage", tags=["AI Triage"])

class TriageRequest(BaseModel):
    symptoms: str
    vitals: Optional[Dict[str, Any]] = None
    patient_id: Optional[str] = None
    patient_name: Optional[str] = None
    age: Optional[int] = None
    gender: Optional[str] = None

@router.post("/assess")
async def perform_triage(req: TriageRequest):
    if not req.symptoms or len(req.symptoms.strip()) < 3:
        raise HTTPException(status_code=400, detail="Please provide a valid description of symptoms.")

    # Call AI Triage engine (Gemini API with fallback)
    triage_result = await analyze_triage(req.symptoms, req.vitals)

    # Database record
    record_id = str(uuid.uuid4())
    triage_record = {
        "_id": record_id,
        "patient_id": req.patient_id or "guest",
        "patient_name": req.patient_name or "Anonymous Patient",
        "symptoms": req.symptoms,
        "vitals": req.vitals or {},
        "urgency_level": triage_result.get("urgency_level"),
        "urgency_score": triage_result.get("urgency_score"),
        "summary": triage_result.get("summary"),
        "reasoning": triage_result.get("reasoning"),
        "recommended_action": triage_result.get("recommended_action"),
        "recommended_department": triage_result.get("recommended_department"),
        "red_flags": triage_result.get("red_flags", []),
        "disclaimer": triage_result.get("disclaimer"),
        "created_at": datetime.utcnow().isoformat(),
        "status": "Pending Doctor Review"
    }

    db = get_db()
    await db["triage_assessments"].insert_one(triage_record)

    # Also automatically add to active patient queue for doctor dashboard
    queue_item = {
        "_id": str(uuid.uuid4()),
        "assessment_id": record_id,
        "patient_id": triage_record["patient_id"],
        "patient_name": triage_record["patient_name"],
        "urgency_level": triage_record["urgency_level"],
        "urgency_score": triage_record["urgency_score"],
        "department": triage_record["recommended_department"],
        "chief_complaint": req.symptoms,
        "wait_time_mins": 5,
        "status": "In Queue",
        "timestamp": datetime.utcnow().isoformat()
    }
    await db["doctor_queue"].insert_one(queue_item)

    return {
        "assessment_id": record_id,
        "triage": triage_result
    }

@router.get("/history")
async def get_triage_history(patient_id: Optional[str] = None):
    db = get_db()
    query = {"patient_id": patient_id} if patient_id else {}
    cursor = db["triage_assessments"].find(query).sort("created_at", -1)
    results = await cursor.to_list(length=50)
    return results
