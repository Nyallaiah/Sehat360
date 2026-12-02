import React, { useState } from 'react';
import { useMockData } from './context/MockDataContext';

// Auth Pages
import { Login } from './pages/auth/Login';
import { Register } from './pages/auth/Register';
import { ForgotPassword } from './pages/auth/ForgotPassword';

// Shared Components
import { Header } from './components/shared/Header';

// Patient Components & Pages
import { PatientSidebar } from './components/patient/PatientSidebar';
import { PatientDashboardHome } from './pages/patient/PatientDashboardHome';
import { AITriageChat } from './pages/patient/AITriageChat';
import { AppointmentBooking } from './pages/patient/AppointmentBooking';
import { MedicalRecords } from './pages/patient/MedicalRecords';
import { PatientProfile } from './pages/patient/PatientProfile';
import { IVRReminders } from './pages/patient/IVRReminders';

// Doctor Components & Pages
import { DoctorSidebar } from './components/doctor/DoctorSidebar';
import { DoctorDashboardHome } from './pages/doctor/DoctorDashboardHome';
import { DoctorPatientQueue } from './pages/doctor/DoctorPatientQueue';
import { DoctorTriageReports } from './pages/doctor/DoctorTriageReports';
import { DoctorAppointments } from './pages/doctor/DoctorAppointments';

// Admin Components & Pages
import { AdminSidebar } from './components/admin/AdminSidebar';
import { SuperAdminDashboard } from './pages/admin/SuperAdminDashboard';
import { AdminHospitals } from './pages/admin/AdminHospitals';

import { AdminDoctors } from './pages/admin/AdminDoctors';
import { AdminPatients } from './pages/admin/AdminPatients';
import { HospitalAdminDashboard } from './pages/admin/HospitalAdminDashboard';
import { HospitalAdminSidebar } from './components/hospital/HospitalAdminSidebar';


// Pharmacist Components & Pages
import { PharmacistSidebar } from './components/pharmacist/PharmacistSidebar';
import { PharmacistDashboardHome } from './pages/pharmacist/PharmacistDashboardHome';
import { PharmacistPrescriptions } from './pages/pharmacist/PharmacistPrescriptions';
import { PharmacistInventory } from './pages/pharmacist/PharmacistInventory';
import { PharmacistOrders } from './pages/pharmacist/PharmacistOrders';
import { PharmacistPatients } from './pages/pharmacist/PharmacistPatients';
import { PharmacistReports } from './pages/pharmacist/PharmacistReports';

const App: React.FC = () => {
  const { currentUser } = useMockData();

  // Root Navigation States
  const [authPage, setAuthPage] = useState<'login' | 'register' | 'forgot-password'>('login');
  
  // Dashboard Sub-navigation states
  const [patientPage, setPatientPage] = useState<string>('dashboard');
  const [doctorPage, setDoctorPage] = useState<string>('dashboard');
  const [adminPage, setAdminPage] = useState<string>('dashboard');
  const [pharmacistPage, setPharmacistPage] = useState<string>('dashboard');
  const [hospitalAdminTab, setHospitalAdminTab] = useState<string>('overview');

  // Multi-page messaging param states
  const [bookingPrefills, setBookingPrefills] = useState<{
    prefilledSpecialty?: string;
    prefilledUrgency?: 'Critical' | 'High' | 'Medium' | 'Low';
  }>({});

  // Mobile responsive sidebar state
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Auth Redirects Router
  if (!currentUser) {
    switch (authPage) {
      case 'register':
        return <Register onNavigate={(p) => setAuthPage(p as any)} />;
      case 'forgot-password':
        return <ForgotPassword onNavigate={(p) => setAuthPage(p as any)} />;
      case 'login':
      default:
        return <Login onNavigate={(p) => setAuthPage(p as any)} />;
    }
  }

  // Dashboard Role-based renderers
  if (currentUser.role === 'patient') {
    const handlePatientNavigate = (page: string, params?: any) => {
      setPatientPage(page);
      setSidebarOpen(false);
      if (params) {
        setBookingPrefills(params);
      } else {
        setBookingPrefills({});
      }
    };

    const renderPatientPage = () => {
      switch (patientPage) {
        case 'triage':
          return <AITriageChat onNavigate={handlePatientNavigate} />;
        case 'ivr':
          return <IVRReminders />;
        case 'appointments':
          return (
            <AppointmentBooking
              prefilledSpecialty={bookingPrefills.prefilledSpecialty}
              prefilledUrgency={bookingPrefills.prefilledUrgency}
            />
          );
        case 'records':
          return <MedicalRecords />;
        case 'profile':
          return <PatientProfile />;
        case 'dashboard':
        default:
          return <PatientDashboardHome onNavigate={handlePatientNavigate} />;
      }
    };

    const getHeaderTitle = () => {
      switch (patientPage) {
        case 'triage':
          return 'AI Symptom Triage';
        case 'ivr':
          return 'Bilingual IVR Medication Reminders (English & తెలుగు)';
        case 'appointments':
          return 'Schedule consultations';
        case 'records':
          return 'Medical Records Vault';
        case 'profile':
          return 'Patient Profile settings';
        case 'dashboard':
        default:
          return 'Patient Health Center';
      }
    };

    return (
      <div className="flex h-screen overflow-hidden bg-slate-50">
        <PatientSidebar currentPage={patientPage} onNavigate={handlePatientNavigate} isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <div className="flex-1 flex flex-col overflow-hidden">
          <Header title={getHeaderTitle()} onNavigateRole={() => handlePatientNavigate('dashboard')} onToggleSidebar={() => setSidebarOpen(true)} />
          <main className="flex-1 overflow-y-auto p-4 md:p-6">
            {renderPatientPage()}
          </main>
        </div>
      </div>
    );
  }

  if (currentUser.role === 'doctor') {
    const handleDoctorNavigate = (page: string) => {
      setDoctorPage(page);
      setSidebarOpen(false);
    };

    const renderDoctorPage = () => {
      switch (doctorPage) {
        case 'patients':
          return <DoctorPatientQueue />;
        case 'triage':
          return <DoctorTriageReports />;
        case 'appointments':
          return <DoctorAppointments />;
        case 'dashboard':
        default:
          return <DoctorDashboardHome onNavigate={handleDoctorNavigate} />;
      }
    };

    const getHeaderTitle = () => {
      switch (doctorPage) {
        case 'patients':
          return 'Rostered Patient Queue';
        case 'triage':
          return 'AI Triage Assessments';
        case 'appointments':
          return 'Availability Schedules';
        case 'dashboard':
        default:
          return 'Clinical Operations Dashboard';
      }
    };

    return (
      <div className="flex h-screen overflow-hidden bg-slate-50">
        <DoctorSidebar currentPage={doctorPage} onNavigate={handleDoctorNavigate} isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <div className="flex-1 flex flex-col overflow-hidden">
          <Header title={getHeaderTitle()} onNavigateRole={() => handleDoctorNavigate('dashboard')} onToggleSidebar={() => setSidebarOpen(true)} />
          <main className="flex-1 overflow-y-auto p-4 md:p-6">
            {renderDoctorPage()}
          </main>
        </div>
      </div>
    );
  }

  if (currentUser.role === 'hospital_admin') {
    const handleHospitalTabChange = (tab: string) => {
      setHospitalAdminTab(tab);
      setSidebarOpen(false);
    };

    return (
      <div className="flex h-screen overflow-hidden bg-slate-50">
        <HospitalAdminSidebar
          currentTab={hospitalAdminTab}
          onTabChange={handleHospitalTabChange}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />
        <div className="flex-1 flex flex-col overflow-hidden">
          <Header
            title="Hospital Administrator Core Dashboard"
            onNavigateRole={() => handleHospitalTabChange('overview')}
            onToggleSidebar={() => setSidebarOpen(true)}
          />
          <main className="flex-1 overflow-y-auto p-4 md:p-6">
            <HospitalAdminDashboard
              initialHospitalId={currentUser.hospitalId || 'hosp_1'}
              activeTabProp={hospitalAdminTab}
            />
          </main>
        </div>
      </div>
    );
  }

  if (currentUser.role === 'admin') {
    const handleAdminNavigate = (page: string, params?: any) => {
      setAdminPage(page);
      setSidebarOpen(false);
      if (params && params.hospitalId) {
        setBookingPrefills((prev) => ({ ...prev, targetHospitalId: params.hospitalId }));
      }
    };

    const renderAdminPage = () => {
      switch (adminPage) {
        case 'hospital-dashboard':
          return (
            <HospitalAdminDashboard
              initialHospitalId={(bookingPrefills as any).targetHospitalId}
              onNavigateBack={() => handleAdminNavigate('hospitals')}
            />
          );
        case 'hospitals':
          return (
            <AdminHospitals
              onOpenHospitalDashboard={(hospId) => handleAdminNavigate('hospital-dashboard', { hospitalId: hospId })}
            />
          );
        case 'doctors':
          return <AdminDoctors />;
        case 'patients':
          return <AdminPatients />;
        case 'dashboard':
        default:
          return <SuperAdminDashboard />;
      }
    };


    const getHeaderTitle = () => {
      switch (adminPage) {
        case 'hospital-dashboard':
          return 'Hospital Administrator Command Center';
        case 'hospitals':
          return 'Hospital Capacity & Records Control';
        case 'doctors':
          return 'Medical Staff Registry';
        case 'patients':
          return 'Demographic Records Directory';
        case 'dashboard':
        default:
          return 'System Administrator Core';
      }
    };

    return (
      <div className="flex h-screen overflow-hidden bg-slate-50">
        <AdminSidebar currentPage={adminPage} onNavigate={handleAdminNavigate} isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <div className="flex-1 flex flex-col overflow-hidden">
          <Header title={getHeaderTitle()} onNavigateRole={() => handleAdminNavigate('dashboard')} onToggleSidebar={() => setSidebarOpen(true)} />
          <main className="flex-1 overflow-y-auto p-4 md:p-6">
            {renderAdminPage()}
          </main>
        </div>
      </div>
    );
  }

  if (currentUser.role === 'pharmacist') {
    const handlePharmacistNavigate = (page: string) => {
      setPharmacistPage(page);
      setSidebarOpen(false);
    };

    const renderPharmacistPage = () => {
      switch (pharmacistPage) {
        case 'prescriptions':
          return <PharmacistPrescriptions />;
        case 'inventory':
          return <PharmacistInventory />;
        case 'orders':
          return <PharmacistOrders />;
        case 'patients':
          return <PharmacistPatients />;
        case 'reports':
          return <PharmacistReports />;
        case 'dashboard':
        default:
          return <PharmacistDashboardHome onNavigate={handlePharmacistNavigate} />;
      }
    };

    const getHeaderTitle = () => {
      switch (pharmacistPage) {
        case 'prescriptions':
          return 'Pharmacy Prescriptions Management';
        case 'inventory':
          return 'Medicine Inventory Control';
        case 'orders':
          return 'Customer Orders & Dispatches';
        case 'patients':
          return 'Patient Medication History';
        case 'reports':
          return 'Pharmacy Analytics & Revenue';
        case 'dashboard':
        default:
          return 'Pharmacy Hub Dashboard';
      }
    };

    return (
      <div className="flex h-screen overflow-hidden bg-slate-50">
        <PharmacistSidebar currentPage={pharmacistPage} onNavigate={handlePharmacistNavigate} isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <div className="flex-1 flex flex-col overflow-hidden">
          <Header title={getHeaderTitle()} onNavigateRole={() => handlePharmacistNavigate('dashboard')} onToggleSidebar={() => setSidebarOpen(true)} />
          <main className="flex-1 overflow-y-auto p-4 md:p-6">
            {renderPharmacistPage()}
          </main>
        </div>
      </div>
    );
  }

  // Safe Fallback if role is unrecognized
  return <Login onNavigate={(p) => setAuthPage(p as any)} />;
};

export default App;
