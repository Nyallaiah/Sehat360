from fastapi import APIRouter, HTTPException, Depends
from typing import List, Optional
from datetime import datetime
import uuid

from app.db.mongodb import get_db
from app.models.tenant import HospitalCreate, HospitalResponse

router = APIRouter(prefix="/hospitals", tags=["Multi-Tenant Hospital Management"])

@router.get("/", response_model=List[HospitalResponse])
async def list_hospitals():
    """Lists all registered hospitals in the multi-tenant SaaS network."""
    db = get_db()
    cursor = db["hospitals"].find({}).sort("created_at", -1)
    hospitals = await cursor.to_list(length=100)
    
    # Return seed hospital network if empty
    if len(hospitals) == 0:
        seed_hospitals = [
            {
                "id": "hosp-001",
                "name": "Apollo Multi-Specialty Hospital - Mumbai",
                "code": "APOLLO_MUM",
                "city": "Mumbai",
                "state": "Maharashtra",
                "address": "Bandra Kurla Complex, Mumbai",
                "contact_phone": "+91 22 6123 4567",
                "contact_email": "mumbai.admin@apollohospitals.com",
                "subscription_plan": "Enterprise",
                "max_beds": 350,
                "is_active": True,
                "created_at": datetime.utcnow().isoformat()
            },
            {
                "id": "hosp-002",
                "name": "Fortis Healthcare - New Delhi",
                "code": "FORTIS_DEL",
                "city": "New Delhi",
                "state": "Delhi",
                "address": "Vasant Kunj, New Delhi",
                "contact_phone": "+91 11 4123 8900",
                "contact_email": "delhi.admin@fortishealthcare.com",
                "subscription_plan": "Enterprise",
                "max_beds": 400,
                "is_active": True,
                "created_at": datetime.utcnow().isoformat()
            },
            {
                "id": "hosp-003",
                "name": "Manipal Super Specialty - Bangalore",
                "code": "MANIPAL_BLR",
                "city": "Bangalore",
                "state": "Karnataka",
                "address": "HAL Airport Road, Bangalore",
                "contact_phone": "+91 80 2500 1000",
                "contact_email": "blr.admin@manipalhospitals.com",
                "subscription_plan": "Standard",
                "max_beds": 280,
                "is_active": True,
                "created_at": datetime.utcnow().isoformat()
            }
        ]
        return seed_hospitals

    return hospitals

@router.post("/", response_model=HospitalResponse)
async def create_hospital(hosp_in: HospitalCreate):
    """Creates/Onboards a new Hospital Tenant onto the platform."""
    db = get_db()
    existing = await db["hospitals"].find_one({"code": hosp_in.code})
    if existing:
        raise HTTPException(status_code=400, detail="Hospital with this code already exists")

    hosp_id = f"hosp-{str(uuid.uuid4())[:8]}"
    hosp_doc = {
        "id": hosp_id,
        "name": hosp_in.name,
        "code": hosp_in.code,
        "city": hosp_in.city,
        "state": hosp_in.state,
        "address": hosp_in.address,
        "contact_phone": hosp_in.contact_phone,
        "contact_email": hosp_in.contact_email,
        "subscription_plan": hosp_in.subscription_plan,
        "max_beds": hosp_in.max_beds,
        "is_active": True,
        "created_at": datetime.utcnow().isoformat()
    }
    
    await db["hospitals"].insert_one(hosp_doc)
    return hosp_doc
