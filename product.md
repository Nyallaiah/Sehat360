Build a complete frontend prototype called "Sehat360 - AI Healthcare Platform".

Objective:
Create a modern healthcare web application that looks production-ready and is fully navigable. All pages, forms, workflows, dashboards, and AI interactions should work using mock data and simulated backend logic.

Use:
- React + TypeScript
- Modern responsive UI
- Tailwind CSS
- Healthcare blue/white theme
- Mobile and desktop responsive
- Professional SaaS design

----------------------------------------------------
AUTHENTICATION
----------------------------------------------------

Create role-based login.

Roles:
1. Patient
2. Doctor
3. Admin

Pages:
- Login
- Register
- Forgot Password

Use mock authentication.

Demo Credentials:

Patient:
patient@sehat360.com
Password123

Doctor:
doctor@sehat360.com
Password123

Admin:
admin@sehat360.com
Password123

----------------------------------------------------
PATIENT DASHBOARD
----------------------------------------------------

Sidebar:

- Dashboard
- AI Health Assessment
- Appointments
- Medical Records
- Profile

Dashboard Cards:

- Upcoming Appointments
- Recent Assessments
- Health Status
- Notifications

----------------------------------------------------
AI TRIAGE CHAT
----------------------------------------------------

Create chatbot interface.

Input:
- Symptoms
- Age
- Gender

Chat style interface.

Simulate AI response.

Output:

Urgency Level:
Low
Medium
High
Critical

Recommended Action:
- Self Care
- Book Appointment
- Consult Doctor Today
- Visit Emergency Room

Explanation

Always display:

"This tool does not provide medical diagnosis. Consult a licensed healthcare professional."

Provide different urgency levels depending on symptoms.

Examples:

Chest pain → Critical

Fever 2 days → Medium

Headache → Low

Breathing difficulty → High

Show typing animation.

----------------------------------------------------
APPOINTMENT BOOKING
----------------------------------------------------

Booking Form:

- Patient Name
- Mobile Number
- Specialty
- Doctor
- Date
- Time

Buttons:
- Book Appointment
- Cancel

After booking:

Display success toast.

Show appointment in appointment list.

----------------------------------------------------
MEDICAL RECORDS
----------------------------------------------------

Create sample records.

Display:

- Visit Date
- Doctor Name
- Symptoms
- Notes
- Prescription Status

Use realistic sample data.

----------------------------------------------------
DOCTOR DASHBOARD
----------------------------------------------------

Sidebar:

- Dashboard
- Patients
- Triage Reports
- Appointments
- Notes

Dashboard Cards:

- Today's Patients
- High Priority Cases
- Appointments
- Pending Reviews

Patient Table:

- Name
- Age
- Symptoms
- Urgency Level
- Recommended Action

Doctor can:

- View Patient
- Add Notes
- Update Status

Use modal popup.

----------------------------------------------------
ADMIN DASHBOARD
----------------------------------------------------

Sidebar:

- Dashboard
- Hospitals
- Doctors
- Patients
- Analytics

Cards:

- Total Patients
- Total Doctors
- Total Appointments
- Critical Cases

Charts:

- Daily Patients
- Appointment Trends
- Urgency Distribution

Generate mock analytics.

----------------------------------------------------
NOTIFICATIONS
----------------------------------------------------

Create notification center.

Examples:

Appointment confirmed.

Doctor assigned.

Assessment completed.

Use bell icon.

----------------------------------------------------
PROFILE PAGE
----------------------------------------------------

Patient profile page.

Fields:

- Name
- Age
- Gender
- Phone
- Email

Editable form.

----------------------------------------------------
UI REQUIREMENTS
----------------------------------------------------

Use:

- Cards
- Tables
- Charts
- Modals
- Toast Notifications
- Loading States
- Empty States

Include:

- Healthcare illustrations
- Icons
- Modern navigation
- Smooth animations

----------------------------------------------------
AI SIMULATION
----------------------------------------------------

Implement simulated AI engine.

When symptoms entered:

Return urgency level and recommendation.

Rules:

Chest Pain = Critical
Breathing Difficulty = High
High Fever = Medium
Headache = Low
Body Pain = Low

Display response like AI generated.

----------------------------------------------------
DEMO DATA
----------------------------------------------------

Generate:

50 Patients
10 Doctors
100 Appointments

Use realistic Indian names.

----------------------------------------------------
FINAL REQUIREMENT
----------------------------------------------------

Application should feel like a complete healthcare SaaS product.

All navigation, forms, buttons, dashboards, tables, charts, AI assessment workflow, appointment workflow, notifications and role-based screens must work without requiring a backend.

Use local state and mock APIs.

Generate complete application in a single project.