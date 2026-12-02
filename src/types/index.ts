export interface User {
  id: string;
  email: string;
  role: 'patient' | 'doctor' | 'admin' | 'pharmacist' | 'hospital_admin';
  createdAt: string;
  hospitalId?: string;
}

export interface Patient {
  id: string;
  userId: string;
  name: string;
  age: number;
  gender: string;
  phone: string;
  email: string;
  medicalHistory?: string;
  createdAt: string;
  hospitalId?: string;
  admissionStatus?: 'Inpatient' | 'Outpatient' | 'Emergency' | 'Discharged';
  roomBed?: string;
}

export interface Doctor {
  id: string;
  userId: string;
  name: string;
  specialty: string;
  rating: number;
  patientsTreated: number;
  status: 'Available' | 'In Surgery' | 'On Break';
  phone: string;
  email: string;
  availability: string; // e.g. "9:00 AM - 5:00 PM"
  hospitalId?: string;
}

export interface Appointment {
  id: string;
  patientId: string;
  doctorId: string;
  patientName: string;
  doctorName: string;
  mobileNumber: string;
  specialty: string;
  date: string; // YYYY-MM-DD
  time: string; // e.g. "10:30 AM"
  status: 'Confirmed' | 'Checked Out' | 'Cancelled';
  notes?: string; // SOAP consultation notes written by Doctor
  triageUrgency: 'Critical' | 'High' | 'Medium' | 'Low';
  prescriptionStatus?: 'Pending' | 'Processing' | 'Ready' | 'Dispensed';
  hospitalId?: string;
}

export interface TriageAssessment {
  id: string;
  patientId: string;
  age: number;
  gender: string;
  symptoms: string;
  urgencyScore: 'Critical' | 'High' | 'Medium' | 'Low';
  reasoning: string;
  recommendedAction: string;
  departmentRouting: string;
  createdAt: string;
  hospitalId?: string;
}

export interface VitalLog {
  id: string;
  patientId: string;
  heartRate: number;
  bloodPressure: string;
  temperature: number;
  recordedAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface Medicine {
  id: string;
  name: string;
  category: string;
  stockQuantity: number;
  expiryDate: string;
  supplier: string;
  hospitalId?: string;
}

export interface PharmacyOrder {
  id: string;
  patientName: string;
  medicines: string;
  amount: number;
  status: 'Pending' | 'Packed' | 'Ready' | 'Delivered';
  createdAt: string;
  hospitalId?: string;
}

export interface DepartmentInfo {
  name: string;
  head: string;
  bedsTotal: number;
  bedsOccupied: number;
  status: 'Normal Load' | 'High Load' | 'Critical Load';
}

export interface Hospital {
  id: string;
  name: string;
  city: string;
  address?: string;
  phone?: string;
  email?: string;
  doctorsCount: number;
  patientsCount: number;
  status: 'Active' | 'Under Maintenance';
  totalBeds: number;
  occupiedBeds: number;
  icuBedsTotal: number;
  icuBedsOccupied: number;
  emergencyBedsTotal: number;
  emergencyBedsOccupied: number;
  ventilatorsCount: number;
  ventilatorsInUse: number;
  oxygenCapacityPercent: number;
  emergencyStatus: 'Accepting Patients' | 'Diversion / Full' | 'Limited Intake';
  hospitalAdminName?: string;
  hospitalAdminEmail?: string;
  departments?: DepartmentInfo[];
}

