----------------------------------------------------
PHARMACY LOGIN
----------------------------------------------------

Add a fourth role:

4. Pharmacist

Demo Credentials:

pharmacy@sehat360.com
Password123

After login redirect to Pharmacy Dashboard.

----------------------------------------------------
PHARMACY DASHBOARD
----------------------------------------------------

Sidebar:

- Dashboard
- Prescriptions
- Inventory
- Orders
- Patients
- Reports

Dashboard Cards:

- Total Medicines
- Pending Prescriptions
- Low Stock Items
- Today's Orders

----------------------------------------------------
PRESCRIPTION MANAGEMENT
----------------------------------------------------

Display prescriptions received from doctors.

Columns:

- Prescription ID
- Patient Name
- Doctor Name
- Date
- Status

Actions:

- View
- Process
- Dispense

Statuses:

- Pending
- Processing
- Ready
- Dispensed

----------------------------------------------------
INVENTORY MANAGEMENT
----------------------------------------------------

Medicine Inventory Table:

- Medicine Name
- Category
- Stock Quantity
- Expiry Date
- Supplier

Actions:

- Add Medicine
- Update Stock
- Remove Medicine

Low stock items should be highlighted.

----------------------------------------------------
ORDER MANAGEMENT
----------------------------------------------------

Show pharmacy orders.

Fields:

- Order ID
- Patient
- Medicines
- Amount
- Status

Statuses:

- Pending
- Packed
- Ready
- Delivered

----------------------------------------------------
PATIENT MEDICINE HISTORY
----------------------------------------------------

View patient medicine records.

Display:

- Medicine Name
- Prescribed By
- Date
- Quantity

----------------------------------------------------
PHARMACY REPORTS
----------------------------------------------------

Charts:

- Daily Medicine Sales
- Top Medicines
- Low Inventory Items
- Monthly Dispensing Trend

Use mock analytics.

----------------------------------------------------
NOTIFICATIONS
----------------------------------------------------

Examples:

New Prescription Received
Low Stock Alert
Medicine Expiring Soon
Order Ready for Pickup

----------------------------------------------------
INVENTORY DEMO DATA
----------------------------------------------------

Generate:

100 Medicines

Examples:

Paracetamol
Azithromycin
Metformin
Amoxicillin
Cetirizine
Pantoprazole
Dolo 650
Insulin

Include stock quantities and expiry dates.

----------------------------------------------------
ROLE ACCESS CONTROL
----------------------------------------------------

Patient:
- Book Appointments
- View Records

Doctor:
- View Patients
- Create Prescriptions

Pharmacist:
- View Prescriptions
- Manage Inventory
- Dispense Medicines

Admin:
- Manage All Users
- View Analytics
- Manage Hospitals

----------------------------------------------------
HOSPITAL MANAGEMENT MODULE
----------------------------------------------------

Admin can manage:

- Hospitals
- Clinics
- Doctors
- Pharmacists
- Patients

Hospital Table:

- Hospital Name
- City
- Doctors Count
- Patients Count
- Status

Actions:

- Add Hospital
- Edit Hospital
- View Hospital

Generate 5 demo hospitals.

----------------------------------------------------
FINAL REQUIREMENT
----------------------------------------------------

Create a complete healthcare SaaS ecosystem including:

Patient Portal
Doctor Portal
Pharmacy Portal
Admin Portal

All screens, workflows, forms, charts, dashboards, notifications, inventory management, prescriptions, appointments and analytics must work using mock APIs and local state without requiring a backend.