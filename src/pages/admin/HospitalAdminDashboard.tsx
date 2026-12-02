import React, { useState } from 'react';
import { useMockData } from '../../context/MockDataContext';
import { 
  Building2, Bed, UsersRound, Users, Calendar, 
  Activity, Plus, CheckCircle2, Search, ShieldAlert,
  Edit3, Phone, Mail, MapPin, Stethoscope, Pill, Eye, X, ChevronRight, Zap
} from 'lucide-react';
import type { Hospital, Patient } from '../../types';

interface HospitalAdminDashboardProps {
  initialHospitalId?: string;
  activeTabProp?: string;
  onNavigateBack?: () => void;
}

export const HospitalAdminDashboard: React.FC<HospitalAdminDashboardProps> = ({ 
  initialHospitalId,
  activeTabProp = 'overview',
  onNavigateBack 
}) => {
  const { 
    currentUser,
    hospitals, 
    doctors, 
    patients, 
    appointments, 
    triageAssessments, 
    medicines,
    updateHospitalEmergencyStatus,
    addHospitalPatient,
    updateHospital,
    updateDoctorStatus
  } = useMockData();

  // Selected hospital state (defaults to user's assigned hospital or initial prop)
  const [selectedHospitalId, setSelectedHospitalId] = useState<string>(
    currentUser?.hospitalId || initialHospitalId || hospitals[0]?.id || 'hosp_1'
  );


  // Active sub-tab
  const [activeTab, setActiveTab] = useState<'overview' | 'doctors' | 'patients' | 'appointments' | 'pharmacy' | 'settings'>(
    (activeTabProp as any) || 'overview'
  );

  // Sync activeTab if prop changes from parent sidebar
  React.useEffect(() => {
    if (activeTabProp) {
      setActiveTab(activeTabProp as any);
    }
  }, [activeTabProp]);

  // Search & Filter states
  const [patientSearch, setPatientSearch] = useState('');
  const [patientStatusFilter, setPatientStatusFilter] = useState<'All' | 'Inpatient' | 'Outpatient' | 'Emergency' | 'Discharged'>('All');
  const [doctorSearch, setDoctorSearch] = useState('');

  // Modals state
  const [showAdmitModal, setShowAdmitModal] = useState(false);
  const [showPatientRecordModal, setShowPatientRecordModal] = useState<Patient | null>(null);
  const [showEditFacilityModal, setShowEditFacilityModal] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Form states for new patient admission
  const [newPatName, setNewPatName] = useState('');
  const [newPatAge, setNewPatAge] = useState<number>(30);
  const [newPatGender, setNewPatGender] = useState('Male');
  const [newPatPhone, setNewPatPhone] = useState('');
  const [newPatEmail, setNewPatEmail] = useState('');
  const [newPatHistory, setNewPatHistory] = useState('');
  const [newPatStatus, setNewPatStatus] = useState<'Inpatient' | 'Outpatient' | 'Emergency'>('Inpatient');
  const [newPatRoom, setNewPatRoom] = useState('Bed-105');

  // Form states for facility settings edit
  const [facilityName, setFacilityName] = useState('');
  const [facilityCity, setFacilityCity] = useState('');
  const [facilityAddress, setFacilityAddress] = useState('');
  const [facilityPhone, setFacilityPhone] = useState('');
  const [facilityEmail, setFacilityEmail] = useState('');
  const [facilityAdminName, setFacilityAdminName] = useState('');
  const [facilityTotalBeds, setFacilityTotalBeds] = useState(200);

  // Selected hospital object
  const currentHospital = hospitals.find(h => h.id === selectedHospitalId) || hospitals[0] || {
    id: 'hosp_1',
    name: 'City Hospital Mumbai',
    city: 'Mumbai',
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
    hospitalAdminEmail: 'rajesh.m@cityhospitals.in'
  };

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Hospital specific dataset filtering
  const hospitalDoctors = doctors.filter(d => d.hospitalId === currentHospital.id || (!d.hospitalId && doctors.indexOf(d) % hospitals.length === hospitals.indexOf(currentHospital)));
  const hospitalPatients = patients.filter(p => p.hospitalId === currentHospital.id || (!p.hospitalId && patients.indexOf(p) % hospitals.length === hospitals.indexOf(currentHospital)));
  const hospitalAppointments = appointments.filter(a => a.hospitalId === currentHospital.id || (!a.hospitalId && appointments.indexOf(a) % hospitals.length === hospitals.indexOf(currentHospital)));
  const hospitalTriage = triageAssessments.filter(t => t.hospitalId === currentHospital.id || (!t.hospitalId && triageAssessments.indexOf(t) % hospitals.length === hospitals.indexOf(currentHospital)));
  const hospitalMedicines = medicines.filter(m => m.hospitalId === currentHospital.id || !m.hospitalId);

  // Stats calculation
  const totalBeds = currentHospital.totalBeds || 200;
  const occupiedBeds = currentHospital.occupiedBeds || hospitalPatients.filter(p => p.admissionStatus === 'Inpatient' || p.admissionStatus === 'Emergency').length || 140;
  const bedOccupancyRate = Math.round((occupiedBeds / totalBeds) * 100);

  const icuTotal = currentHospital.icuBedsTotal || 30;
  const icuOccupied = currentHospital.icuBedsOccupied || 22;
  const icuOccupancyRate = Math.round((icuOccupied / icuTotal) * 100);

  const emergencyTotal = currentHospital.emergencyBedsTotal || 20;
  const emergencyOccupied = currentHospital.emergencyBedsOccupied || 14;

  const handleEmergencyStatusChange = (status: Hospital['emergencyStatus']) => {
    updateHospitalEmergencyStatus(currentHospital.id, status);
    triggerToast(`Emergency status updated to: ${status}`);
  };

  const handleAdmitSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPatName || !newPatPhone) return;

    addHospitalPatient(currentHospital.id, {
      name: newPatName,
      age: Number(newPatAge),
      gender: newPatGender,
      phone: newPatPhone,
      email: newPatEmail || `${newPatName.toLowerCase().replace(' ', '.')}@gmail.com`,
      medicalHistory: newPatHistory,
      admissionStatus: newPatStatus,
      roomBed: newPatStatus === 'Inpatient' || newPatStatus === 'Emergency' ? newPatRoom : undefined
    });

    triggerToast(`Patient ${newPatName} successfully recorded/admitted.`);
    setNewPatName('');
    setNewPatPhone('');
    setNewPatEmail('');
    setNewPatHistory('');
    setShowAdmitModal(false);
  };

  const openFacilityEditModal = () => {
    setFacilityName(currentHospital.name);
    setFacilityCity(currentHospital.city);
    setFacilityAddress(currentHospital.address || '');
    setFacilityPhone(currentHospital.phone || '');
    setFacilityEmail(currentHospital.email || '');
    setFacilityAdminName(currentHospital.hospitalAdminName || '');
    setFacilityTotalBeds(currentHospital.totalBeds || 200);
    setShowEditFacilityModal(true);
  };

  const handleFacilityEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateHospital(currentHospital.id, {
      name: facilityName,
      city: facilityCity,
      address: facilityAddress,
      phone: facilityPhone,
      email: facilityEmail,
      hospitalAdminName: facilityAdminName,
      totalBeds: Number(facilityTotalBeds),
      doctorsCount: currentHospital.doctorsCount,
      patientsCount: currentHospital.patientsCount,
      status: currentHospital.status,
      occupiedBeds: currentHospital.occupiedBeds,
      icuBedsTotal: currentHospital.icuBedsTotal,
      icuBedsOccupied: currentHospital.icuBedsOccupied,
      emergencyBedsTotal: currentHospital.emergencyBedsTotal,
      emergencyBedsOccupied: currentHospital.emergencyBedsOccupied,
      ventilatorsCount: currentHospital.ventilatorsCount,
      ventilatorsInUse: currentHospital.ventilatorsInUse,
      oxygenCapacityPercent: currentHospital.oxygenCapacityPercent,
      emergencyStatus: currentHospital.emergencyStatus,
      departments: currentHospital.departments
    });
    triggerToast('Hospital facility records updated.');
    setShowEditFacilityModal(false);
  };

  // Filtered lists
  const filteredPatients = hospitalPatients.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(patientSearch.toLowerCase()) || 
                          p.phone.includes(patientSearch) || 
                          p.email.toLowerCase().includes(patientSearch.toLowerCase());
    const matchesStatus = patientStatusFilter === 'All' || p.admissionStatus === patientStatusFilter;
    return matchesSearch && matchesStatus;
  });

  const filteredDoctors = hospitalDoctors.filter(d => 
    d.name.toLowerCase().includes(doctorSearch.toLowerCase()) || 
    d.specialty.toLowerCase().includes(doctorSearch.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      
      {/* Toast Notification Banner */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 bg-slate-900 text-white px-4 py-3 rounded-2xl shadow-xl border border-slate-700 flex items-center gap-2 animate-in fade-in slide-in-from-top-4 duration-200">
          <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
          <span className="text-xs font-semibold">{toastMessage}</span>
        </div>
      )}

      {/* Header & Hospital Selector */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 md:p-8 shadow-xl relative overflow-hidden">
        {/* Background Decorative Blur */}
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-cyan-600/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="px-2.5 py-1 bg-cyan-500/20 border border-cyan-500/30 text-cyan-300 font-bold text-[10px] uppercase tracking-wider rounded-full flex items-center gap-1">
                  <Building2 className="h-3 w-3" />
                  Hospital Administrator Portal
                </span>
                {onNavigateBack && (
                  <button 
                    onClick={onNavigateBack}
                    className="text-xs text-slate-400 hover:text-white underline ml-2 transition-colors"
                  >
                    ← Back to All Hospitals
                  </button>
                )}
              </div>
              <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-white flex items-center gap-3">
                {currentHospital.name}
              </h1>
              <p className="text-xs text-slate-400 mt-1 flex items-center gap-3 flex-wrap">
                <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5 text-cyan-400" /> {currentHospital.address || `${currentHospital.city} Healthcare Complex`}</span>
                <span className="flex items-center gap-1"><Phone className="h-3.5 w-3.5 text-cyan-400" /> {currentHospital.phone || '+91 22 6789 0000'}</span>
                <span className="flex items-center gap-1"><Mail className="h-3.5 w-3.5 text-cyan-400" /> {currentHospital.email || 'admin@hospital.org'}</span>
              </p>
            </div>

            {/* Hospital Switcher Dropdown (Master Admin Only) */}
            {(currentUser?.role === 'admin' || (currentUser as any)?.role === 'super_admin') ? (
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 bg-slate-800/80 p-3 rounded-2xl border border-slate-700/80 backdrop-blur-md">
                <div className="text-xs text-slate-300 font-medium">Switch Facility (Master Admin):</div>
                <select
                  value={selectedHospitalId}
                  onChange={(e) => setSelectedHospitalId(e.target.value)}
                  className="bg-slate-900 border border-slate-700 text-white font-bold text-xs rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500 cursor-pointer"
                >
                  {hospitals.map(h => (
                    <option key={h.id} value={h.id}>
                      🏥 {h.name} ({h.city})
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div className="flex items-center gap-2 bg-slate-800/90 border border-slate-700 px-3.5 py-2 rounded-2xl text-xs font-bold text-cyan-300">
                <Building2 className="h-4 w-4 text-cyan-400 shrink-0" />
                <span>Assigned Facility: {currentHospital.name}</span>
              </div>
            )}


          </div>

          {/* Quick Operational Bar & Emergency Intake Status Toggle */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <div className="flex items-center gap-4 flex-wrap">
              <div className="bg-slate-800/60 border border-slate-700 px-4 py-2 rounded-xl flex items-center gap-2">
                <ShieldAlert className="h-4 w-4 text-cyan-400" />
                <span className="text-xs text-slate-300">Admin: <strong className="text-white">{currentHospital.hospitalAdminName || 'Facility Director'}</strong></span>
              </div>
              <div className="bg-slate-800/60 border border-slate-700 px-4 py-2 rounded-xl flex items-center gap-2">
                <Bed className="h-4 w-4 text-cyan-400" />
                <span className="text-xs text-slate-300">Beds Occupancy: <strong className="text-white">{occupiedBeds} / {totalBeds} ({bedOccupancyRate}%)</strong></span>
              </div>
            </div>

            {/* Emergency Intake Status Controller */}
            <div className="flex items-center gap-2 bg-slate-800/90 p-1.5 rounded-2xl border border-slate-700">
              <span className="text-[11px] font-bold text-slate-400 px-2 uppercase tracking-wider">Intake:</span>
              <button
                onClick={() => handleEmergencyStatusChange('Accepting Patients')}
                className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-all ${
                  currentHospital.emergencyStatus === 'Accepting Patients'
                    ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                🟢 Accepting
              </button>
              <button
                onClick={() => handleEmergencyStatusChange('Limited Intake')}
                className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-all ${
                  currentHospital.emergencyStatus === 'Limited Intake'
                    ? 'bg-amber-500 text-white shadow-lg shadow-amber-500/20'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                🟡 Limited
              </button>
              <button
                onClick={() => handleEmergencyStatusChange('Diversion / Full')}
                className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-all ${
                  currentHospital.emergencyStatus === 'Diversion / Full'
                    ? 'bg-red-500 text-white shadow-lg shadow-red-500/20'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                🔴 Diversion
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Hospital Navigation Tabs */}
      <div className="flex bg-white border border-slate-200/80 p-1.5 rounded-2xl shadow-sm overflow-x-auto gap-1">
        {[
          { id: 'overview', label: 'Command Overview', icon: Activity },
          { id: 'patients', label: `Patients Register (${hospitalPatients.length})`, icon: Users },
          { id: 'doctors', label: `Medical Staff (${hospitalDoctors.length})`, icon: UsersRound },
          { id: 'appointments', label: `Appointments & Triage (${hospitalAppointments.length})`, icon: Calendar },
          { id: 'pharmacy', label: 'Hospital Pharmacy', icon: Pill },
          { id: 'settings', label: 'Facility Profile', icon: Edit3 }
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold rounded-xl transition-all whitespace-nowrap ${
                isActive
                  ? 'bg-cyan-700 text-white shadow-md shadow-cyan-700/10'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Icon className={`h-4 w-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: COMMAND OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          
          {/* Operational KPI Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            
            {/* KPI 1: General Beds */}
            <div className="bg-white border border-slate-200/60 rounded-2xl p-5 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">General Inpatient Beds</span>
                <div className="p-2 bg-blue-50 text-blue-600 rounded-xl">
                  <Bed className="h-5 w-5" />
                </div>
              </div>
              <div>
                <div className="text-2xl font-black text-slate-900">{occupiedBeds} <span className="text-sm font-semibold text-slate-400">/ {totalBeds}</span></div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden mt-2">
                  <div className={`h-full rounded-full transition-all ${bedOccupancyRate > 80 ? 'bg-amber-500' : 'bg-cyan-600'}`} style={{ width: `${bedOccupancyRate}%` }} />
                </div>
              </div>
              <p className="text-[11px] text-slate-500 font-medium">{totalBeds - occupiedBeds} Beds available for immediate admission</p>
            </div>

            {/* KPI 2: ICU Capacity */}
            <div className="bg-white border border-slate-200/60 rounded-2xl p-5 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">ICU Critical Beds</span>
                <div className="p-2 bg-red-50 text-red-600 rounded-xl">
                  <ShieldAlert className="h-5 w-5" />
                </div>
              </div>
              <div>
                <div className="text-2xl font-black text-slate-900">{icuOccupied} <span className="text-sm font-semibold text-slate-400">/ {icuTotal}</span></div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden mt-2">
                  <div className={`h-full rounded-full transition-all ${icuOccupancyRate > 75 ? 'bg-red-500' : 'bg-emerald-500'}`} style={{ width: `${icuOccupancyRate}%` }} />
                </div>
              </div>
              <p className="text-[11px] text-slate-500 font-medium">{icuTotal - icuOccupied} ICU beds open ({icuOccupancyRate}% load)</p>
            </div>

            {/* KPI 3: Emergency & Trauma Intake */}
            <div className="bg-white border border-slate-200/60 rounded-2xl p-5 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Emergency Bay Beds</span>
                <div className="p-2 bg-amber-50 text-amber-600 rounded-xl">
                  <Zap className="h-5 w-5" />
                </div>
              </div>
              <div>
                <div className="text-2xl font-black text-slate-900">{emergencyOccupied} <span className="text-sm font-semibold text-slate-400">/ {emergencyTotal}</span></div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden mt-2">
                  <div className="h-full bg-amber-500 rounded-full" style={{ width: `${(emergencyOccupied / emergencyTotal) * 100}%` }} />
                </div>
              </div>
              <p className="text-[11px] text-slate-500 font-medium">{emergencyTotal - emergencyOccupied} ER Trauma Bays available</p>
            </div>

            {/* KPI 4: Life Support & Oxygen */}
            <div className="bg-white border border-slate-200/60 rounded-2xl p-5 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Ventilators & O₂</span>
                <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
                  <Activity className="h-5 w-5" />
                </div>
              </div>
              <div>
                <div className="text-2xl font-black text-slate-900">{currentHospital.ventilatorsInUse || 11} <span className="text-sm font-semibold text-slate-400">/ {currentHospital.ventilatorsCount || 15} Vents</span></div>
                <div className="flex items-center justify-between text-[11px] text-slate-500 font-semibold mt-2">
                  <span>Oxygen Reserves</span>
                  <span className="text-emerald-700 font-bold">{currentHospital.oxygenCapacityPercent || 92}%</span>
                </div>
              </div>
              <p className="text-[11px] text-slate-500 font-medium">Main manifold pressure nominal</p>
            </div>

          </div>

          {/* Department Load Breakdowns & Live Influx Stream */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Department Bed Allocation */}
            <div className="lg:col-span-2 bg-white border border-slate-200/60 rounded-2xl p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <h3 className="text-base font-bold text-slate-900">Hospital Department Capacity</h3>
                  <p className="text-xs text-slate-500">Live bed distribution across specialized wards</p>
                </div>
                <button 
                  onClick={() => setActiveTab('patients')}
                  className="text-xs font-bold text-cyan-700 hover:text-cyan-800 flex items-center gap-1"
                >
                  Manage Admissions <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                {(currentHospital.departments || [
                  { name: 'Cardiology', head: 'Dr. Ramesh Iyer', bedsTotal: 50, bedsOccupied: 42, status: 'High Load' },
                  { name: 'ICU & Critical Care', head: 'Dr. Sunita Rao', bedsTotal: 30, bedsOccupied: 24, status: 'High Load' },
                  { name: 'General Medicine', head: 'Dr. Amit Patel', bedsTotal: 80, bedsOccupied: 61, status: 'Normal Load' },
                  { name: 'Emergency & Trauma', head: 'Dr. Vikram Singh', bedsTotal: 20, bedsOccupied: 16, status: 'High Load' },
                  { name: 'Pediatrics', head: 'Dr. Priya Nair', bedsTotal: 40, bedsOccupied: 25, status: 'Normal Load' },
                  { name: 'Orthopedics', head: 'Dr. Sanjay Gupta', bedsTotal: 30, bedsOccupied: 20, status: 'Normal Load' }
                ]).map((dept, i) => {
                  const ratio = Math.round((dept.bedsOccupied / dept.bedsTotal) * 100);
                  const isHigh = ratio > 75;

                  return (
                    <div key={i} className="p-4 bg-slate-50/70 border border-slate-100 rounded-2xl space-y-3 hover:border-slate-200 transition-all">
                      <div className="flex items-center justify-between">
                        <div className="font-bold text-xs text-slate-900">{dept.name}</div>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold border ${
                          isHigh ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        }`}>
                          {dept.status}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 flex items-center justify-between font-medium">
                        <span>Head: <strong className="text-slate-700">{dept.head}</strong></span>
                        <span>{dept.bedsOccupied} / {dept.bedsTotal} beds</span>
                      </div>
                      <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full transition-all ${isHigh ? 'bg-amber-500' : 'bg-cyan-600'}`} 
                          style={{ width: `${ratio}%` }} 
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Live Triage & Influx Stream */}
            <div className="bg-white border border-slate-200/60 rounded-2xl p-6 shadow-sm space-y-4 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <Activity className="h-4.5 w-4.5 text-cyan-700" />
                    Incoming Triage Stream
                  </h3>
                  <span className="text-[10px] font-bold px-2 py-0.5 bg-red-50 text-red-700 rounded-full border border-red-100">Live</span>
                </div>

                <div className="divide-y divide-slate-100 space-y-3 pt-3">
                  {hospitalTriage.slice(0, 4).map((trg) => (
                    <div key={trg.id} className="pt-3 first:pt-0 space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-slate-800">Patient #{trg.patientId.replace('pat_', '')} ({trg.gender}, {trg.age}y)</span>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          trg.urgencyScore === 'Critical' ? 'bg-red-50 text-red-700 border border-red-200' :
                          trg.urgencyScore === 'High' ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                          'bg-blue-50 text-blue-700 border border-blue-200'
                        }`}>
                          {trg.urgencyScore}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-600 line-clamp-1">"{trg.symptoms}"</p>
                      <div className="flex items-center justify-between text-[10px] text-slate-400">
                        <span>Route: <strong>{trg.departmentRouting}</strong></span>
                        <span>Action: {trg.recommendedAction}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <button
                onClick={() => setActiveTab('appointments')}
                className="w-full py-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-all text-center mt-4"
              >
                View Full Triage Log ({hospitalTriage.length})
              </button>
            </div>

          </div>

        </div>
      )}

      {/* TAB 2: PATIENTS REGISTER */}
      {activeTab === 'patients' && (
        <div className="space-y-6">
          
          {/* Action & Filter Bar */}
          <div className="bg-white border border-slate-200/60 rounded-2xl p-4 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
            
            {/* Search Box */}
            <div className="relative w-full md:w-80">
              <Search className="h-4 w-4 absolute left-3.5 top-3 text-slate-400" />
              <input
                type="text"
                placeholder="Search patient name, phone, email..."
                value={patientSearch}
                onChange={(e) => setPatientSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-cyan-600"
              />
            </div>

            {/* Filter Buttons */}
            <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto">
              <span className="text-xs font-bold text-slate-400 shrink-0">Filter:</span>
              {(['All', 'Inpatient', 'Emergency', 'Outpatient', 'Discharged'] as const).map((st) => (
                <button
                  key={st}
                  onClick={() => setPatientStatusFilter(st)}
                  className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-all whitespace-nowrap ${
                    patientStatusFilter === st
                      ? 'bg-cyan-700 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>

            {/* Action button */}
            <button
              onClick={() => setShowAdmitModal(true)}
              className="px-4 py-2.5 bg-cyan-700 hover:bg-cyan-800 text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center gap-2 shrink-0 w-full md:w-auto justify-center"
            >
              <Plus className="h-4 w-4" />
              Admit / Record Patient
            </button>
          </div>

          {/* Patients Table */}
          <div className="bg-white border border-slate-200/60 rounded-2xl shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200/80 text-slate-500 font-bold uppercase tracking-wider">
                    <th className="py-3.5 px-4">Patient Name</th>
                    <th className="py-3.5 px-4">Age / Gender</th>
                    <th className="py-3.5 px-4">Contact Phone</th>
                    <th className="py-3.5 px-4">Admission Status</th>
                    <th className="py-3.5 px-4">Assigned Room / Bed</th>
                    <th className="py-3.5 px-4">Medical History / Notes</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredPatients.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-slate-400 font-semibold">
                        No patient records found matching criteria.
                      </td>
                    </tr>
                  ) : (
                    filteredPatients.map((pat) => (
                      <tr key={pat.id} className="hover:bg-slate-50/60 transition-colors">
                        <td className="py-4 px-4 font-bold text-slate-900 flex items-center gap-2">
                          <div className="h-8 w-8 bg-cyan-50 text-cyan-700 rounded-full flex items-center justify-center font-black text-xs shrink-0">
                            {pat.name.charAt(0)}
                          </div>
                          <div>
                            <div>{pat.name}</div>
                            <div className="text-[10px] text-slate-400 font-normal">{pat.email}</div>
                          </div>
                        </td>
                        <td className="py-4 px-4 font-medium text-slate-700">{pat.age} yrs / {pat.gender}</td>
                        <td className="py-4 px-4 font-medium text-slate-700">{pat.phone}</td>
                        <td className="py-4 px-4">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                            pat.admissionStatus === 'Emergency' ? 'bg-red-50 text-red-700 border-red-200' :
                            pat.admissionStatus === 'Inpatient' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                            pat.admissionStatus === 'Outpatient' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                            'bg-slate-100 text-slate-600 border-slate-200'
                          }`}>
                            {pat.admissionStatus || 'Inpatient'}
                          </span>
                        </td>
                        <td className="py-4 px-4 font-bold text-slate-800">
                          {pat.roomBed || (pat.admissionStatus === 'Inpatient' ? 'Bed-104' : 'N/A OPD')}
                        </td>
                        <td className="py-4 px-4 text-slate-600 max-w-xs truncate">
                          {pat.medicalHistory || 'None recorded'}
                        </td>
                        <td className="py-4 px-4 text-right">
                          <button
                            onClick={() => setShowPatientRecordModal(pat)}
                            className="p-1.5 hover:bg-slate-100 text-slate-600 rounded-lg transition-colors inline-flex items-center gap-1 font-bold text-[11px]"
                            title="View Full Record"
                          >
                            <Eye className="h-4 w-4 text-cyan-700" />
                            Record
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

      {/* TAB 3: MEDICAL STAFF (DOCTORS) */}
      {activeTab === 'doctors' && (
        <div className="space-y-6">
          
          {/* Doctor Header Control */}
          <div className="bg-white border border-slate-200/60 rounded-2xl p-4 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="relative w-full sm:w-80">
              <Search className="h-4 w-4 absolute left-3.5 top-3 text-slate-400" />
              <input
                type="text"
                placeholder="Search physician by name, specialty..."
                value={doctorSearch}
                onChange={(e) => setDoctorSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-cyan-600"
              />
            </div>
            <div className="text-xs text-slate-500 font-semibold">
              Rostered Medical Officers: <strong className="text-slate-900">{hospitalDoctors.length} Physicians</strong>
            </div>
          </div>

          {/* Doctors Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredDoctors.map((doc) => (
              <div key={doc.id} className="bg-white border border-slate-200/60 rounded-2xl p-5 shadow-sm space-y-4 hover:border-cyan-200 transition-all">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 bg-cyan-100 text-cyan-800 rounded-2xl flex items-center justify-center font-extrabold text-base">
                      {doc.name.replace('Dr. ', '').charAt(0)}
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-slate-900">{doc.name}</h4>
                      <p className="text-xs text-cyan-700 font-semibold flex items-center gap-1">
                        <Stethoscope className="h-3.5 w-3.5" />
                        {doc.specialty}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="divide-y divide-slate-100 text-xs border border-slate-100 rounded-xl p-3 bg-slate-50/50 space-y-2">
                  <div className="flex justify-between py-1">
                    <span className="text-slate-400 font-medium">Shift Availability</span>
                    <span className="font-bold text-slate-700">{doc.availability}</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-slate-400 font-medium">Patients Treated</span>
                    <span className="font-bold text-slate-800">{doc.patientsTreated} Patients</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-slate-400 font-medium">Clinical Rating</span>
                    <span className="font-bold text-amber-600">⭐ {doc.rating} / 5.0</span>
                  </div>
                  <div className="flex justify-between py-1 items-center">
                    <span className="text-slate-400 font-medium">Current Status</span>
                    <select
                      value={doc.status}
                      onChange={(e) => {
                        updateDoctorStatus(doc.id, e.target.value as any);
                        triggerToast(`${doc.name} status set to ${e.target.value}`);
                      }}
                      className="bg-white border border-slate-200 text-[11px] font-bold rounded-lg px-2 py-1 text-slate-700 focus:outline-none"
                    >
                      <option value="Available">Available</option>
                      <option value="In Surgery">In Surgery</option>
                      <option value="On Break">On Break</option>
                    </select>
                  </div>
                </div>

                <div className="text-[11px] text-slate-500 flex items-center justify-between">
                  <span>{doc.email}</span>
                  <span>{doc.phone}</span>
                </div>
              </div>
            ))}
          </div>

        </div>
      )}

      {/* TAB 4: APPOINTMENTS & TRIAGE QUEUE */}
      {activeTab === 'appointments' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Consultations Scheduled */}
            <div className="bg-white border border-slate-200/60 rounded-2xl p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <h3 className="font-bold text-slate-900 text-base">Facility Consultation Schedule</h3>
                <span className="text-xs font-semibold text-slate-500">{hospitalAppointments.length} Consultations</span>
              </div>

              <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1 divide-y divide-slate-100">
                {hospitalAppointments.map((apt) => (
                  <div key={apt.id} className="pt-3 first:pt-0 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-slate-900">{apt.patientName}</span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        apt.status === 'Confirmed' ? 'bg-emerald-50 text-emerald-700' :
                        apt.status === 'Checked Out' ? 'bg-blue-50 text-blue-700' : 'bg-red-50 text-red-700'
                      }`}>
                        {apt.status}
                      </span>
                    </div>
                    <div className="text-xs text-slate-600 flex justify-between">
                      <span>Doctor: <strong>{apt.doctorName}</strong> ({apt.specialty})</span>
                      <span className="font-bold text-slate-700">{apt.date} @ {apt.time}</span>
                    </div>
                    {apt.notes && (
                      <p className="text-[11px] bg-slate-50 p-2 rounded-xl text-slate-600 italic">
                        "{apt.notes}"
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Emergency Triage Stream */}
            <div className="bg-white border border-slate-200/60 rounded-2xl p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <h3 className="font-bold text-slate-900 text-base">AI Triage & Emergency Routing</h3>
                <span className="text-xs font-semibold text-slate-500">{hospitalTriage.length} Intake Reports</span>
              </div>

              <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1 divide-y divide-slate-100">
                {hospitalTriage.map((trg) => (
                  <div key={trg.id} className="pt-3 first:pt-0 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-900">Intake Assessment #{trg.id.replace('trg_', '')}</span>
                      <span className={`px-2.5 py-0.5 rounded text-[10px] font-extrabold border ${
                        trg.urgencyScore === 'Critical' ? 'bg-red-50 text-red-700 border-red-200' :
                        trg.urgencyScore === 'High' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                        'bg-blue-50 text-blue-700 border-blue-200'
                      }`}>
                        Urgency: {trg.urgencyScore}
                      </span>
                    </div>
                    <p className="text-xs text-slate-700 font-medium">Symptoms: "{trg.symptoms}"</p>
                    <div className="p-3 bg-slate-50 rounded-xl text-xs space-y-1 text-slate-600">
                      <div><strong>Reasoning:</strong> {trg.reasoning}</div>
                      <div><strong>Recommendation:</strong> {trg.recommendedAction}</div>
                      <div><strong>Department Route:</strong> <span className="text-cyan-700 font-bold">{trg.departmentRouting}</span></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      )}

      {/* TAB 5: PHARMACY & INVENTORY */}
      {activeTab === 'pharmacy' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200/60 rounded-2xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h3 className="font-bold text-slate-900 text-base">Hospital Formulary & Pharmacy Inventory</h3>
                <p className="text-xs text-slate-500">Medicine stock allocated to {currentHospital.name} dispensary</p>
              </div>
              <span className="text-xs font-bold text-slate-600 bg-slate-100 px-3 py-1 rounded-xl">
                {hospitalMedicines.length} Stock Lines
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-400 font-bold uppercase tracking-wider border-b border-slate-200/80">
                    <th className="py-3 px-4">Medicine Item</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Stock Level</th>
                    <th className="py-3 px-4">Expiry Date</th>
                    <th className="py-3 px-4">Supplier</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {hospitalMedicines.slice(0, 15).map((med) => (
                    <tr key={med.id} className="hover:bg-slate-50/60">
                      <td className="py-3.5 px-4 font-bold text-slate-800">{med.name}</td>
                      <td className="py-3.5 px-4 text-slate-600 font-medium">{med.category}</td>
                      <td className="py-3.5 px-4">
                        <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold ${
                          med.stockQuantity < 20 ? 'bg-red-50 text-red-700 font-bold' : 'bg-emerald-50 text-emerald-700'
                        }`}>
                          {med.stockQuantity} units {med.stockQuantity < 20 && '(LOW STOCK)'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-600">{med.expiryDate}</td>
                      <td className="py-3.5 px-4 text-slate-600">{med.supplier}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: FACILITY PROFILE & SETTINGS */}
      {activeTab === 'settings' && (
        <div className="bg-white border border-slate-200/60 rounded-2xl p-6 shadow-sm space-y-6 max-w-3xl">
          <div className="border-b border-slate-100 pb-4 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900 text-base">Hospital Facility Records</h3>
              <p className="text-xs text-slate-500">Configure core location details, contact info, and capacity</p>
            </div>
            <button
              onClick={openFacilityEditModal}
              className="px-4 py-2 bg-cyan-700 hover:bg-cyan-800 text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center gap-1.5"
            >
              <Edit3 className="h-4 w-4" />
              Edit Facility Metadata
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs text-slate-700">
            <div className="p-4 bg-slate-50 rounded-2xl space-y-2 border border-slate-100">
              <span className="text-slate-400 font-semibold block">Facility Name</span>
              <span className="font-bold text-sm text-slate-900 block">{currentHospital.name}</span>
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl space-y-2 border border-slate-100">
              <span className="text-slate-400 font-semibold block">City & Jurisdiction</span>
              <span className="font-bold text-sm text-slate-900 block">{currentHospital.city}</span>
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl space-y-2 border border-slate-100">
              <span className="text-slate-400 font-semibold block">Physical Address</span>
              <span className="font-bold text-sm text-slate-900 block">{currentHospital.address || `${currentHospital.city} Main Complex`}</span>
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl space-y-2 border border-slate-100">
              <span className="text-slate-400 font-semibold block">Emergency Phone Desk</span>
              <span className="font-bold text-sm text-slate-900 block">{currentHospital.phone || '+91 22 6789 0000'}</span>
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl space-y-2 border border-slate-100">
              <span className="text-slate-400 font-semibold block">Hospital Administrator</span>
              <span className="font-bold text-sm text-slate-900 block">{currentHospital.hospitalAdminName || 'Facility Director'}</span>
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl space-y-2 border border-slate-100">
              <span className="text-slate-400 font-semibold block">Configured Total Beds</span>
              <span className="font-bold text-sm text-slate-900 block">{totalBeds} Beds</span>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 1: ADMIT NEW PATIENT TO HOSPITAL */}
      {showAdmitModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
              <div>
                <h3 className="font-bold text-sm text-white">Admit / Record New Patient</h3>
                <p className="text-[11px] text-slate-400">Admitting to {currentHospital.name}</p>
              </div>
              <button onClick={() => setShowAdmitModal(false)} className="p-1 hover:bg-slate-800 rounded-lg text-slate-400">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleAdmitSubmit} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Patient Full Name</label>
                <input
                  type="text"
                  value={newPatName}
                  onChange={(e) => setNewPatName(e.target.value)}
                  placeholder="e.g. Ramesh Kumar"
                  className="w-full p-2.5 border border-slate-200 rounded-xl"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Age</label>
                  <input
                    type="number"
                    value={newPatAge}
                    onChange={(e) => setNewPatAge(Number(e.target.value))}
                    className="w-full p-2.5 border border-slate-200 rounded-xl"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Gender</label>
                  <select
                    value={newPatGender}
                    onChange={(e) => setNewPatGender(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 rounded-xl bg-white"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Mobile Phone</label>
                  <input
                    type="text"
                    value={newPatPhone}
                    onChange={(e) => setNewPatPhone(e.target.value)}
                    placeholder="+91 98765 00000"
                    className="w-full p-2.5 border border-slate-200 rounded-xl"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Email (Optional)</label>
                  <input
                    type="email"
                    value={newPatEmail}
                    onChange={(e) => setNewPatEmail(e.target.value)}
                    placeholder="patient@gmail.com"
                    className="w-full p-2.5 border border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Admission Status</label>
                  <select
                    value={newPatStatus}
                    onChange={(e) => setNewPatStatus(e.target.value as any)}
                    className="w-full p-2.5 border border-slate-200 rounded-xl bg-white"
                  >
                    <option value="Inpatient">Inpatient Ward</option>
                    <option value="Emergency">Emergency Trauma Bay</option>
                    <option value="Outpatient">Outpatient (OPD)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Room / Bed No.</label>
                  <input
                    type="text"
                    value={newPatRoom}
                    onChange={(e) => setNewPatRoom(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Initial Clinical Notes & Medical History</label>
                <textarea
                  rows={3}
                  value={newPatHistory}
                  onChange={(e) => setNewPatHistory(e.target.value)}
                  placeholder="Known allergies, symptoms, prior diagnosis..."
                  className="w-full p-2.5 border border-slate-200 rounded-xl"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAdmitModal(false)}
                  className="px-4 py-2 border border-slate-200 rounded-xl font-bold hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-cyan-700 hover:bg-cyan-800 text-white font-bold rounded-xl shadow-xs"
                >
                  Confirm Admission
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: VIEW COMPLETE PATIENT RECORD CARD */}
      {showPatientRecordModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
              <h3 className="font-bold text-sm">Hospital Patient File</h3>
              <button onClick={() => setShowPatientRecordModal(null)} className="p-1 hover:bg-slate-800 rounded-lg text-slate-400">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs text-slate-700">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-cyan-50 text-cyan-700 rounded-2xl font-black text-lg">
                  {showPatientRecordModal.name.charAt(0)}
                </div>
                <div>
                  <h4 className="font-bold text-base text-slate-900">{showPatientRecordModal.name}</h4>
                  <p className="text-slate-400 font-semibold">ID: {showPatientRecordModal.id}</p>
                </div>
              </div>

              <div className="divide-y divide-slate-100 border border-slate-100 rounded-2xl p-4 bg-slate-50/50 space-y-2">
                <div className="flex justify-between py-1.5">
                  <span className="text-slate-400 font-medium">Age & Gender</span>
                  <span className="font-bold text-slate-800">{showPatientRecordModal.age} yrs, {showPatientRecordModal.gender}</span>
                </div>
                <div className="flex justify-between py-1.5">
                  <span className="text-slate-400 font-medium">Contact Phone</span>
                  <span className="font-bold text-slate-800">{showPatientRecordModal.phone}</span>
                </div>
                <div className="flex justify-between py-1.5">
                  <span className="text-slate-400 font-medium">Facility</span>
                  <span className="font-bold text-cyan-700">{currentHospital.name}</span>
                </div>
                <div className="flex justify-between py-1.5">
                  <span className="text-slate-400 font-medium">Admission Status</span>
                  <span className="font-bold text-slate-800">{showPatientRecordModal.admissionStatus || 'Inpatient'}</span>
                </div>
                <div className="flex justify-between py-1.5">
                  <span className="text-slate-400 font-medium">Assigned Location</span>
                  <span className="font-bold text-slate-900">{showPatientRecordModal.roomBed || 'Bed-104'}</span>
                </div>
              </div>

              <div className="space-y-1 bg-blue-50/60 p-3 rounded-2xl border border-blue-100">
                <span className="text-[11px] font-bold text-blue-900 block">Medical History & Diagnosis Notes</span>
                <p className="text-xs text-blue-950 font-medium">
                  {showPatientRecordModal.medicalHistory || 'No prior medical conditions documented.'}
                </p>
              </div>
            </div>

            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setShowPatientRecordModal(null)}
                className="px-4 py-2 bg-slate-900 text-white font-bold rounded-xl"
              >
                Close Record
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: EDIT FACILITY METADATA */}
      {showEditFacilityModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
              <h3 className="font-bold text-sm">Update Facility Metadata</h3>
              <button onClick={() => setShowEditFacilityModal(false)} className="p-1 hover:bg-slate-800 rounded-lg text-slate-400">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleFacilityEditSubmit} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Hospital Name</label>
                <input
                  type="text"
                  value={facilityName}
                  onChange={(e) => setFacilityName(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 rounded-xl"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">City</label>
                <input
                  type="text"
                  value={facilityCity}
                  onChange={(e) => setFacilityCity(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 rounded-xl"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Address</label>
                <input
                  type="text"
                  value={facilityAddress}
                  onChange={(e) => setFacilityAddress(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 rounded-xl"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Phone</label>
                  <input
                    type="text"
                    value={facilityPhone}
                    onChange={(e) => setFacilityPhone(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Total Beds</label>
                  <input
                    type="number"
                    value={facilityTotalBeds}
                    onChange={(e) => setFacilityTotalBeds(Number(e.target.value))}
                    className="w-full p-2.5 border border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Hospital Admin Name</label>
                <input
                  type="text"
                  value={facilityAdminName}
                  onChange={(e) => setFacilityAdminName(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 rounded-xl"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowEditFacilityModal(false)}
                  className="px-4 py-2 border border-slate-200 rounded-xl font-bold hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-cyan-700 text-white font-bold rounded-xl"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
