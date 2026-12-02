import type { Patient, Doctor, Appointment, TriageAssessment, VitalLog, User, Notification, Medicine, PharmacyOrder, Hospital } from '../types';

// Lists for generating Indian names
const firstNamesMale = [
  'Aarav', 'Kabir', 'Vihaan', 'Arjun', 'Sai', 'Aditya', 'Rohan', 'Karan', 'Dev', 'Vivaan',
  'Reyansh', 'Krishna', 'Aaryan', 'Shaurya', 'Atharv', 'Ishaan', 'Aman', 'Rahul', 'Sanjay', 'Vijay'
];

const firstNamesFemale = [
  'Ananya', 'Diya', 'Priya', 'Aanya', 'Kiara', 'Myra', 'Aditi', 'Riya', 'Neha', 'Sneha',
  'Ishita', 'Kavya', 'Tanvi', 'Anjali', 'Meera', 'Sunita', 'Divya', 'Pooja', 'Shreya', 'Nisha'
];

const lastNames = [
  'Sharma', 'Patel', 'Kumar', 'Singh', 'Gupta', 'Rao', 'Nair', 'Iyer', 'Reddy', 'Mehta',
  'Joshi', 'Sen', 'Das', 'Prasad', 'Bhat', 'Desai', 'Kulkarni', 'Shah', 'Verma', 'Choudhury'
];

// Helper to get random item
const randomItem = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
// Helper to get random number in range
const randomRange = (min: number, max: number): number => Math.floor(Math.random() * (max - min + 1)) + min;

export function generateDemoData() {
  const users: User[] = [];
  const patients: Patient[] = [];
  const doctors: Doctor[] = [];
  const appointments: Appointment[] = [];
  const triageAssessments: TriageAssessment[] = [];
  const vitals: VitalLog[] = [];
  const notifications: Notification[] = [];
  const medicines: Medicine[] = [];
  const pharmacyOrders: PharmacyOrder[] = [];
  const hospitals: Hospital[] = [];

  // 1. Create static credentials for Demo
  // Patient Demo User
  users.push({ id: 'usr_patient_demo', email: 'patient@sehat360.com', role: 'patient', createdAt: '2026-07-01T10:00:00Z' });
  patients.push({
    id: 'pat_demo',
    userId: 'usr_patient_demo',
    name: 'Aarav Sharma',
    age: 29,
    gender: 'Male',
    phone: '+91 98765 43210',
    email: 'patient@sehat360.com',
    medicalHistory: 'Mild dust allergy. Family history of hypertension.',
    createdAt: '2026-07-01T10:00:00Z'
  });

  // Doctor Demo User
  users.push({ id: 'usr_doctor_demo', email: 'doctor@sehat360.com', role: 'doctor', createdAt: '2026-07-01T10:00:00Z' });
  doctors.push({
    id: 'doc_demo',
    userId: 'usr_doctor_demo',
    name: 'Dr. Ramesh Iyer',
    specialty: 'Cardiology',
    rating: 4.9,
    patientsTreated: 1240,
    status: 'Available',
    phone: '+91 99887 76655',
    email: 'doctor@sehat360.com',
    availability: '09:00 AM - 05:00 PM'
  });

  // Pharmacist Demo User
  users.push({ id: 'usr_pharmacy_demo', email: 'pharmacy@sehat360.com', role: 'pharmacist', createdAt: '2026-07-01T10:00:00Z' });

  // System Super Admin Demo User
  users.push({ id: 'usr_admin_demo', email: 'admin@sehat360.com', role: 'admin', createdAt: '2026-07-01T10:00:00Z' });

  // Separate Hospital Admin Accounts for each individual hospital
  users.push({ id: 'usr_hosp_admin_1', email: 'mumbai.admin@sehat360.com', role: 'hospital_admin', hospitalId: 'hosp_1', createdAt: '2026-07-01T10:00:00Z' });
  users.push({ id: 'usr_hosp_admin_2', email: 'delhi.admin@sehat360.com', role: 'hospital_admin', hospitalId: 'hosp_2', createdAt: '2026-07-01T10:00:00Z' });
  users.push({ id: 'usr_hosp_admin_3', email: 'bangalore.admin@sehat360.com', role: 'hospital_admin', hospitalId: 'hosp_3', createdAt: '2026-07-01T10:00:00Z' });
  users.push({ id: 'usr_hosp_admin_4', email: 'kolkata.admin@sehat360.com', role: 'hospital_admin', hospitalId: 'hosp_4', createdAt: '2026-07-01T10:00:00Z' });
  users.push({ id: 'usr_hosp_admin_5', email: 'chennai.admin@sehat360.com', role: 'hospital_admin', hospitalId: 'hosp_5', createdAt: '2026-07-01T10:00:00Z' });


  // 2. Generate 9 more Doctors to make total 10 Doctors
  const docNames = [
    'Dr. Sunita Rao (Pulmonology)',
    'Dr. Amit Patel (General Medicine)',
    'Dr. Priya Nair (Pediatrics)',
    'Dr. Sanjay Gupta (Orthopedics)',
    'Dr. Anjali Desai (Neurology)',
    'Dr. Vikram Singh (Dermatology)',
    'Dr. Meera Kulkarni (General Medicine)',
    'Dr. Anil Joshi (Cardiology)',
    'Dr. Divya Reddy (Gynecology)'
  ];
  
  const docSpecialties = [
    'Pulmonology', 'General Medicine', 'Pediatrics',
    'Orthopedics', 'Neurology', 'Dermatology', 'General Medicine',
    'Cardiology', 'Gynecology'
  ];

  for (let i = 0; i < 9; i++) {
    const docId = `doc_${i + 1}`;
    const nameOnly = docNames[i].split(' (')[0];
    const email = nameOnly.toLowerCase().replace('dr. ', '').replace(' ', '.') + '@sehat360.com';
    const userId = `usr_doc_${i + 1}`;

    users.push({ id: userId, email, role: 'doctor', createdAt: '2026-07-01T10:00:00Z' });
    doctors.push({
      id: docId,
      userId,
      name: nameOnly,
      specialty: docSpecialties[i],
      rating: parseFloat((randomRange(42, 50) / 10).toFixed(1)),
      patientsTreated: randomRange(200, 1500),
      status: randomItem(['Available', 'In Surgery', 'On Break']),
      phone: `+91 99${randomRange(100, 999)} ${randomRange(10000, 99999)}`,
      email,
      availability: '09:00 AM - 05:00 PM'
    });
  }

  // 3. Generate remaining 49 Patients to make total 50 Patients
  for (let i = 1; i < 50; i++) {
    const patId = `pat_${i}`;
    const userId = `usr_pat_${i}`;
    const isMale = Math.random() > 0.5;
    const name = (isMale ? randomItem(firstNamesMale) : randomItem(firstNamesFemale)) + ' ' + randomItem(lastNames);
    const age = randomRange(18, 75);
    const gender = isMale ? 'Male' : 'Female';
    const email = name.toLowerCase().replace(' ', '.') + `${randomRange(10, 99)}@gmail.com`;
    const phone = `+91 ${randomRange(90000, 99999)} ${randomRange(10000, 99999)}`;
    
    users.push({ id: userId, email, role: 'patient', createdAt: '2026-07-02T11:00:00Z' });
    patients.push({
      id: patId,
      userId,
      name,
      age,
      gender,
      phone,
      email,
      medicalHistory: Math.random() > 0.6 ? randomItem([
        'Hypertension under management', 'Type-2 Diabetes', 
        'Asthma history, uses inhaler when required', 'Hypothyroidism', 
        'No major medical conditions'
      ]) : 'None',
      createdAt: '2026-07-02T11:00:00Z'
    });

    // Seed vitals for these patients
    vitals.push({
      id: `vit_${i}`,
      patientId: patId,
      heartRate: randomRange(68, 92),
      bloodPressure: `${randomRange(115, 135)}/${randomRange(75, 89)}`,
      temperature: parseFloat((randomRange(975, 992) / 10).toFixed(1)),
      recordedAt: '2026-07-19T09:00:00Z'
    });
  }

  // 4. Generate 100 Appointments distributed across:
  // - Past (Checked Out)
  // - Today (Confirmed)
  // - Future (Confirmed)
  const urgencies: Array<'Critical' | 'High' | 'Medium' | 'Low'> = ['Low', 'Medium', 'High', 'Critical'];
  const dates = [
    '2026-07-17', '2026-07-18', '2026-07-19', // Past
    '2026-07-20', // Today
    '2026-07-21', '2026-07-22', '2026-07-23'  // Future
  ];
  const timeSlots = [
    '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', 
    '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM', '04:00 PM'
  ];

  // Make sure the demo patient and doctor have some active/past appointments
  appointments.push({
    id: 'apt_demo_1',
    patientId: 'pat_demo',
    doctorId: 'doc_demo',
    patientName: 'Aarav Sharma',
    doctorName: 'Dr. Ramesh Iyer',
    mobileNumber: '+91 98765 43210',
    specialty: 'Cardiology',
    date: '2026-07-20', // Today
    time: '10:00 AM',
    status: 'Confirmed',
    triageUrgency: 'Critical'
  });

  appointments.push({
    id: 'apt_demo_2',
    patientId: 'pat_demo',
    doctorId: 'doc_demo',
    patientName: 'Aarav Sharma',
    doctorName: 'Dr. Ramesh Iyer',
    mobileNumber: '+91 98765 43210',
    specialty: 'Cardiology',
    date: '2026-07-18', // Past
    time: '02:30 PM',
    status: 'Checked Out',
    notes: 'S: Patient had chest tightness. O: normal ECG. A: Muscle strain or mild reflux. P: Prescribe Dolo 650 500mg x10 and Pantoprazole 250mg x5.',
    triageUrgency: 'Medium',
    prescriptionStatus: 'Dispensed'
  });

  // Seed 5 guaranteed pending prescriptions for demo fulfillment desk
  appointments.push({
    id: 'rx_demo_1',
    patientId: 'pat_demo_1',
    doctorId: 'doc_demo',
    patientName: 'Priya Patel',
    doctorName: 'Dr. Ramesh Iyer',
    mobileNumber: '+91 99999 11111',
    specialty: 'Cardiology',
    date: '2026-07-20',
    time: '11:00 AM',
    status: 'Checked Out',
    notes: 'S: Patient complained of breathing difficulty and chest tightness. O: Heart rate 92. A: Mild angina. P: Prescribe Atorvastatin 250mg x10 and Dolo 650 500mg x15.',
    triageUrgency: 'High',
    prescriptionStatus: 'Pending'
  });

  appointments.push({
    id: 'rx_demo_2',
    patientId: 'pat_demo_2',
    doctorId: 'doc_demo',
    patientName: 'Sanjay Singh',
    doctorName: 'Dr. Ramesh Iyer',
    mobileNumber: '+91 99999 22222',
    specialty: 'Cardiology',
    date: '2026-07-20',
    time: '11:30 AM',
    status: 'Checked Out',
    notes: 'S: Follow-up check on hypertension. O: BP 135/85. A: Stabilized. P: Prescribe Amlodipine 100mg x30 and Paracetamol 500mg x10.',
    triageUrgency: 'Medium',
    prescriptionStatus: 'Pending'
  });

  appointments.push({
    id: 'rx_demo_3',
    patientId: 'pat_demo_3',
    doctorId: 'doc_demo',
    patientName: 'Ananya Sharma',
    doctorName: 'Dr. Ramesh Iyer',
    mobileNumber: '+91 99999 33333',
    specialty: 'Cardiology',
    date: '2026-07-20',
    time: '12:00 PM',
    status: 'Checked Out',
    notes: 'S: Chronic cough. O: Clear breath sounds. A: Bronchial asthma symptoms. P: Prescribe Montelukast 100mg x15 and Cetirizine 100mg x10.',
    triageUrgency: 'High',
    prescriptionStatus: 'Pending'
  });

  appointments.push({
    id: 'rx_demo_4',
    patientId: 'pat_demo_4',
    doctorId: 'doc_demo',
    patientName: 'Kabir Verma',
    doctorName: 'Dr. Sunita Rao',
    mobileNumber: '+91 99999 44444',
    specialty: 'Pulmonology',
    date: '2026-07-20',
    time: '12:30 PM',
    status: 'Checked Out',
    notes: 'S: Seasonal cold. O: Running nose. A: Viral rhinitis. P: Prescribe Cetirizine 250mg x10 and Paracetamol 500mg x10.',
    triageUrgency: 'Low',
    prescriptionStatus: 'Pending'
  });

  appointments.push({
    id: 'rx_demo_5',
    patientId: 'pat_demo_5',
    doctorId: 'doc_demo',
    patientName: 'Ishaan Gupta',
    doctorName: 'Dr. Ramesh Iyer',
    mobileNumber: '+91 99999 55555',
    specialty: 'Cardiology',
    date: '2026-07-20',
    time: '01:00 PM',
    status: 'Checked Out',
    notes: 'S: Heart palpitations. O: ECG normal. A: Anxiety-induced palpitations. P: Prescribe Atorvastatin 100mg x10 and Dolo 650 500mg x10.',
    triageUrgency: 'Medium',
    prescriptionStatus: 'Pending'
  });

  // Generate 98 more appointments
  for (let i = 1; i <= 98; i++) {
    const patient = randomItem(patients);
    const doctor = randomItem(doctors);
    const date = randomItem(dates);
    const time = randomItem(timeSlots);
    const isPast = date < '2026-07-20';
    
    let status: 'Confirmed' | 'Checked Out' | 'Cancelled' = 'Confirmed';
    let notes = '';
    let prescriptionStatus: Appointment['prescriptionStatus'] = undefined;

    if (isPast) {
      status = Math.random() > 0.1 ? 'Checked Out' : 'Cancelled';
      if (status === 'Checked Out') {
        notes = 'S: Patient reported symptoms. O: Vitals checked, regular examination. A: Standard check notes. P: Prescribe Paracetamol 500mg x10 and Cetirizine 100mg x5.';
        prescriptionStatus = Math.random() > 0.5 ? 'Dispensed' : 'Ready';
      }
    } else if (date === '2026-07-20' && Math.random() > 0.6) {
      // Some checked out today already
      status = 'Checked Out';
      notes = 'S: Checked symptoms. O: Standard response. A: Healthy. P: Prescribe Amoxicillin 250mg x10 and Metformin 100mg x20.';
      prescriptionStatus = 'Pending';
    }

    appointments.push({
      id: `apt_${i}`,
      patientId: patient.id,
      doctorId: doctor.id,
      patientName: patient.name,
      doctorName: doctor.name,
      mobileNumber: patient.phone,
      specialty: doctor.specialty,
      date,
      time,
      status,
      notes: notes || undefined,
      triageUrgency: randomItem(urgencies),
      prescriptionStatus
    });
  }

  // 5. Generate some triage assessments in history
  triageAssessments.push({
    id: 'trg_demo_1',
    patientId: 'pat_demo',
    age: 29,
    gender: 'Male',
    symptoms: 'Sudden onset of crushing pressure in central chest radiating down left arm',
    urgencyScore: 'Critical',
    reasoning: 'Symptoms match typical pattern of acute coronary syndrome (ACS). Radiating chest pain is high indicator.',
    recommendedAction: 'Visit Emergency Room immediately. Do not delay.',
    departmentRouting: 'Cardiology',
    createdAt: '2026-07-20T08:30:00Z'
  });

  triageAssessments.push({
    id: 'trg_demo_2',
    patientId: 'pat_demo',
    age: 29,
    gender: 'Male',
    symptoms: 'Mild dry throat and headache for 2 days',
    urgencyScore: 'Low',
    reasoning: 'Non-specific mild symptoms with short duration. No red flags (breathing issue, severe pain) detected.',
    recommendedAction: 'Self Care: hydration, rest, paracetamol if needed.',
    departmentRouting: 'General Medicine',
    createdAt: '2026-07-18T10:00:00Z'
  });

  // Generate 15 more triage reports for other patients to fill Doctor/Admin queues
  for (let i = 1; i <= 15; i++) {
    const pat = randomItem(patients);
    const urg = randomItem(urgencies);
    
    let symptoms = 'General wellness enquiry.';
    let action = 'Self Care';
    let reasoning = 'Routine follow up.';
    let dept = 'General Medicine';

    if (urg === 'Critical') {
      symptoms = 'Severe pressure chest pain and sweating';
      action = 'Visit Emergency Room';
      reasoning = 'Chest pain combined with autonomic symptoms like sweating signals cardiac emergency.';
      dept = 'Cardiology';
    } else if (urg === 'High') {
      symptoms = 'Shortness of breath and wheezing sound';
      action = 'Consult Doctor Today';
      reasoning = 'Respiratory distress requires active clinical consultation.';
      dept = 'Pulmonology';
    } else if (urg === 'Medium') {
      symptoms = 'High fever of 102F and coughing for three days';
      action = 'Book Appointment';
      reasoning = 'Prolonged fever suggests possible respiratory tract infection.';
      dept = 'General Medicine';
    } else {
      symptoms = 'Mild muscle strain after gym workout';
      action = 'Self Care';
      reasoning = 'Localized pain post-exertion without swelling or trauma.';
      dept = 'Orthopedics';
    }

    triageAssessments.push({
      id: `trg_${i}`,
      patientId: pat.id,
      age: pat.age,
      gender: pat.gender,
      symptoms,
      urgencyScore: urg,
      reasoning,
      recommendedAction: action,
      departmentRouting: dept,
      createdAt: `2026-07-19T${randomRange(10, 18)}:00:00Z`
    });
  }

  // 6. Generate Notifications
  notifications.push({
    id: 'not_1',
    userId: 'usr_patient_demo',
    title: 'Appointment Scheduled Successfully',
    message: 'Your appointment with Dr. Ramesh Iyer is confirmed for today at 10:00 AM.',
    read: false,
    createdAt: '2026-07-20T08:35:00Z'
  });
  
  notifications.push({
    id: 'not_2',
    userId: 'usr_patient_demo',
    title: 'AI Assessment Completed',
    message: 'Your health assessment resulted in a Critical recommendation. Please act promptly.',
    read: true,
    createdAt: '2026-07-20T08:31:00Z'
  });

  // 7. Generate Pharmacy Inventory (100 medicines)
  const medBases = [
    { name: 'Paracetamol', category: 'Analgesics' },
    { name: 'Azithromycin', category: 'Antibiotics' },
    { name: 'Metformin', category: 'Antidiabetic' },
    { name: 'Amoxicillin', category: 'Antibiotics' },
    { name: 'Cetirizine', category: 'Antihistamines' },
    { name: 'Pantoprazole', category: 'Antacids' },
    { name: 'Dolo 650', category: 'Analgesics' },
    { name: 'Insulin', category: 'Antidiabetic' },
    { name: 'Ibuprofen', category: 'Analgesics' },
    { name: 'Atorvastatin', category: 'Cardiovascular' },
    { name: 'Montelukast', category: 'Respiratory' },
    { name: 'Amlodipine', category: 'Cardiovascular' }
  ];
  const suppliersList = ['Cipla India', 'Sun Pharma', 'Lupin Ltd', 'Dr. Reddy\'s Lab', 'Aurobindo Pharma'];

  for (let i = 1; i <= 100; i++) {
    const base = medBases[i % medBases.length];
    const strength = i % 3 === 0 ? '500mg' : i % 3 === 1 ? '250mg' : '100mg';
    medicines.push({
      id: `med_${i}`,
      name: `${base.name} ${strength}`,
      category: base.category,
      stockQuantity: i % 12 === 0 ? randomRange(2, 10) : randomRange(25, 120), // Seed low stocks
      expiryDate: `2027-0${randomRange(1, 9)}-15`,
      supplier: randomItem(suppliersList)
    });
  }

  // 8. Generate 5 Hospitals with full capacity & records profile
  hospitals.push({
    id: 'hosp_1',
    name: 'City Hospital Mumbai',
    city: 'Mumbai',
    address: '102 Marine Drive Road, Churchgate, Mumbai 400020',
    phone: '+91 22 6789 0000',
    email: 'admin.mumbai@cityhospitals.in',
    doctorsCount: 45,
    patientsCount: 1200,
    status: 'Active',
    totalBeds: 250,
    occupiedBeds: 188,
    icuBedsTotal: 30,
    icuBedsOccupied: 24,
    emergencyBedsTotal: 20,
    emergencyBedsOccupied: 16,
    ventilatorsCount: 15,
    ventilatorsInUse: 11,
    oxygenCapacityPercent: 92,
    emergencyStatus: 'Accepting Patients',
    hospitalAdminName: 'Rajesh Malhotra (Chief Administrator)',
    hospitalAdminEmail: 'rajesh.m@cityhospitals.in',
    departments: [
      { name: 'Cardiology', head: 'Dr. Ramesh Iyer', bedsTotal: 50, bedsOccupied: 42, status: 'High Load' },
      { name: 'ICU & Critical Care', head: 'Dr. Sunita Rao', bedsTotal: 30, bedsOccupied: 24, status: 'High Load' },
      { name: 'General Medicine', head: 'Dr. Amit Patel', bedsTotal: 80, bedsOccupied: 61, status: 'Normal Load' },
      { name: 'Emergency & Trauma', head: 'Dr. Vikram Singh', bedsTotal: 20, bedsOccupied: 16, status: 'High Load' },
      { name: 'Pediatrics', head: 'Dr. Priya Nair', bedsTotal: 40, bedsOccupied: 25, status: 'Normal Load' },
      { name: 'Orthopedics', head: 'Dr. Sanjay Gupta', bedsTotal: 30, bedsOccupied: 20, status: 'Normal Load' }
    ]
  });

  hospitals.push({
    id: 'hosp_2',
    name: 'Care Clinic Delhi',
    city: 'Delhi',
    address: '45 Connaught Place, Inner Circle, New Delhi 110001',
    phone: '+91 11 4321 8888',
    email: 'contact@careclinicdelhi.org',
    doctorsCount: 18,
    patientsCount: 450,
    status: 'Active',
    totalBeds: 120,
    occupiedBeds: 72,
    icuBedsTotal: 15,
    icuBedsOccupied: 8,
    emergencyBedsTotal: 10,
    emergencyBedsOccupied: 5,
    ventilatorsCount: 8,
    ventilatorsInUse: 4,
    oxygenCapacityPercent: 88,
    emergencyStatus: 'Accepting Patients',
    hospitalAdminName: 'Dr. Kavita Verma (Facility Director)',
    hospitalAdminEmail: 'kavita.v@careclinicdelhi.org',
    departments: [
      { name: 'General Medicine', head: 'Dr. Meera Kulkarni', bedsTotal: 40, bedsOccupied: 26, status: 'Normal Load' },
      { name: 'Pulmonology', head: 'Dr. Kabir Das', bedsTotal: 30, bedsOccupied: 18, status: 'Normal Load' },
      { name: 'Dermatology', head: 'Dr. Vikram Singh', bedsTotal: 25, bedsOccupied: 12, status: 'Normal Load' },
      { name: 'Neurology', head: 'Dr. Anjali Desai', bedsTotal: 25, bedsOccupied: 16, status: 'Normal Load' }
    ]
  });

  hospitals.push({
    id: 'hosp_3',
    name: 'Apex Hospital Bangalore',
    city: 'Bangalore',
    address: '88 Indiranagar 100ft Road, Bengaluru 560038',
    phone: '+91 80 2525 9999',
    email: 'admin@apexhospitalblr.com',
    doctorsCount: 35,
    patientsCount: 950,
    status: 'Active',
    totalBeds: 200,
    occupiedBeds: 162,
    icuBedsTotal: 25,
    icuBedsOccupied: 22,
    emergencyBedsTotal: 15,
    emergencyBedsOccupied: 14,
    ventilatorsCount: 12,
    ventilatorsInUse: 10,
    oxygenCapacityPercent: 95,
    emergencyStatus: 'Limited Intake',
    hospitalAdminName: 'Srinivas Murthy (Operations Lead)',
    hospitalAdminEmail: 'srinivas.m@apexhospitalblr.com',
    departments: [
      { name: 'Cardiology', head: 'Dr. Anil Joshi', bedsTotal: 45, bedsOccupied: 38, status: 'High Load' },
      { name: 'Neurology', head: 'Dr. Anjali Desai', bedsTotal: 35, bedsOccupied: 30, status: 'High Load' },
      { name: 'Orthopedics', head: 'Dr. Sanjay Gupta', bedsTotal: 50, bedsOccupied: 39, status: 'Normal Load' },
      { name: 'Gynecology', head: 'Dr. Divya Reddy', bedsTotal: 45, bedsOccupied: 33, status: 'Normal Load' },
      { name: 'ICU Unit', head: 'Dr. Anil Joshi', bedsTotal: 25, bedsOccupied: 22, status: 'Critical Load' }
    ]
  });

  hospitals.push({
    id: 'hosp_4',
    name: 'Grace Hospital Kolkata',
    city: 'Kolkata',
    address: '12 Salt Lake Sector V, Kolkata 700091',
    phone: '+91 33 2357 1122',
    email: 'info@gracekolkata.org',
    doctorsCount: 28,
    patientsCount: 780,
    status: 'Active',
    totalBeds: 160,
    occupiedBeds: 105,
    icuBedsTotal: 20,
    icuBedsOccupied: 11,
    emergencyBedsTotal: 12,
    emergencyBedsOccupied: 7,
    ventilatorsCount: 10,
    ventilatorsInUse: 5,
    oxygenCapacityPercent: 90,
    emergencyStatus: 'Accepting Patients',
    hospitalAdminName: 'Subhash Sen (Administrative Superintendent)',
    hospitalAdminEmail: 'subhash.s@gracekolkata.org',
    departments: [
      { name: 'General Medicine', head: 'Dr. Amit Patel', bedsTotal: 50, bedsOccupied: 35, status: 'Normal Load' },
      { name: 'Pediatrics', head: 'Dr. Priya Nair', bedsTotal: 35, bedsOccupied: 22, status: 'Normal Load' },
      { name: 'Pulmonology', head: 'Dr. Sunita Rao', bedsTotal: 40, bedsOccupied: 28, status: 'Normal Load' },
      { name: 'Gastroenterology', head: 'Dr. Meera Kulkarni', bedsTotal: 35, bedsOccupied: 20, status: 'Normal Load' }
    ]
  });

  hospitals.push({
    id: 'hosp_5',
    name: 'Lotus Clinic Chennai',
    city: 'Chennai',
    address: '77 Anna Salai, Thousand Lights, Chennai 600006',
    phone: '+91 44 2829 4455',
    email: 'desk@lotuschennai.com',
    doctorsCount: 12,
    patientsCount: 310,
    status: 'Under Maintenance',
    totalBeds: 80,
    occupiedBeds: 34,
    icuBedsTotal: 10,
    icuBedsOccupied: 4,
    emergencyBedsTotal: 8,
    emergencyBedsOccupied: 2,
    ventilatorsCount: 4,
    ventilatorsInUse: 1,
    oxygenCapacityPercent: 75,
    emergencyStatus: 'Diversion / Full',
    hospitalAdminName: 'Narayanan Raman (Facility Manager)',
    hospitalAdminEmail: 'n.raman@lotuschennai.com',
    departments: [
      { name: 'Outpatient Care', head: 'Dr. Divya Reddy', bedsTotal: 40, bedsOccupied: 18, status: 'Normal Load' },
      { name: 'General Ward', head: 'Dr. Anil Joshi', bedsTotal: 30, bedsOccupied: 12, status: 'Normal Load' },
      { name: 'Minor OT', head: 'Dr. Sanjay Gupta', bedsTotal: 10, bedsOccupied: 4, status: 'Normal Load' }
    ]
  });

  // Assign hospital IDs to demo doctors, patients, appointments, triage & orders
  const hospitalIds = ['hosp_1', 'hosp_2', 'hosp_3', 'hosp_4', 'hosp_5'];
  
  doctors.forEach((doc, idx) => {
    doc.hospitalId = hospitalIds[idx % hospitalIds.length];
  });

  patients.forEach((pat, idx) => {
    pat.hospitalId = hospitalIds[idx % hospitalIds.length];
    pat.admissionStatus = idx % 4 === 0 ? 'Inpatient' : idx % 4 === 1 ? 'Outpatient' : idx % 4 === 2 ? 'Emergency' : 'Discharged';
    pat.roomBed = idx % 4 === 0 ? `Bed-${101 + (idx % 30)}` : undefined;
  });

  appointments.forEach((apt, idx) => {
    apt.hospitalId = hospitalIds[idx % hospitalIds.length];
  });

  triageAssessments.forEach((trg, idx) => {
    trg.hospitalId = hospitalIds[idx % hospitalIds.length];
  });

  medicines.forEach((med, idx) => {
    med.hospitalId = hospitalIds[idx % hospitalIds.length];
  });

  // 9. Generate Pharmacy Orders
  pharmacyOrders.push({ id: 'ord_1', patientName: 'Aarav Sharma', medicines: 'Dolo 650 500mg x10, Pantoprazole 250mg x5', amount: 350, status: 'Ready', createdAt: '2026-07-19T10:00:00Z', hospitalId: 'hosp_1' });
  pharmacyOrders.push({ id: 'ord_2', patientName: 'Priya Patel', medicines: 'Azithromycin 250mg x6, Cetirizine 100mg x10', amount: 580, status: 'Delivered', createdAt: '2026-07-18T14:30:00Z', hospitalId: 'hosp_2' });
  pharmacyOrders.push({ id: 'ord_3', patientName: 'Sanjay Singh', medicines: 'Insulin 100mg x2', amount: 2400, status: 'Pending', createdAt: '2026-07-20T08:00:00Z', hospitalId: 'hosp_3' });

  return {
    users,
    patients,
    doctors,
    appointments,
    triageAssessments,
    vitals,
    notifications,
    medicines,
    pharmacyOrders,
    hospitals
  };
}

