from fastapi import APIRouter, HTTPException, Depends
from typing import List, Optional
from datetime import datetime
import uuid

from app.db.mongodb import get_db
from app.models.tenant import PharmacyItemCreate
from app.core.tenant_middleware import get_tenant_from_request

router = APIRouter(prefix="/pharmacy", tags=["Pharmacy & Medication Management"])

@router.get("/inventory")
async def get_inventory(hospital_id: Optional[str] = None):
    db = get_db()
    target_hosp = hospital_id or "hosp-001"
    cursor = db["pharmacy_inventory"].find({"hospital_id": target_hosp}).sort("medicine_name", 1)
    items = await cursor.to_list(length=100)

    if len(items) == 0:
        seed_inventory = [
            {
                "_id": "med-001",
                "hospital_id": target_hosp,
                "medicine_name": "Paracetamol 650mg",
                "generic_name": "Acetaminophen",
                "category": "Tablet",
                "stock_quantity": 450,
                "unit_price": 4.5,
                "reorder_level": 100,
                "batch_number": "PCM-2026-X8",
                "expiry_date": "2027-12-31",
                "manufacturer": "Cipla Pharmaceuticals"
            },
            {
                "_id": "med-002",
                "hospital_id": target_hosp,
                "medicine_name": "Amoxicillin 500mg",
                "generic_name": "Amoxicillin Trihydrate",
                "category": "Capsule",
                "stock_quantity": 40, # Low stock alert
                "unit_price": 12.0,
                "reorder_level": 50,
                "batch_number": "AMX-2025-04",
                "expiry_date": "2026-10-15",
                "manufacturer": "Sun Pharma"
            },
            {
                "_id": "med-003",
                "hospital_id": target_hosp,
                "medicine_name": "Atorvastatin 10mg",
                "generic_name": "Atorvastatin Calcium",
                "category": "Tablet",
                "stock_quantity": 180,
                "unit_price": 18.5,
                "reorder_level": 50,
                "batch_number": "ATV-2026-09",
                "expiry_date": "2028-05-20",
                "manufacturer": "Lupin Ltd"
            }
        ]
        return seed_inventory

    return items

@router.post("/inventory")
async def add_medicine_item(item: PharmacyItemCreate):
    db = get_db()
    item_id = str(uuid.uuid4())
    doc = item.dict()
    doc["_id"] = item_id
    doc["created_at"] = datetime.utcnow().isoformat()
    await db["pharmacy_inventory"].insert_one(doc)
    return doc

@router.get("/expiry-alerts")
async def get_expiry_alerts(hospital_id: Optional[str] = None):
    db = get_db()
    target_hosp = hospital_id or "hosp-001"
    items = await get_inventory(target_hosp)
    alerts = [i for i in items if i.get("stock_quantity", 0) <= i.get("reorder_level", 50)]
    return {
        "hospital_id": target_hosp,
        "low_stock_count": len(alerts),
        "items": alerts
    }
