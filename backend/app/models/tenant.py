from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List, Dict, Any
from datetime import datetime

# --- Tenant Hospital Model ---
class HospitalCreate(BaseModel):
    name: str
    code: str # e.g. "APOLLO_MUM", "FORTIS_DEL"
    city: str
    state: str
    address: str
    contact_phone: str
    contact_email: str
    subscription_plan: str = "Enterprise" # "Standard", "Enterprise"
    max_beds: int = 250

class HospitalResponse(HospitalCreate):
    id: str
    is_active: bool = True
    created_at: str

# --- Multi-Tenant User Model ---
class TenantUserCreate(BaseModel):
    hospital_id: str
    username: str
    email: str
    password: str
    full_name: str
    role: str # "super_admin", "hospital_admin", "doctor", "nurse", "pharmacist", "lab_tech", "accountant", "receptionist", "patient"
    phone: Optional[str] = None
    department: Optional[str] = None

# --- Multi-Tenant Patient Model ---
class TenantPatientCreate(BaseModel):
    hospital_id: str
    name: str
    age: int
    gender: str
    phone: str
    email: Optional[str] = None
    blood_group: Optional[str] = None
    medical_history: Optional[str] = None
    allergies: Optional[List[str]] = []

# --- Pharmacy Inventory Model ---
class PharmacyItemCreate(BaseModel):
    hospital_id: str
    medicine_name: str
    generic_name: str
    category: str = "Tablet" # Tablet, Syrup, Injection, Ointment
    stock_quantity: int
    unit_price: float
    reorder_level: int = 50
    batch_number: str
    expiry_date: str # YYYY-MM-DD
    manufacturer: str

# --- Laboratory Test Request Model ---
class LabTestCreate(BaseModel):
    hospital_id: str
    patient_id: str
    patient_name: str
    doctor_name: str
    test_name: str
    category: str # Pathology, Hematology, Radiology, Biochemistry
    status: str = "Sample Collected" # Requested, Sample Collected, In Analysis, Completed
    result_summary: Optional[str] = None
    normal_range: Optional[str] = None

# --- Billing Invoice Model ---
class InvoiceCreate(BaseModel):
    hospital_id: str
    patient_id: str
    patient_name: str
    consultation_fee: float = 500.0
    pharmacy_charges: float = 0.0
    lab_charges: float = 0.0
    room_charges: float = 0.0
    gst_rate_pct: float = 18.0
    payment_status: str = "Pending" # Pending, Paid, Partially Paid
    payment_method: Optional[str] = "UPI" # UPI, Card, Cash, Insurance
