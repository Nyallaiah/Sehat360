# Sehat360 — AI-Native Healthcare Operations & Triage Platform

**Sehat360** is a full-stack, multi-tenant healthcare SaaS platform designed for Tier-2 and Tier-3 hospitals in India. It unifies AI-assisted patient urgency triage, smart OPD appointment & queue management, a doctor clinical workstation with AI-drafted SOAP notes, pharmacy inventory & prescription fulfillment, laboratory diagnostics, billing, and multi-hospital administration.

> **Clinical Safety Guardrail (Doctor-in-the-Loop):**
> AI in Sehat360 **never diagnoses** patients and **never prescribes** medications. It strictly assesses urgency (Levels 1–4), detects red flags, recommends department routing, and drafts summaries for licensed physician review (`"Not a diagnosis. For clinical review only."`).

---

## Table of Contents
1. [Tech Stack](#tech-stack)
2. [Full-Stack Project Structure](#full-stack-project-structure)
3. [System Design Diagram](#system-design-diagram)
4. [Clinical & Operational Flow Diagrams](#clinical--operational-flow-diagrams)
5. [API Endpoints Overview](#api-endpoints-overview)
6. [Getting Started (Local Setup)](#getting-started-local-setup)
7. [Demo Accounts](#demo-accounts)
8. [Additional Documentation](#additional-documentation)

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite 8, Tailwind CSS v4, Recharts, Lucide React |
| **State & Resilience** | `AuthContext` + `MockDataContext` (`localStorage` sync + offline demo fallback) |
| **Backend API** | Python FastAPI, Uvicorn, Pydantic Settings, HTTPX |
| **AI Triage Engine** | Google Gemini (`gemini-1.5-flash`) + fail-safe clinical rule-based fallback engine |
| **Database** | MongoDB (`motor` async driver) with automatic `InMemoryDatabase` fallback |
| **Auth & Security** | PBKDF2-HMAC-SHA256 password hashing, HS256 JWT tokens, RBAC, `X-Hospital-ID` tenant scoping |

---

## Full-Stack Project Structure

```text
Sehat360/
├── backend/                                # Python FastAPI Backend (:8000)
│   ├── app/
│   │   ├── api/
│   │   │   ├── v1/                         # Multi-tenant enterprise v1 routers
│   │   │   │   ├── billing.py              # Invoices & revenue management (/api/v1/billing)
│   │   │   │   ├── hospitals.py            # Multi-hospital CRUD (/api/v1/hospitals)
│   │   │   │   ├── laboratory.py           # Lab tests & diagnostics (/api/v1/laboratory)
│   │   │   │   └── pharmacy.py             # Inventory & expiry alerts (/api/v1/pharmacy)
│   │   │   ├── admin.py                    # Metrics, audit logs, user list (/api/admin)
│   │   │   ├── appointments.py             # Booking & schedule status (/api/appointments)
│   │   │   ├── auth.py                     # JWT login, register, profile (/api/auth)
│   │   │   ├── doctor.py                   # Consult queue & SOAP notes (/api/doctor)
│   │   │   ├── github_api.py               # GitHub status & audit log sync (/api/github)
│   │   │   └── triage.py                   # AI triage assessment & history (/api/triage)
│   │   ├── core/
│   │   │   ├── config.py                   # Environment & CORS settings
│   │   │   ├── security.py                 # PBKDF2 hashing & JWT sign/verify
│   │   │   └── tenant_middleware.py        # X-Hospital-ID / JWT tenant isolation
│   │   ├── db/
│   │   │   └── mongodb.py                  # Motor MongoDB client + InMemoryDatabase fallback
│   │   ├── models/
│   │   │   └── tenant.py                   # Multi-tenant Pydantic schemas
│   │   ├── services/
│   │   │   ├── ai_triage_service.py        # Gemini API + clinical rule engine + SOAP generator
│   │   │   └── github_service.py           # GitHub API status & audit backup helpers
│   │   └── main.py                         # FastAPI app, lifespan & router wiring
│   ├── .env.example                        # Environment variable template
│   ├── requirements.txt                    # Python dependencies
│   └── run.py                              # Uvicorn entry point (0.0.0.0:8000)
├── doc/                                    # Architecture & stakeholder documentation
│   ├── api-specification.md
│   ├── architecture.md
│   ├── database-design.md
│   ├── hospital-presentation-master-deck.md
│   ├── ui-ux.md
│   └── user-flow.md
├── public/                                 # Static public assets
├── src/                                    # React + TypeScript Frontend (:5173)
│   ├── assets/                             # Images and SVGs
│   ├── components/
│   │   ├── admin/                          # AdminSidebar
│   │   ├── doctor/                         # DoctorSidebar, SOAPNotesModal
│   │   ├── hospital/                       # HospitalAdminSidebar
│   │   ├── patient/                        # PatientSidebar
│   │   ├── pharmacist/                     # PharmacistSidebar
│   │   └── shared/                         # ErrorBoundary, Header, IVRCallModal
│   ├── context/
│   │   ├── AuthContext.tsx                 # JWT session & API auth wrapper
│   │   └── MockDataContext.tsx             # Unified client state + localStorage sync
│   ├── pages/
│   │   ├── admin/                          # SuperAdminDashboard, HospitalAdminDashboard, Admin*
│   │   ├── auth/                           # Login, Register, ForgotPassword
│   │   ├── doctor/                         # DoctorDashboardHome, Queue, TriageReports, Appointments
│   │   ├── laboratory/                     # LabDashboard
│   │   ├── patient/                        # Dashboard, AITriageChat, Booking, Records, Profile, IVR
│   │   ├── pharmacist/                     # PharmacistDashboardHome, Inventory, Orders, Prescriptions, Reports
│   │   └── pharmacy/                       # PharmacyDashboard
│   ├── services/
│   │   └── api.ts                          # Typed FastAPI client with offline demo fallback
│   ├── types/
│   │   └── index.ts                        # Shared TypeScript interfaces
│   ├── utils/
│   │   └── demoDataGenerator.ts            # Seeded Indian patients, doctors, medicines & hospitals
│   ├── App.tsx                             # Role-based portal router
│   ├── index.css                           # Tailwind CSS v4 entry
│   └── main.tsx                            # React DOM entry point
├── MasterProject.md                        # Product & compliance blueprint
├── product.md                              # Core MVP feature specification
├── phramacy.md                             # Pharmacy & multi-hospital specification
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## System Design Diagram

```mermaid
flowchart TD
    subgraph Client["Client Layer - React 19 + TypeScript (Vite :5173)"]
        UI["Role Portals: Patient | Doctor | Pharmacist | Lab | Hospital & Super Admin"]
        CTX["State & Auth: AuthContext + MockDataContext (localStorage)"]
        APIC["API Client (src/services/api.ts) + Offline Clinical Fallback"]
        UI --> CTX --> APIC
    end

    subgraph Gateway["FastAPI Backend (:8000)"]
        CORS["CORS Middleware"]
        TM["Tenant Middleware (X-Hospital-ID / JWT hospital_id)"]
        AUTH["PBKDF2-SHA256 + HS256 JWT RBAC"]

        subgraph CoreRouters["Core API (/api)"]
            R_AUTH["/auth"]
            R_TRG["/triage"]
            R_APT["/appointments"]
            R_DOC["/doctor"]
            R_ADM["/admin"]
            R_GH["/github"]
        end

        subgraph V1Routers["Enterprise Multi-Tenant API (/api/v1)"]
            R_HOSP["/hospitals"]
            R_PHARM["/pharmacy"]
            R_LAB["/laboratory"]
            R_BILL["/billing"]
        end

        CORS --> TM --> AUTH
        AUTH --> CoreRouters
        AUTH --> V1Routers
    end

    subgraph Services["Domain & AI Services"]
        AI["AI Triage Service (Gemini 1.5 Flash + Rule-Based Fallback)"]
        SOAP["SOAP Notes Draft Generator (Doctor Review Required)"]
        GHS["GitHub Audit & Repo Sync Service"]
    end

    subgraph Data["Data & External Integrations"]
        MONGO[("MongoDB (Motor Async)")]
        MEM[("InMemoryDatabase Fallback")]
        GEMINI["Google Gemini REST API"]
        GITHUB["GitHub REST API"]
    end

    APIC -- "HTTP / JSON + Bearer JWT" --> CORS
    R_TRG --> AI
    R_DOC --> SOAP
    R_GH --> GHS

    AI -- "When GEMINI_API_KEY set" --> GEMINI
    GHS --> GITHUB

    CoreRouters --> MONGO
    V1Routers --> MONGO
    MONGO -. "Auto-fallback if offline" .-> MEM
```

---

## Clinical & Operational Flow Diagrams

### 1. End-to-End Hospital Patient Journey

```mermaid
flowchart LR
    P["1. Patient Intake (Text / Voice / Vitals / IVR)"] --> T{"2. Dynamic AI Triage"}

    T -- "Level 1 Critical (85-100)" --> ER["Emergency & Trauma Immediate Routing + Red Flags"]
    T -- "Level 2 High (65-84)" --> FT["Fast-Track Priority OPD (< 30 mins)"]
    T -- "Level 3 Moderate (40-64)" --> STD["Same-Day OPD Consultation"]
    T -- "Level 4 Low (1-39)" --> ROU["Routine Slot / Tele-Health"]

    ER --> Q["3. Urgency-Ranked Doctor Queue"]
    FT --> Q
    STD --> Q
    ROU --> Q

    Q --> DOC["4. Doctor Review & AI SOAP Draft Approval"]
    DOC --> RX["5. Digital Prescription -> Pharmacy Dispense & Stock Deduction"]
    DOC --> LAB["6. Lab Order -> Diagnostic Tests"]
    RX --> BILL["7. Billing & Invoices"]
    LAB --> BILL
    BILL --> ADM["8. Hospital & Super Admin Analytics + Audit Logs"]
```

### 2. AI Triage & Consultation Sequence Diagram

```mermaid
sequenceDiagram
    autonumber
    actor Patient
    participant FE as React Frontend (:5173)
    participant API as FastAPI Backend (:8000)
    participant Triage as AI Triage Service
    participant Gemini as Google Gemini 1.5 Flash
    participant DB as MongoDB / In-Memory DB
    actor Doctor

    Patient->>FE: Enter symptoms & vitals (SpO2, BP, Temp, HR)
    FE->>API: POST /api/triage/assess (Bearer JWT + X-Hospital-ID)
    API->>Triage: analyze_triage(symptoms, vitals)

    alt GEMINI_API_KEY configured & reachable
        Triage->>Gemini: Structured non-diagnostic triage prompt
        Gemini-->>Triage: JSON (urgency_level, score, dept, red_flags)
    else API key missing or network error
        Triage->>Triage: fallback_rule_based_triage(symptoms, vitals)
    end

    Triage-->>API: Triage result + "Not a diagnosis. For clinical review only."
    API->>DB: Persist triage assessment (tenant-scoped)
    API-->>FE: Return urgency score, reasoning & recommended department
    FE-->>Patient: Display triage guidance & appointment booking option

    Doctor->>FE: Open Doctor Queue & Patient Summary
    FE->>API: GET /api/doctor/queue & POST /api/doctor/notes
    API->>Triage: generate_soap_notes(patient, symptoms, vitals, triage)
    Triage-->>API: Preliminary SOAP draft ("Doctor Review Required")
    API-->>FE: Render SOAP modal for physician approval & sign-off
```

---

## API Endpoints Overview

Interactive Swagger UI is automatically available at `http://localhost:8000/docs` when the backend is running.

| Prefix | Router File | Key Endpoints |
| :--- | :--- | :--- |
| `/api/auth` | `backend/app/api/auth.py` | `POST /register`, `POST /login`, `GET /me` |
| `/api/triage` | `backend/app/api/triage.py` | `POST /assess`, `GET /history` |
| `/api/appointments` | `backend/app/api/appointments.py` | `GET /`, `POST /`, `PUT /{appointment_id}` |
| `/api/doctor` | `backend/app/api/doctor.py` | `GET /queue`, `POST /notes`, `PUT /queue/{queue_id}` |
| `/api/admin` | `backend/app/api/admin.py` | `GET /metrics`, `GET /logs`, `GET /users` |
| `/api/github` | `backend/app/api/github_api.py` | `GET /status`, `POST /sync-logs` |
| `/api/v1/hospitals` | `backend/app/api/v1/hospitals.py` | `GET /`, `POST /` |
| `/api/v1/pharmacy` | `backend/app/api/v1/pharmacy.py` | `GET /inventory`, `POST /inventory`, `GET /expiry-alerts` |
| `/api/v1/laboratory` | `backend/app/api/v1/laboratory.py` | `GET /tests`, `POST /tests` |
| `/api/v1/billing` | `backend/app/api/v1/billing.py` | `GET /invoices`, `POST /invoices` |

---

## Getting Started (Local Setup)

### Prerequisites
- **Node.js** 18+ and **npm**
- **Python** 3.11+ (optional if running frontend in standalone demo mode)
- **MongoDB** (optional — backend automatically falls back to `InMemoryDatabase` if MongoDB is not running)

### 1. Run the Frontend (`http://localhost:5173`)
```bash
npm install
npm run dev
```
Production build check:
```bash
npm run build
```

### 2. Run the Backend (`http://localhost:8000`)
```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate  |  Linux/macOS: source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
python run.py
```
> **Offline Resilience:** If the backend is not started, the frontend (`src/services/api.ts`) automatically falls back to client-side demo mode and `MockDataContext` so all portals remain interactive.

---

## Demo Accounts

All quick-fill demo accounts on the Login screen use password **`Password123`**:

| Role | Email | Portal Capabilities |
| :--- | :--- | :--- |
| **Patient** | `patient@gmail.com` | AI Triage Chat, Voice/IVR intake, Appointment Booking, Medical Records, Profile |
| **Doctor** | `dr.sharma@sehat360.in` | Urgency-prioritized Patient Queue, Triage Reports, SOAP Notes Review, Appointments |
| **Pharmacist** | `pharmacy@sehat360.com` | Prescriptions Queue, Medicine Inventory & Expiry Alerts, Orders, Patient History, Reports |
| **Admin** | `admin@sehat360.in` | Super Admin & Hospital Admin Dashboards, Doctors, Patients, Multi-Hospital Management |

---

## Additional Documentation
- [External Hospital Presentation Master Deck](doc/hospital-presentation-master-deck.md)
- [System Architecture](doc/architecture.md)
- [API Specification](doc/api-specification.md)
- [Database Design](doc/database-design.md)
- [UI/UX Specification](doc/ui-ux.md)
- [User Flows](doc/user-flow.md)
