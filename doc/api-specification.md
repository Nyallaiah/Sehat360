# API Specification - Sehat360

This document defines the RESTful API endpoints, request schemas, and responses for the **Sehat360 - AI Healthcare Platform**. While fully simulated in-memory for this frontend prototype, this contract mirrors the schema required for a production FastAPI backend.

---

## 1. Authentication Endpoints

### 1.1 POST `/api/v1/auth/login`
Authenticates users and returns role-based details.

* **Request Body**:
```json
{
  "email": "patient@sehat360.com",
  "password": "Password123"
}
```
* **Success Response (200 OK)**:
```json
{
  "access_token": "mock-jwt-token-string",
  "token_type": "bearer",
  "user": {
    "id": "usr_pat_01",
    "email": "patient@sehat360.com",
    "role": "patient",
    "profile": {
      "id": "pat_01",
      "name": "Aarav Sharma",
      "age": 28,
      "gender": "Male"
    }
  }
}
```

### 1.2 POST `/api/v1/auth/register`
Registers a new patient.

* **Request Body**:
```json
{
  "name": "Priya Patel",
  "email": "priya@sehat360.com",
  "password": "Password123",
  "age": 34,
  "gender": "Female",
  "phone": "+919876543210"
}
```
* **Success Response (201 Created)**:
```json
{
  "success": true,
  "message": "User registered successfully",
  "userId": "usr_pat_new"
}
```

---

## 2. Patient & AI Triage Endpoints

### 2.1 POST `/api/v1/triage/assess`
Submits symptoms to the simulated AI engine to compute urgency.

* **Request Body**:
```json
{
  "age": 28,
  "gender": "Male",
  "symptoms": "Severe pain in chest radiating to left arm for last 20 minutes"
}
```
* **Success Response (200 OK)**:
```json
{
  "assessment_id": "trg_101",
  "urgency_level": "Critical",
  "urgency_score": 1,
  "reasoning": "Symptoms suggest possible acute cardiac event due to localized severe chest pain radiating to left arm.",
  "recommended_action": "Visit Emergency Room immediately. Do not drive yourself. Sit down and seek urgent medical help.",
  "department_routing": "Cardiology",
  "disclaimer": "This tool does not provide medical diagnosis. Consult a licensed healthcare professional."
}
```

### 2.2 POST `/api/v1/appointments/book`
Schedules an appointment.

* **Request Body**:
```json
{
  "patient_name": "Aarav Sharma",
  "mobile_number": "+919876543210",
  "specialty": "Cardiology",
  "doctor_id": "doc_cardio_01",
  "date": "2026-07-21",
  "time": "10:30 AM",
  "triage_urgency": "Critical"
}
```
* **Success Response (200 OK)**:
```json
{
  "success": true,
  "appointment": {
    "id": "apt_new_01",
    "patient_name": "Aarav Sharma",
    "mobile_number": "+919876543210",
    "specialty": "Cardiology",
    "doctor_name": "Dr. Ramesh Iyer",
    "date": "2026-07-21",
    "time": "10:30 AM",
    "status": "Confirmed",
    "triage_urgency": "Critical"
  }
}
```

---

## 3. Doctor Dashboard Endpoints

### 3.1 GET `/api/v1/doctors/{doctor_id}/queue`
Retrieves patient consult queue.

* **Success Response (200 OK)**:
```json
[
  {
    "appointment_id": "apt_new_01",
    "patient_name": "Aarav Sharma",
    "age": 28,
    "gender": "Male",
    "symptoms": "Severe pain in chest radiating to left arm",
    "urgency": "Critical",
    "status": "Confirmed",
    "time": "10:30 AM"
  }
]
```

### 3.2 PUT `/api/v1/appointments/{appointment_id}/consult`
Updates consultation records with SOAP notes and changes status.

* **Request Body**:
```json
{
  "soap_notes": "S: Patient complained of acute pressure chest pain. O: HR 110, BP 140/90. A: Suspicion of Angina. P: Administered aspirin, routed to Emergency Unit.",
  "status": "Checked Out"
}
```
* **Success Response (200 OK)**:
```json
{
  "success": true,
  "message": "Consultation updated successfully"
}
```

---

## 4. Admin Analytics Endpoints

### 4.1 GET `/api/v1/admin/analytics`
Gathers aggregate metrics for the dashboard visualization.

* **Success Response (200 OK)**:
```json
{
  "metrics": {
    "total_patients": 50,
    "total_doctors": 10,
    "total_appointments": 100,
    "critical_cases": 8
  },
  "urgency_distribution": [
    { "name": "Critical", "value": 8 },
    { "name": "High", "value": 15 },
    { "name": "Medium", "value": 35 },
    { "name": "Low", "value": 42 }
  ],
  "daily_patient_trends": [
    { "date": "Jul 15", "patients": 12 },
    { "date": "Jul 16", "patients": 18 },
    { "date": "Jul 17", "patients": 15 },
    { "date": "Jul 18", "patients": 22 },
    { "date": "Jul 19", "patients": 33 }
  ]
}
```
