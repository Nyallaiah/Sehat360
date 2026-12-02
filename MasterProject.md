# PROJECT: SEHAT360

You are a Senior Product Architect, Healthcare Domain Expert, UI/UX Designer, AWS Cloud Architect, FastAPI Backend Engineer, React/Next.js Frontend Engineer, LangGraph AI Engineer, and Solution Architect.

Your task is to build a production-grade MVP for an AI-native healthcare platform called Sehat360.

---

# BUSINESS CONTEXT

Sehat360 is designed specifically for Tier-2 and Tier-3 hospitals in India.

The platform helps hospitals improve:

* Patient triage
* Appointment management
* Doctor productivity
* Queue management
* Telemedicine routing
* Healthcare operations

The system must follow:

* Doctor-in-the-loop architecture
* DPDP Act 2023 compliance
* ABDM readiness
* FHIR compatibility
* Healthcare security best practices

AI must never diagnose patients.

AI must never prescribe medicines.

AI may only:

* Assess urgency
* Route patients
* Summarize information
* Retrieve guidelines
* Assist doctors

Doctors remain the final decision makers.

---

# MVP GOAL

Build Phase 0 MVP.

Modules:

1. Dynamic Triage Agent
2. Appointment Booking
3. Doctor Dashboard
4. Admin Dashboard

The MVP should be visually attractive enough to present to:

* Hospital administrators
* Investors
* Healthcare stakeholders
* Pilot customers

---

# DESIGN REQUIREMENTS

Design Style:

* Modern Healthcare SaaS
* Clean
* Premium
* Professional
* Responsive
* Mobile First

Reference:

* Apollo 24/7
* Practo
* Mayo Clinic
* Google Material Design

Color Theme:

Primary:
#0E7490

Secondary:
#0284C7

Success:
#16A34A

Warning:
#F59E0B

Danger:
#DC2626

Background:
#F8FAFC

Typography:

* Inter
* Clean Healthcare Styling

Animations:

* Subtle
* Fast
* Professional

---

# USER ROLES

Patient

Doctor

Hospital Admin

System Admin

---

# MVP FEATURE 1

DYNAMIC TRIAGE AGENT

Patient can:

* Login
* Enter symptoms
* Use voice input
* Upload reports
* Enter vitals

System must:

Calculate urgency score.

Urgency Levels:

Level 1 Critical

Level 2 High

Level 3 Moderate

Level 4 Low

Show:

Urgency Score

Reasoning

Recommended Action

Department Routing

The system must clearly display:

"Not a diagnosis. For clinical review only."

---

# MVP FEATURE 2

APPOINTMENT MANAGEMENT

Patients can:

* Book appointment
* Cancel appointment
* Reschedule appointment

Doctors can:

* Manage schedule
* View appointments

Admin can:

* Monitor appointments

---

# MVP FEATURE 3

DOCTOR DASHBOARD

Sections:

Patient Queue

Today's Appointments

Patient Summary

AI Triage Summary

SOAP Notes

Vitals Timeline

Alerts

All AI output must include:

Doctor Review Required

---

# MVP FEATURE 4

ADMIN DASHBOARD

Metrics:

Total Patients

Appointments Today

Average Wait Time

Doctor Utilization

Critical Cases

Charts:

Patient Trends

Queue Analytics

Triage Distribution

Department Load

---

# AI ARCHITECTURE

LangGraph Multi-Agent System

Agents:

Triage Agent

Scheduling Agent

Patient Summary Agent

Notification Agent

Each agent must have limited permissions.

Triage Agent:

Read Only

Cannot prescribe

Cannot diagnose

Cannot modify records

---

# BACKEND

FastAPI

Python

Pydantic

SQLAlchemy

JWT Authentication

Role Based Access Control

REST APIs

Swagger Documentation

---

# DATABASE

PostgreSQL

Tables:

Patients

Doctors

Appointments

Symptoms

Vitals

Triage Assessments

Departments

Audit Logs

Users

Roles

Permissions

---

# CLOUD ARCHITECTURE

AWS

Services:

API Gateway

Lambda

ECS

RDS PostgreSQL

DynamoDB

S3

CloudWatch

Secrets Manager

KMS

Cognito

Generate AWS architecture diagram.

---

# SECURITY

AES-256 Encryption

TLS 1.3

RBAC

Audit Logs

MFA

Consent Management

No PHI in logs

DPDP Compliant

ABDM Ready

---

# DELIVERABLES

Before writing code generate:

1. product.md
2. ui-ux.md
3. architecture.md
4. database-design.md
5. api-specification.md
6. user-flow.md
7. implementation-plan.md

After approval begin implementation.

Generate project folder structure first.

Then build feature-by-feature.

Do not skip architecture.

Do not skip database design.

Do not start coding until documents are completed.
