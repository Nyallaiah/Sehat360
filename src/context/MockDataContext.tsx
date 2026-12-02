import React, { createContext, useContext, useState, useEffect } from 'react';
import type { User, Patient, Doctor, Appointment, TriageAssessment, Notification, Medicine, PharmacyOrder, Hospital } from '../types';
import { generateDemoData } from '../utils/demoDataGenerator';

interface MockDataContextType {
  currentUser: User | null;
  patients: Patient[];
  doctors: Doctor[];
  appointments: Appointment[];
  triageAssessments: TriageAssessment[];
  notifications: Notification[];
  medicines: Medicine[];
  pharmacyOrders: PharmacyOrder[];
  hospitals: Hospital[];
  login: (email: string, role: 'patient' | 'doctor' | 'admin' | 'pharmacist' | 'hospital_admin') => boolean;
  logout: () => void;
  registerPatient: (name: string, email: string, age: number, gender: string, phone: string) => boolean;
  updatePatientProfile: (patientId: string, name: string, age: number, gender: string, phone: string, email: string) => void;
  bookAppointment: (appointment: Omit<Appointment, 'id' | 'status'>) => void;
  cancelAppointment: (id: string) => void;
  submitTriageAssessment: (age: number, gender: string, symptoms: string) => Promise<TriageAssessment>;
  addSOAPNotes: (appointmentId: string, notes: string) => void;
  updateDoctorStatus: (doctorId: string, status: Doctor['status']) => void;
  markNotificationRead: (notificationId: string) => void;
  clearNotifications: () => void;
  addMedicine: (medicine: Omit<Medicine, 'id'>) => void;
  updateMedicineStock: (id: string, newStock: number) => void;
  removeMedicine: (id: string) => void;
  updateOrderStatus: (id: string, status: PharmacyOrder['status']) => void;
  updatePrescriptionStatus: (id: string, status: Appointment['prescriptionStatus']) => void;
  addHospital: (hosp: Omit<Hospital, 'id'>) => void;
  updateHospital: (id: string, hosp: Omit<Hospital, 'id'>) => void;
  updateHospitalEmergencyStatus: (id: string, status: Hospital['emergencyStatus']) => void;
  admitPatientToHospital: (patientId: string, hospitalId: string, roomBed: string, status: Patient['admissionStatus']) => void;
  assignDoctorToHospital: (doctorId: string, hospitalId: string) => void;
  addHospitalPatient: (hospitalId: string, patientData: { name: string; age: number; gender: string; phone: string; email: string; medicalHistory?: string; admissionStatus: Patient['admissionStatus']; roomBed?: string }) => void;
}

const MockDataContext = createContext<MockDataContextType | undefined>(undefined);

export const MockDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [triageAssessments, setTriageAssessments] = useState<TriageAssessment[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [pharmacyOrders, setPharmacyOrders] = useState<PharmacyOrder[]>([]);
  const [hospitals, setHospitals] = useState<Hospital[]>([]);

  // Load and seed database on initial render
  useEffect(() => {
    const isSeeded = localStorage.getItem('sehat360_seeded_v6');
    if (!isSeeded) {
      const demoData = generateDemoData();
      localStorage.setItem('sehat360_users', JSON.stringify(demoData.users));
      localStorage.setItem('sehat360_patients', JSON.stringify(demoData.patients));
      localStorage.setItem('sehat360_doctors', JSON.stringify(demoData.doctors));
      localStorage.setItem('sehat360_appointments', JSON.stringify(demoData.appointments));
      localStorage.setItem('sehat360_triage', JSON.stringify(demoData.triageAssessments));
      localStorage.setItem('sehat360_notifications', JSON.stringify(demoData.notifications));
      localStorage.setItem('sehat360_medicines', JSON.stringify(demoData.medicines));
      localStorage.setItem('sehat360_orders', JSON.stringify(demoData.pharmacyOrders));
      localStorage.setItem('sehat360_hospitals', JSON.stringify(demoData.hospitals));
      localStorage.setItem('sehat360_seeded_v6', 'true');


      setPatients(demoData.patients);
      setDoctors(demoData.doctors);
      setAppointments(demoData.appointments);
      setTriageAssessments(demoData.triageAssessments);
      setNotifications(demoData.notifications);
      setMedicines(demoData.medicines);
      setPharmacyOrders(demoData.pharmacyOrders);
      setHospitals(demoData.hospitals);
    } else {
      try {
        setPatients(JSON.parse(localStorage.getItem('sehat360_patients') || '[]'));
        setDoctors(JSON.parse(localStorage.getItem('sehat360_doctors') || '[]'));
        setAppointments(JSON.parse(localStorage.getItem('sehat360_appointments') || '[]'));
        setTriageAssessments(JSON.parse(localStorage.getItem('sehat360_triage') || '[]'));
        setNotifications(JSON.parse(localStorage.getItem('sehat360_notifications') || '[]'));
        setMedicines(JSON.parse(localStorage.getItem('sehat360_medicines') || '[]'));
        setPharmacyOrders(JSON.parse(localStorage.getItem('sehat360_orders') || '[]'));
        setHospitals(JSON.parse(localStorage.getItem('sehat360_hospitals') || '[]'));
      } catch (err) {
        console.error("Corrupted localStorage data, resetting demo state:", err);
        localStorage.removeItem('sehat360_seeded_v4');
      }
    }

    // Check active session safely
    try {
      const activeSession = sessionStorage.getItem('sehat360_session');
      if (activeSession) {
        const parsedUser = JSON.parse(activeSession);
        if (parsedUser && parsedUser.role) {
          setCurrentUser(parsedUser);
        } else {
          sessionStorage.removeItem('sehat360_session');
        }
      }
    } catch (e) {
      sessionStorage.removeItem('sehat360_session');
    }
  }, []);

  // Sync helpers
  const saveToStorage = (key: string, data: any) => {
    localStorage.setItem(key, JSON.stringify(data));
  };

  // Mock Authentication Login
  const login = (email: string, role: 'patient' | 'doctor' | 'admin' | 'pharmacist' | 'hospital_admin'): boolean => {
    const usersList: User[] = JSON.parse(localStorage.getItem('sehat360_users') || '[]');
    let matchedUser = usersList.find(u => u.email.toLowerCase() === email.toLowerCase() && u.role === role);

    // Dynamic signin fallback to prevent demo errors
    if (!matchedUser) {
      if (email.includes('@sehat360.com') || email.includes('@')) {
        matchedUser = {
          id: `usr_${role}_${Date.now()}`,
          email: email.toLowerCase(),
          role,
          hospitalId: role === 'hospital_admin' ? 'hosp_1' : undefined,
          createdAt: new Date().toISOString()
        };
        const updatedUsersList = [...usersList, matchedUser];
        saveToStorage('sehat360_users', updatedUsersList);

        // If it is a doctor/patient, create corresponding profile
        if (role === 'patient') {
          const newPat: Patient = {
            id: `pat_${Date.now()}`,
            userId: matchedUser.id,
            name: email.split('@')[0].toUpperCase().replace('.', ' '),
            age: 30,
            gender: 'Male',
            phone: '+91 99999 99999',
            email: email.toLowerCase(),
            createdAt: new Date().toISOString()
          };
          const updatedPats = [...patients, newPat];
          setPatients(updatedPats);
          saveToStorage('sehat360_patients', updatedPats);
        } else if (role === 'doctor') {
          const newDoc: Doctor = {
            id: `doc_${Date.now()}`,
            userId: matchedUser.id,
            name: 'Dr. ' + email.split('@')[0].toUpperCase().replace('.', ' '),
            specialty: 'General Medicine',
            rating: 5.0,
            patientsTreated: 0,
            status: 'Available',
            phone: '+91 99999 99999',
            email: email.toLowerCase(),
            availability: '09:00 AM - 05:00 PM'
          };
          const updatedDocs = [...doctors, newDoc];
          setDoctors(updatedDocs);
          saveToStorage('sehat360_doctors', updatedDocs);
        }
      } else {
        return false;
      }
    }

    setCurrentUser(matchedUser);
    sessionStorage.setItem('sehat360_session', JSON.stringify(matchedUser));
    return true;
  };

  const logout = () => {
    setCurrentUser(null);
    sessionStorage.removeItem('sehat360_session');
  };

  // Mock Register Patient
  const registerPatient = (name: string, email: string, age: number, gender: string, phone: string): boolean => {
    const usersList: User[] = JSON.parse(localStorage.getItem('sehat360_users') || '[]');
    const emailExists = usersList.some(u => u.email.toLowerCase() === email.toLowerCase());
    if (emailExists) return false;

    const newUserId = `usr_pat_${Date.now()}`;
    const newPatId = `pat_${Date.now()}`;

    const newUser: User = {
      id: newUserId,
      email: email.toLowerCase(),
      role: 'patient',
      createdAt: new Date().toISOString()
    };

    const newPatient: Patient = {
      id: newPatId,
      userId: newUserId,
      name,
      age,
      gender,
      phone,
      email: email.toLowerCase(),
      createdAt: new Date().toISOString()
    };

    const updatedUsers = [...usersList, newUser];
    const updatedPats = [...patients, newPatient];

    saveToStorage('sehat360_users', updatedUsers);
    setPatients(updatedPats);
    saveToStorage('sehat360_patients', updatedPats);
    return true;
  };

  // Update Patient Profile
  const updatePatientProfile = (patientId: string, name: string, age: number, gender: string, phone: string, email: string) => {
    const updatedPats = patients.map(p => {
      if (p.id === patientId) {
        return { ...p, name, age, gender, phone, email };
      }
      return p;
    });
    setPatients(updatedPats);
    saveToStorage('sehat360_patients', updatedPats);
  };

  // Book Appointment
  const bookAppointment = (appointmentData: Omit<Appointment, 'id' | 'status'>) => {
    const newAppointment: Appointment = {
      ...appointmentData,
      id: `apt_${Date.now()}`,
      status: 'Confirmed'
    };

    const updatedApts = [newAppointment, ...appointments];
    setAppointments(updatedApts);
    saveToStorage('sehat360_appointments', updatedApts);

    // Create Notification
    const newNotification: Notification = {
      id: `not_${Date.now()}`,
      userId: currentUser?.id || '',
      title: 'Appointment Scheduled',
      message: `Your visit with ${appointmentData.doctorName || 'the specialist'} is booked for ${appointmentData.date} at ${appointmentData.time}.`,
      read: false,
      createdAt: new Date().toISOString()
    };
    const updatedNotifications = [newNotification, ...notifications];
    setNotifications(updatedNotifications);
    saveToStorage('sehat360_notifications', updatedNotifications);
  };

  // Cancel Appointment
  const cancelAppointment = (id: string) => {
    const updatedApts = appointments.map(apt => {
      if (apt.id === id) return { ...apt, status: 'Cancelled' as const };
      return apt;
    });
    setAppointments(updatedApts);
    saveToStorage('sehat360_appointments', updatedApts);
  };

  // Submit Triage Assessment (AI Simulator)
  const submitTriageAssessment = (age: number, gender: string, symptoms: string): Promise<TriageAssessment> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        // Triage mapping rules matching spec
        let urgency: 'Critical' | 'High' | 'Medium' | 'Low' = 'Low';
        let action = 'Self Care: Monitor your condition, stay hydrated and rest.';
        let reasoning = 'Your symptoms appear mild and do not match immediate clinical urgency indicators.';
        let dept = 'General Medicine';

        const normalizedSymptoms = symptoms.toLowerCase();

        if (normalizedSymptoms.includes('chest pain') || normalizedSymptoms.includes('heart pain') || normalizedSymptoms.includes('cardiac')) {
          urgency = 'Critical';
          action = 'Visit Emergency Room immediately! Seek urgent medical attention. Do not attempt to drive yourself.';
          reasoning = 'Chest pain is a classic indicator of high cardiac threat or acute myocardial event. Immediate specialist consult required.';
          dept = 'Cardiology';
        } else if (normalizedSymptoms.includes('breathing difficulty') || normalizedSymptoms.includes('shortness of breath') || normalizedSymptoms.includes('suffocation') || normalizedSymptoms.includes('breathless')) {
          urgency = 'High';
          action = 'Consult Doctor Today! Book a diagnostic check-up or visit our outpatient clinic within 12 hours.';
          reasoning = 'Shortness of breath could signal respiratory distress, asthma attack, or pulmonary congestion.';
          dept = 'Pulmonology';
        } else if (normalizedSymptoms.includes('fever') || normalizedSymptoms.includes('high fever') || normalizedSymptoms.includes('temperature')) {
          urgency = 'Medium';
          action = 'Book Appointment! Schedule a normal outpatient review within 24-48 hours.';
          reasoning = 'Fever suggests active infection. Monitoring temperature and a general diagnostic consultation is recommended.';
          dept = 'General Medicine';
        } else if (normalizedSymptoms.includes('headache') || normalizedSymptoms.includes('body pain') || normalizedSymptoms.includes('muscle pain')) {
          urgency = 'Low';
          action = 'Self Care: Keep hydrated, take OTC paracetamol if safe, rest, and follow-up if symptoms persist.';
          reasoning = 'Symptom corresponds to routine musculoskeletal or minor viral indicators, showing low urgent systemic flags.';
          dept = 'General Medicine';
        }

        const patientProfile = patients.find(p => p.userId === currentUser?.id);
        const patientId = patientProfile?.id || 'pat_demo';

        const newAssessment: TriageAssessment = {
          id: `trg_${Date.now()}`,
          patientId,
          age,
          gender,
          symptoms,
          urgencyScore: urgency,
          reasoning,
          recommendedAction: action,
          departmentRouting: dept,
          createdAt: new Date().toISOString()
        };

        const updatedTriage = [newAssessment, ...triageAssessments];
        setTriageAssessments(updatedTriage);
        saveToStorage('sehat360_triage', updatedTriage);

        // Schedule Notification
        const newNotification: Notification = {
          id: `not_${Date.now()}`,
          userId: currentUser?.id || '',
          title: `AI Assessment Completed: ${urgency} Urgency`,
          message: `AI triage recommends: "${action.slice(0, 60)}...". Department routing: ${dept}.`,
          read: false,
          createdAt: new Date().toISOString()
        };
        const updatedNotifications = [newNotification, ...notifications];
        setNotifications(updatedNotifications);
        saveToStorage('sehat360_notifications', updatedNotifications);

        resolve(newAssessment);
      }, 1500); // Simulate network latency typing animation
    });
  };

  // Add SOAP notes by Doctor
  const addSOAPNotes = (appointmentId: string, notes: string) => {
    const updatedApts = appointments.map(apt => {
      if (apt.id === appointmentId) {
        return {
          ...apt,
          notes,
          status: 'Checked Out' as const,
          prescriptionStatus: 'Pending' as const
        };
      }
      return apt;
    });
    setAppointments(updatedApts);
    saveToStorage('sehat360_appointments', updatedApts);

    // Notify pharmacy (pharmacist) of new prescription
    const newNot: Notification = {
      id: `not_${Date.now()}`,
      userId: 'usr_doctor_demo', // mock trigger source
      title: 'New Prescription Received',
      message: `A new prescription has been submitted for patient ${appointments.find(a => a.id === appointmentId)?.patientName || 'Outpatient'}.`,
      read: false,
      createdAt: new Date().toISOString()
    };
    // Sync notifications for the pharmacist view
    const updatedNotifications = [newNot, ...notifications];
    setNotifications(updatedNotifications);
    saveToStorage('sehat360_notifications', updatedNotifications);
  };

  // Update Doctor Availability Status
  const updateDoctorStatus = (doctorId: string, status: Doctor['status']) => {
    const updatedDocs = doctors.map(doc => {
      if (doc.id === doctorId) {
        return { ...doc, status };
      }
      return doc;
    });
    setDoctors(updatedDocs);
    saveToStorage('sehat360_doctors', updatedDocs);
  };

  // Notification management
  const markNotificationRead = (notificationId: string) => {
    const updatedNotifications = notifications.map(not => {
      if (not.id === notificationId) return { ...not, read: true };
      return not;
    });
    setNotifications(updatedNotifications);
    saveToStorage('sehat360_notifications', updatedNotifications);
  };

  const clearNotifications = () => {
    const updatedNotifications = notifications.map(not => ({ ...not, read: true }));
    setNotifications(updatedNotifications);
    saveToStorage('sehat360_notifications', updatedNotifications);
  };

  // Pharmacy Medicine Management
  const addMedicine = (med: Omit<Medicine, 'id'>) => {
    const newMed: Medicine = { ...med, id: `med_${Date.now()}` };
    const updated = [newMed, ...medicines];
    setMedicines(updated);
    saveToStorage('sehat360_medicines', updated);
  };

  const updateMedicineStock = (id: string, newStock: number) => {
    const updated = medicines.map(m => m.id === id ? { ...m, stockQuantity: newStock } : m);
    setMedicines(updated);
    saveToStorage('sehat360_medicines', updated);

    // Notify if low stock
    const med = medicines.find(m => m.id === id);
    if (newStock < 20 && med) {
      const newNot: Notification = {
        id: `not_${Date.now()}`,
        userId: currentUser?.id || 'usr_admin_demo',
        title: 'Low Stock Alert',
        message: `Medicine "${med.name}" stock level has dropped to ${newStock} units.`,
        read: false,
        createdAt: new Date().toISOString()
      };
      setNotifications(prev => [newNot, ...prev]);
    }
  };

  const removeMedicine = (id: string) => {
    const updated = medicines.filter(m => m.id !== id);
    setMedicines(updated);
    saveToStorage('sehat360_medicines', updated);
  };

  const updateOrderStatus = (id: string, status: PharmacyOrder['status']) => {
    const updated = pharmacyOrders.map(o => o.id === id ? { ...o, status } : o);
    setPharmacyOrders(updated);
    saveToStorage('sehat360_orders', updated);

    if (status === 'Ready') {
      const order = pharmacyOrders.find(o => o.id === id);
      const pat = patients.find(p => p.name === order?.patientName);
      if (pat) {
        const newNot: Notification = {
          id: `not_${Date.now()}`,
          userId: pat.userId,
          title: 'Order Ready for Pickup',
          message: `Your pharmacy order #${id} is packed and ready for pickup at the counter.`,
          read: false,
          createdAt: new Date().toISOString()
        };
        setNotifications(prev => [newNot, ...prev]);
      }
    }
  };

  const updatePrescriptionStatus = (id: string, status: Appointment['prescriptionStatus']) => {
    const updatedApts = appointments.map(apt => {
      if (apt.id === id) {
        // Deduct inventory when dispensed
        if (status === 'Dispensed' && apt.prescriptionStatus !== 'Dispensed') {
          const planText = apt.notes || '';
          const matchedMeds = medicines.filter(m => planText.toLowerCase().includes(m.name.toLowerCase()));
          if (matchedMeds.length > 0) {
            const updatedMedicines = medicines.map(med => {
              const isMatched = matchedMeds.some(m => m.id === med.id);
              if (isMatched) {
                return { ...med, stockQuantity: Math.max(0, med.stockQuantity - 10) };
              }
              return med;
            });
            setMedicines(updatedMedicines);
            saveToStorage('sehat360_medicines', updatedMedicines);
          }
        }
        return { ...apt, prescriptionStatus: status };
      }
      return apt;
    });
    setAppointments(updatedApts);
    saveToStorage('sehat360_appointments', updatedApts);
  };

  // Hospital Management CRUD
  const addHospital = (h: Omit<Hospital, 'id'>) => {
    const newHosp: Hospital = { ...h, id: `hosp_${Date.now()}` };
    const updated = [...hospitals, newHosp];
    setHospitals(updated);
    saveToStorage('sehat360_hospitals', updated);
  };

  const updateHospital = (id: string, data: Omit<Hospital, 'id'>) => {
    const updated = hospitals.map(h => h.id === id ? { ...h, ...data } : h);
    setHospitals(updated);
    saveToStorage('sehat360_hospitals', updated);
  };

  const updateHospitalEmergencyStatus = (id: string, emergencyStatus: Hospital['emergencyStatus']) => {
    const updated = hospitals.map(h => h.id === id ? { ...h, emergencyStatus } : h);
    setHospitals(updated);
    saveToStorage('sehat360_hospitals', updated);
  };

  const admitPatientToHospital = (patientId: string, hospitalId: string, roomBed: string, admissionStatus: Patient['admissionStatus'] = 'Inpatient') => {
    const updated = patients.map(p => p.id === patientId ? { ...p, hospitalId, roomBed, admissionStatus } : p);
    setPatients(updated);
    saveToStorage('sehat360_patients', updated);

    // Update hospital counts
    const hospitalPatientsCount = updated.filter(p => p.hospitalId === hospitalId).length;
    const updatedHospitals = hospitals.map(h => h.id === hospitalId ? { ...h, patientsCount: hospitalPatientsCount } : h);
    setHospitals(updatedHospitals);
    saveToStorage('sehat360_hospitals', updatedHospitals);
  };

  const assignDoctorToHospital = (doctorId: string, hospitalId: string) => {
    const updated = doctors.map(d => d.id === doctorId ? { ...d, hospitalId } : d);
    setDoctors(updated);
    saveToStorage('sehat360_doctors', updated);

    // Update hospital doctors count
    const hospitalDocsCount = updated.filter(d => d.hospitalId === hospitalId).length;
    const updatedHospitals = hospitals.map(h => h.id === hospitalId ? { ...h, doctorsCount: hospitalDocsCount } : h);
    setHospitals(updatedHospitals);
    saveToStorage('sehat360_hospitals', updatedHospitals);
  };

  const addHospitalPatient = (
    hospitalId: string,
    patientData: {
      name: string;
      age: number;
      gender: string;
      phone: string;
      email: string;
      medicalHistory?: string;
      admissionStatus: Patient['admissionStatus'];
      roomBed?: string;
    }
  ) => {
    const newPatId = `pat_${Date.now()}`;
    const newUserId = `usr_${newPatId}`;

    const newPatient: Patient = {
      id: newPatId,
      userId: newUserId,
      name: patientData.name,
      age: patientData.age,
      gender: patientData.gender,
      phone: patientData.phone,
      email: patientData.email,
      medicalHistory: patientData.medicalHistory || 'None',
      createdAt: new Date().toISOString(),
      hospitalId,
      admissionStatus: patientData.admissionStatus,
      roomBed: patientData.roomBed
    };

    const updatedPatients = [newPatient, ...patients];
    setPatients(updatedPatients);
    saveToStorage('sehat360_patients', updatedPatients);

    // Update hospital patient count
    const count = updatedPatients.filter(p => p.hospitalId === hospitalId).length;
    const updatedHospitals = hospitals.map(h => h.id === hospitalId ? { ...h, patientsCount: count } : h);
    setHospitals(updatedHospitals);
    saveToStorage('sehat360_hospitals', updatedHospitals);
  };

  return (
    <MockDataContext.Provider
      value={{
        currentUser,
        patients,
        doctors,
        appointments,
        triageAssessments,
        notifications,
        medicines,
        pharmacyOrders,
        hospitals,
        login,
        logout,
        registerPatient,
        updatePatientProfile,
        bookAppointment,
        cancelAppointment,
        submitTriageAssessment,
        addSOAPNotes,
        updateDoctorStatus,
        markNotificationRead,
        clearNotifications,
        addMedicine,
        updateMedicineStock,
        removeMedicine,
        updateOrderStatus,
        updatePrescriptionStatus,
        addHospital,
        updateHospital,
        updateHospitalEmergencyStatus,
        admitPatientToHospital,
        assignDoctorToHospital,
        addHospitalPatient
      }}
    >
      {children}
    </MockDataContext.Provider>
  );
};


export const useMockData = () => {
  const context = useContext(MockDataContext);
  if (context === undefined) {
    throw new Error('useMockData must be used within a MockDataProvider');
  }
  return context;
};
