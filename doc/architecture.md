# System Architecture Specification - Sehat360

This document defines the software architecture, component relationships, state management, and file structure for the **Sehat360 - AI Healthcare Platform** frontend prototype.

---

## 1. Project Folder Structure

The project directory structure is designed to keep components separate, clean, and highly modular:

```text
sehat360/
├── doc/                        # Architecture and design documents
├── src/
│   ├── assets/                 # SVGs and images
│   ├── components/             # Reusable UI components
│   │   ├── shared/             # Sidebar, Navbar, Toast, Modals
│   │   ├── patient/            # Patient-specific sub-components
│   │   ├── doctor/             # Doctor-specific sub-components
│   │   └── admin/              # Admin-specific sub-components
│   ├── context/                # Global State
│   │   └── MockDataContext.tsx # React Context containing database state
│   ├── pages/                  # Top-level Page Views
│   │   ├── auth/               # Login, Register, Forgot Password
│   │   ├── patient/            # Patient Dashboard Home, AI Chat, Booking, Records, Profile
│   │   ├── doctor/             # Doctor Dashboard, Queue, Reports, SOAP Notes
│   │   └── admin/              # Admin Dashboard, Hospital, Analytics
│   ├── types/                  # TypeScript interface definitions
│   │   └── index.ts
│   ├── utils/                  # Mock engines and data generators
│   │   └── demoDataGenerator.ts
│   ├── App.tsx                 # Base controller and routing manager
│   ├── index.css               # Core CSS & Tailwind CSS v4 setup
│   └── main.tsx                # DOM Entry point
├── index.html
├── package.json
├── vite.config.ts
└── tsconfig.json
```

---

## 2. State Management Architecture

To keep the application highly interactive and dynamic without a backend, a unified state management system is implemented using React Context:

```mermaid
graph TD
    LS[(LocalStorage)] <--> DC[MockDataContext Provider]
    DC --> P[Patient Dashboard]
    DC --> D[Doctor Dashboard]
    DC --> A[Admin Dashboard]
    DC --> AU[Auth Portal]
```

- **MockDataContext**: Holds state variables for:
  - `currentUser`: User account info (id, email, role, associated profile details).
  - `patients`: List of 50 patient records.
  - `doctors`: List of 10 doctor records.
  - `appointments`: List of 100 appointments (referenced by patientId and doctorId).
  - `triageReports`: Archive of symptoms and urgencies submitted via AI chat.
  - `notifications`: User-specific notifications.
- **Sync Engine**: On state modification (e.g. adding a new appointment or custom doctor note), the Context writes updates to `localStorage` and publishes notifications. This updates UI components immediately.

---

## 3. Custom Prototype Router
To ensure complete robustness, zero runtime compilation issues, and seamless deployment as a client-side bundle, the app uses a custom state-based Router rather than heavy routing libraries.
- The router tracks `currentRole` (None, Patient, Doctor, Admin) and `currentPage` (Dashboard, AI Triage, Booking, Patients, etc.).
- Deep links are simulated, and navigation switches are animated using standard CSS transitions.
- Prevents any deployment 404 issues on page refreshes while providing authentic SaaS navigation.

---

## 4. Services Simulation Layer
- **Auth Service**: Validates input emails and passwords against seeded credentials. Saves session tokens.
- **AI Triage Agent Service**: Simulates natural language understanding:
  - Takes input: Age, Gender, Symptoms string.
  - Normalizes text (case-insensitive check for key words: "chest pain", "breathing", "fever", "headache").
  - Emits a delayed response (simulating server response time) containing:
    - Urgency Score (Critical, High, Medium, Low)
    - Detailed Reasoning summary
    - Recommended Department (e.g., Cardiology, Pulmonology, General Medicine)
    - Safety disclaimers.
- **Analytics Service**: Computes metrics from live mock databases on-the-fly to feed Recharts:
  - Counts appointments grouped by department.
  - Urgency rating breakdown (critical vs moderate cases).
  - Average patient wait-times grouped by doctor availability.
