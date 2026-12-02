from fastapi import APIRouter, HTTPException
from typing import List, Optional
from datetime import datetime
import uuid

from app.db.mongodb import get_db
from app.models.tenant import LabTestCreate

router = APIRouter(prefix="/laboratory", tags=["Laboratory & Diagnostics"])

@router.get("/tests")
async def get_lab_tests(hospital_id: Optional[str] = None):
    db = get_db()
    target_hosp = hospital_id or "hosp-001"
    cursor = db["laboratory_tests"].find({"hospital_id": target_hosp}).sort("created_at", -1)
    tests = await cursor.to_list(length=100)

    if len(tests) == 0:
        seed_tests = [
            {
                "_id": "lab-101",
                "hospital_id": target_hosp,
                "patient_id": "p-101",
                "patient_name": "Ramesh Chandra",
                "doctor_name": "Dr. Rajesh Sharma",
                "test_name": "Complete Blood Count (CBC) + Trop-I",
                "category": "Hematology",
                "status": "Completed",
                "result_summary": "Hemoglobin: 13.8 g/dL (Normal), WBC: 8,200 /mcL, Troponin-I: 0.02 ng/mL (Normal)",
                "created_at": datetime.utcnow().isoformat()
            },
            {
                "_id": "lab-102",
                "hospital_id": target_hosp,
                "patient_id": "p-102",
                "patient_name": "Sunita Devi",
                "doctor_name": "Dr. Rajesh Sharma",
                "test_name": "Lipid Profile & HbA1c",
                "category": "Biochemistry",
                "status": "In Analysis",
                "result_summary": "Processing sample...",
                "created_at": datetime.utcnow().isoformat()
            }
        ]
        return seed_tests

    return tests

@router.post("/tests")
async def request_lab_test(test_in: LabTestCreate):
    db = get_db()
    test_id = f"lab-{str(uuid.uuid4())[:8]}"
    doc = test_in.dict()
    doc["_id"] = test_id
    doc["created_at"] = datetime.utcnow().isoformat()
    await db["laboratory_tests"].insert_one(doc)
    return doc
