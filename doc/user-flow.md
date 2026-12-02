# User Flow Specifications - Sehat360

This document maps out the key interactive pathways for the three primary user roles: **Patient**, **Doctor**, and **Hospital Administrator** in the **Sehat360 - AI Healthcare Platform**.

---

## 1. Patient Flow: Symptom Triage to Appointment Booking

This flow details how a patient enters a complaint, receives an AI assessment, and schedules a follow-up.

```mermaid
sequenceDiagram
    actor Patient
    participant App as FrontEnd
    participant AI as AI Simulator
    participant DB as Local DB (Context)

    Patient->>App: Logs in as Patient
    App->>Patient: Displays Patient Dashboard Home
    Patient->>App: Clicks "AI Health Assessment"
    Patient->>App: Enters Age, Gender & Symptoms (e.g. "Chest Pain")
    App->>AI: Submits symptoms data
    Note over AI: Normalizes inputs & maps urgency
    AI-->>App: Returns Triage Report (Critical, Route to Cardiology)
    App->>Patient: Renders report & disclaimer in chat
    Patient->>App: Clicks "Book Appointment"
    App->>Patient: Pre-fills Specialty (Cardiology) & details
    Patient->>App: Selects Doctor, Date, Time & books
    App->>DB: Stores Appointment (Status: Confirmed)
    App->>Patient: Displays Success Toast & schedules Notification
```

---

## 2. Doctor Flow: Patient Queue Management & Consultation

This flow shows how a Doctor reviews assessments and inputs clinical notes.

```mermaid
sequenceDiagram
    actor Doctor
    participant App as FrontEnd
    participant DB as Local DB (Context)

    Doctor->>App: Logs in as Doctor
    App->>Doctor: Renders Doctor Dashboard (Patient list)
    Doctor->>App: Views High Priority Queue
    Doctor->>App: Clicks "View Patient" on a Critical case
    App->>DB: Fetches patient history & AI triage records
    DB-->>App: Returns details
    App->>Doctor: Opens Modal (demographics, symptoms, AI triage logic)
    Doctor->>App: Inputs SOAP Notes (Subjective, Objective, Assessment, Plan)
    Doctor->>App: Sets Status to "Checked Out" & saves
    App->>DB: Updates Appointment record
    App-->>Doctor: Closes modal, refreshes patient queue
```

---

## 3. Hospital Admin Flow: Analytics & Staff Directory

This flow shows how an Admin manages resources and reviews operations.

```mermaid
sequenceDiagram
    actor Admin
    participant App as FrontEnd
    participant DB as Local DB (Context)

    Admin->>App: Logs in as Admin
    App->>DB: Queries metrics (counts, urgencies, daily trend counts)
    DB-->>App: Returns datasets
    App->>Admin: Renders Admin Dashboard Home with interactive Recharts
    Admin->>App: Clicks "Doctors" navigation item
    App->>Admin: Displays Doctor Directory (availability statuses)
    Admin->>App: Clicks "Edit Availability" for a doctor
    Admin->>App: Changes Status (e.g., 'Available' to 'In Surgery') & saves
    App->>DB: Updates Doctor status
    App-->>Admin: Displays success feedback, updates listings across dashboards
```
