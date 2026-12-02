from fastapi import APIRouter, HTTPException
from typing import List, Optional
from datetime import datetime
import uuid

from app.db.mongodb import get_db
from app.models.tenant import InvoiceCreate

router = APIRouter(prefix="/billing", tags=["Billing & Revenue Management"])

@router.get("/invoices")
async def get_invoices(hospital_id: Optional[str] = None):
    db = get_db()
    target_hosp = hospital_id or "hosp-001"
    cursor = db["bills"].find({"hospital_id": target_hosp}).sort("created_at", -1)
    invoices = await cursor.to_list(length=100)

    if len(invoices) == 0:
        seed_invoices = [
            {
                "_id": "inv-501",
                "hospital_id": target_hosp,
                "patient_id": "p-101",
                "patient_name": "Ramesh Chandra",
                "consultation_fee": 800.0,
                "pharmacy_charges": 350.0,
                "lab_charges": 1200.0,
                "subtotal": 2350.0,
                "gst_amount": 423.0, # 18% GST
                "total_amount": 2773.0,
                "payment_status": "Paid",
                "payment_method": "UPI",
                "created_at": datetime.utcnow().isoformat()
            },
            {
                "_id": "inv-502",
                "hospital_id": target_hosp,
                "patient_id": "p-102",
                "patient_name": "Sunita Devi",
                "consultation_fee": 800.0,
                "pharmacy_charges": 620.0,
                "lab_charges": 1500.0,
                "subtotal": 2920.0,
                "gst_amount": 525.6,
                "total_amount": 3445.6,
                "payment_status": "Pending",
                "payment_method": "Insurance",
                "created_at": datetime.utcnow().isoformat()
            }
        ]
        return seed_invoices

    return invoices

@router.post("/invoices")
async def create_invoice(inv_in: InvoiceCreate):
    db = get_db()
    inv_id = f"inv-{str(uuid.uuid4())[:8]}"
    subtotal = inv_in.consultation_fee + inv_in.pharmacy_charges + inv_in.lab_charges + inv_in.room_charges
    gst_amount = round(subtotal * (inv_in.gst_rate_pct / 100.0), 2)
    total_amount = round(subtotal + gst_amount, 2)

    doc = inv_in.dict()
    doc["_id"] = inv_id
    doc["subtotal"] = subtotal
    doc["gst_amount"] = gst_amount
    doc["total_amount"] = total_amount
    doc["created_at"] = datetime.utcnow().isoformat()

    await db["bills"].insert_one(doc)
    return doc
