import React, { useState } from 'react';
import { useMockData } from '../../context/MockDataContext';
import type { Appointment, Patient, Doctor } from '../../types';
import { SOAPNotesModal } from '../../components/doctor/SOAPNotesModal';
import { 
  Calendar, 
  Clock, 
  Search, 
  Filter, 
  Plus, 
  XCircle, 
  CheckCircle2, 
  Stethoscope, 
  X, 
  User, 
  Phone, 
  Mail, 
  Activity, 
  Check 
} from 'lucide-react';

export const DoctorAppointments: React.FC = () => {
  const { 
    currentUser, 
    doctors, 
    patients, 
    appointments, 
    triageAssessments, 
    addSOAPNotes, 
    bookAppointment, 
    cancelAppointment, 
    updateDoctorStatus 
  } = useMockData();

  // Active Doctor Profile
  const currentDoc = doctors.find(d => d.userId === currentUser?.id) || doctors[0];
  const docId = currentDoc?.id || 'doc_demo';
  const docSpecialty = currentDoc?.specialty || 'Cardiology';

  const todayStr = '2026-07-20';

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [urgencyFilter, setUrgencyFilter] = useState<string>('All');
  const [dateTab, setDateTab] = useState<'all' | 'today' | 'upcoming' | 'past'>('all');

  // Modal States
  const [isSOAPOpen, setIsSOAPOpen] = useState(false);
  const [selectedApt, setSelectedApt] = useState<Appointment | null>(null);
  const [selectedPat, setSelectedPat] = useState<Patient | null>(null);

  // New Appointment Modal State
  const [isBookModalOpen, setIsBookModalOpen] = useState(false);
  const [newPatientId, setNewPatientId] = useState<string>(patients[0]?.id || '');
  const [newDate, setNewDate] = useState<string>('2026-07-20');
  const [newTime, setNewTime] = useState<string>('11:00 AM');
  const [newUrgency, setNewUrgency] = useState<'Critical' | 'High' | 'Medium' | 'Low'>('Medium');

  // Patient Info Modal State
  const [historyPat, setHistoryPat] = useState<Patient | null>(null);

  // Toast State
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  // Filter appointments for this doctor
  const docAppointments = appointments.filter(a => a.doctorId === docId || a.doctorName === currentDoc.name);

  // Filtered List based on Controls
  const filteredAppointments = docAppointments.filter(apt => {
    const matchesSearch = apt.patientName.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          apt.mobileNumber.includes(searchQuery) ||
                          apt.specialty.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === 'All' || apt.status === statusFilter;
    const matchesUrgency = urgencyFilter === 'All' || apt.triageUrgency === urgencyFilter;

    let matchesDate = true;
    if (dateTab === 'today') {
      matchesDate = apt.date === todayStr;
    } else if (dateTab === 'upcoming') {
      matchesDate = apt.date >= todayStr && apt.status === 'Confirmed';
    } else if (dateTab === 'past') {
      matchesDate = apt.status === 'Checked Out' || apt.date < todayStr;
    }

    return matchesSearch && matchesStatus && matchesUrgency && matchesDate;
  });

  // Metrics
  const totalCount = docAppointments.length;
  const todayCount = docAppointments.filter(a => a.date === todayStr).length;
  const pendingCount = docAppointments.filter(a => a.status === 'Confirmed').length;
  const completedCount = docAppointments.filter(a => a.status === 'Checked Out').length;
  const cancelledCount = docAppointments.filter(a => a.status === 'Cancelled').length;

  // Actions
  const handleOpenConsult = (apt: Appointment) => {
    const pat = patients.find(p => p.id === apt.patientId) || null;
    setSelectedApt(apt);
    setSelectedPat(pat);
    setIsSOAPOpen(true);
  };

  const handleSaveSOAP = (notes: string) => {
    if (selectedApt) {
      addSOAPNotes(selectedApt.id, notes);
      setIsSOAPOpen(false);
      showToast(`Consultation completed for ${selectedApt.patientName}`);
    }
  };

  const handleCancelApt = (id: string, name: string) => {
    if (window.confirm(`Are you sure you want to cancel the appointment for ${name}?`)) {
      cancelAppointment(id);
      showToast(`Appointment for ${name} has been cancelled.`);
    }
  };

  const handleStatusChange = (newStatus: Doctor['status']) => {
    updateDoctorStatus(docId, newStatus);
    showToast(`Your status has been updated to: ${newStatus}`);
  };

  const handleCreateAppointment = (e: React.FormEvent) => {
    e.preventDefault();
    const pat = patients.find(p => p.id === newPatientId);
    if (!pat) return;

    bookAppointment({
      patientId: pat.id,
      doctorId: docId,
      patientName: pat.name,
      doctorName: currentDoc.name,
      mobileNumber: pat.phone,
      specialty: docSpecialty,
      date: newDate,
      time: newTime,
      triageUrgency: newUrgency
    });

    setIsBookModalOpen(false);
    showToast(`Appointment successfully created for ${pat.name}!`);
  };

  const selectedTriage = selectedApt 
    ? triageAssessments.find(t => t.patientId === selectedApt.patientId) || null
    : null;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      
      {/* Toast */}
      {toastMsg && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 p-4 bg-slate-900 text-white rounded-2xl shadow-xl border border-slate-700 animate-in fade-in slide-in-from-bottom-5 duration-300">
          <Check className="h-5 w-5 text-brand-success shrink-0" />
          <span className="text-xs font-bold">{toastMsg}</span>
        </div>
      )}

      {/* Doctor Header & Availability Bar */}
      <div className="bg-white border border-slate-200/60 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 rounded-2xl bg-cyan-100 border border-cyan-200 text-brand-primary flex items-center justify-center font-extrabold text-lg shrink-0">
            {currentDoc.name.charAt(4) || 'D'}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-slate-900">{currentDoc.name}</h2>
              <span className="text-xs font-bold text-brand-primary bg-cyan-50 border border-cyan-100 px-2.5 py-0.5 rounded-md">
                {currentDoc.specialty}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Rating: <span className="font-bold text-amber-600">★ {currentDoc.rating}</span> | Patients Treated: <span className="font-bold text-slate-800">{currentDoc.patientsTreated}</span>
            </p>
          </div>
        </div>

        {/* Doctor Live Status Controls & Book Button */}
        <div className="flex flex-wrap items-center gap-3">
          
          {/* Status selector */}
          <div className="flex items-center gap-1.5 bg-slate-100 p-1.5 rounded-xl border border-slate-200/60">
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider px-2">Status:</span>
            {(['Available', 'In Surgery', 'On Break'] as const).map(st => {
              const isActive = currentDoc.status === st;
              return (
                <button
                  key={st}
                  onClick={() => handleStatusChange(st)}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                    isActive 
                      ? st === 'Available'
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : st === 'In Surgery'
                        ? 'bg-red-600 text-white shadow-xs'
                        : 'bg-amber-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {st}
                </button>
              );
            })}
          </div>

          <button
            onClick={() => setIsBookModalOpen(true)}
            className="px-4 py-2.5 bg-brand-primary hover:bg-cyan-800 text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 shadow-sm"
          >
            <Plus className="h-4 w-4" />
            New Appointment
          </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="bg-white border border-slate-200/60 rounded-2xl p-4 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Total Bookings</span>
            <span className="text-xl font-extrabold text-slate-900">{totalCount}</span>
          </div>
          <div className="p-2.5 bg-cyan-50 text-brand-primary rounded-xl border border-cyan-100">
            <Calendar className="h-4 w-4" />
          </div>
        </div>

        <div className="bg-white border border-slate-200/60 rounded-2xl p-4 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Today's Queue</span>
            <span className="text-xl font-extrabold text-brand-primary">{todayCount}</span>
          </div>
          <div className="p-2.5 bg-cyan-50 text-brand-primary rounded-xl border border-cyan-100">
            <Clock className="h-4 w-4" />
          </div>
        </div>

        <div className="bg-white border border-amber-100 rounded-2xl p-4 shadow-sm flex items-center justify-between bg-amber-50/20">
          <div>
            <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wider block">Pending</span>
            <span className="text-xl font-extrabold text-amber-600">{pendingCount}</span>
          </div>
          <div className="p-2.5 bg-amber-100 text-amber-700 rounded-xl border border-amber-200">
            <Activity className="h-4 w-4" />
          </div>
        </div>

        <div className="bg-white border border-emerald-100 rounded-2xl p-4 shadow-sm flex items-center justify-between bg-emerald-50/20">
          <div>
            <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider block">Completed</span>
            <span className="text-xl font-extrabold text-emerald-600">{completedCount}</span>
          </div>
          <div className="p-2.5 bg-emerald-100 text-emerald-700 rounded-xl border border-emerald-200">
            <CheckCircle2 className="h-4 w-4" />
          </div>
        </div>

        <div className="bg-white border border-red-100 rounded-2xl p-4 shadow-sm flex items-center justify-between bg-red-50/20">
          <div>
            <span className="text-[10px] font-bold text-red-700 uppercase tracking-wider block">Cancelled</span>
            <span className="text-xl font-extrabold text-brand-danger">{cancelledCount}</span>
          </div>
          <div className="p-2.5 bg-red-100 text-brand-danger rounded-xl border border-red-200">
            <XCircle className="h-4 w-4" />
          </div>
        </div>
      </div>

      {/* Tabs & Filters Toolbar */}
      <div className="bg-white border border-slate-200/60 rounded-2xl p-5 shadow-sm space-y-4">
        
        {/* Date Tabs */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
            {(['all', 'today', 'upcoming', 'past'] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setDateTab(tab)}
                className={`px-4 py-2 text-xs font-bold rounded-lg capitalize transition-all ${
                  dateTab === tab ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                {tab === 'today' ? "Today's Consults" : tab}
              </button>
            ))}
          </div>

          <span className="text-xs font-semibold text-slate-500">
            Showing <span className="font-bold text-slate-900">{filteredAppointments.length}</span> of {totalCount} appointments
          </span>
        </div>

        {/* Search & Select Filters */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          
          {/* Search Input */}
          <div className="relative flex-1 min-w-[240px]">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Search className="h-4 w-4" />
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by patient name, mobile, specialty..."
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:ring-1 focus:ring-brand-primary focus:outline-none placeholder:text-slate-400"
            />
          </div>

          {/* Filter Selects */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl">
              <Filter className="h-3.5 w-3.5 text-slate-400" />
              <span className="text-[11px] font-bold text-slate-500">Status:</span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-transparent text-xs font-bold text-slate-800 focus:outline-none cursor-pointer"
              >
                <option value="All">All Statuses</option>
                <option value="Confirmed">Confirmed</option>
                <option value="Checked Out">Checked Out</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>

            <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl">
              <span className="text-[11px] font-bold text-slate-500">Urgency:</span>
              <select
                value={urgencyFilter}
                onChange={(e) => setUrgencyFilter(e.target.value)}
                className="bg-transparent text-xs font-bold text-slate-800 focus:outline-none cursor-pointer"
              >
                <option value="All">All Urgencies</option>
                <option value="Critical">Critical</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>
          </div>

        </div>

      </div>

      {/* Appointments List / Table */}
      <div className="bg-white border border-slate-200/60 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-900 text-white text-[10px] font-bold uppercase tracking-wider">
                <th className="px-5 py-4">Patient</th>
                <th className="px-4 py-4">Contact</th>
                <th className="px-4 py-4">Date & Time</th>
                <th className="px-4 py-4">Specialty & Urgency</th>
                <th className="px-4 py-4">Consultation Status</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs font-medium">
              {filteredAppointments.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400 font-semibold">
                    No appointments found matching the selected filters.
                  </td>
                </tr>
              ) : (
                filteredAppointments.map((apt) => {
                  const pat = patients.find(p => p.id === apt.patientId);
                  const isCheckedOut = apt.status === 'Checked Out';
                  const isCancelled = apt.status === 'Cancelled';

                  return (
                    <tr key={apt.id} className="hover:bg-slate-50/70 transition-colors">
                      
                      {/* Patient Details */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className={`h-9 w-9 rounded-xl flex items-center justify-center font-extrabold text-xs shrink-0 ${
                            isCheckedOut ? 'bg-emerald-100 text-emerald-800' : isCancelled ? 'bg-red-100 text-red-700' : 'bg-cyan-100 text-brand-primary'
                          }`}>
                            {apt.patientName.charAt(0)}
                          </div>
                          <div>
                            <span className="font-extrabold text-slate-900 block hover:text-brand-primary cursor-pointer" onClick={() => pat && setHistoryPat(pat)}>
                              {apt.patientName}
                            </span>
                            {pat && (
                              <span className="text-[10px] text-slate-400 font-semibold">
                                {pat.age} yrs | {pat.gender}
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Contact Info */}
                      <td className="px-4 py-4">
                        <span className="text-slate-700 font-semibold block">{apt.mobileNumber}</span>
                        {pat && <span className="text-[10px] text-slate-400 truncate max-w-[150px] block">{pat.email}</span>}
                      </td>

                      {/* Schedule */}
                      <td className="px-4 py-4">
                        <div className="space-y-0.5">
                          <span className="font-bold text-slate-900 block">
                            {apt.date === todayStr ? <span className="text-brand-primary font-black">Today</span> : apt.date}
                          </span>
                          <span className="text-[11px] text-slate-500 font-semibold flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {apt.time}
                          </span>
                        </div>
                      </td>

                      {/* Specialty & Urgency */}
                      <td className="px-4 py-4">
                        <div className="space-y-1">
                          <span className="font-bold text-slate-800 block text-xs">{apt.specialty}</span>
                          <span className={`px-2 py-0.5 rounded text-[9px] font-black border inline-block ${
                            apt.triageUrgency === 'Critical'
                              ? 'bg-red-50 text-brand-danger border-red-100'
                              : apt.triageUrgency === 'High'
                              ? 'bg-orange-50 text-orange-600 border-orange-100'
                              : apt.triageUrgency === 'Medium'
                              ? 'bg-amber-50 text-amber-700 border-amber-100'
                              : 'bg-emerald-50 text-emerald-700 border-emerald-100'
                          }`}>
                            {apt.triageUrgency} Urgency
                          </span>
                        </div>
                      </td>

                      {/* Status */}
                      <td className="px-4 py-4">
                        <div className="space-y-1">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-black border inline-flex items-center gap-1 ${
                            isCheckedOut
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : isCancelled
                              ? 'bg-red-50 text-brand-danger border-red-200'
                              : 'bg-amber-50 text-amber-700 border-amber-200'
                          }`}>
                            {isCheckedOut && <CheckCircle2 className="h-3 w-3" />}
                            {isCancelled && <XCircle className="h-3 w-3" />}
                            {apt.status}
                          </span>

                          {isCheckedOut && apt.prescriptionStatus && (
                            <span className="text-[9px] text-slate-400 font-bold block">
                              Prescription: <span className="text-slate-700">{apt.prescriptionStatus}</span>
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="px-5 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {!isCancelled && (
                            <button
                              onClick={() => handleOpenConsult(apt)}
                              className={`px-3 py-1.5 rounded-xl font-bold text-xs transition-all flex items-center gap-1 shadow-xs ${
                                isCheckedOut
                                  ? 'border border-slate-200 text-slate-600 hover:bg-slate-100 bg-white'
                                  : 'bg-brand-primary hover:bg-cyan-800 text-white'
                              }`}
                            >
                              <Stethoscope className="h-3.5 w-3.5" />
                              {isCheckedOut ? 'View Notes' : 'SOAP Consult'}
                            </button>
                          )}

                          {!isCheckedOut && !isCancelled && (
                            <button
                              onClick={() => handleCancelApt(apt.id, apt.patientName)}
                              className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              title="Cancel Appointment"
                            >
                              <XCircle className="h-4.5 w-4.5" />
                            </button>
                          )}
                        </div>
                      </td>

                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Manual Book Appointment Modal */}
      {isBookModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-900 text-white">
              <div className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-cyan-400" />
                <h3 className="text-sm font-bold">Schedule Patient Appointment</h3>
              </div>
              <button onClick={() => setIsBookModalOpen(false)} className="p-1 text-slate-400 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateAppointment} className="p-6 space-y-4 text-xs">
              
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Select Patient</label>
                <select
                  value={newPatientId}
                  onChange={(e) => setNewPatientId(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 bg-slate-50 rounded-xl font-bold text-slate-800"
                  required
                >
                  {patients.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.phone} - Age: {p.age})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Date</label>
                  <input
                    type="date"
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 bg-slate-50 rounded-xl font-bold"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Time Slot</label>
                  <select
                    value={newTime}
                    onChange={(e) => setNewTime(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 bg-slate-50 rounded-xl font-bold"
                  >
                    <option value="09:00 AM">09:00 AM</option>
                    <option value="09:30 AM">09:30 AM</option>
                    <option value="10:00 AM">10:00 AM</option>
                    <option value="10:30 AM">10:30 AM</option>
                    <option value="11:00 AM">11:00 AM</option>
                    <option value="02:00 PM">02:00 PM</option>
                    <option value="03:30 PM">03:30 PM</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Urgency Classification</label>
                <select
                  value={newUrgency}
                  onChange={(e) => setNewUrgency(e.target.value as any)}
                  className="w-full px-3 py-2 border border-slate-200 bg-slate-50 rounded-xl font-bold"
                >
                  <option value="Low">Low Urgency</option>
                  <option value="Medium">Medium Urgency</option>
                  <option value="High">High Priority</option>
                  <option value="Critical">Critical Priority</option>
                </select>
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsBookModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 hover:bg-slate-50 rounded-xl font-bold text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-brand-primary hover:bg-cyan-800 text-white rounded-xl font-bold flex items-center gap-1.5 shadow-sm"
                >
                  <Plus className="h-4 w-4" />
                  Book Appointment
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* Patient History Modal */}
      {historyPat && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full shadow-2xl overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-900 text-white">
              <div className="flex items-center gap-2">
                <User className="h-5 w-5 text-cyan-400" />
                <h3 className="text-sm font-bold">Patient Profile Directory</h3>
              </div>
              <button onClick={() => setHistoryPat(null)} className="p-1 text-slate-400 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              <div className="space-y-1">
                <h4 className="text-base font-extrabold text-slate-900">{historyPat.name}</h4>
                <p className="text-slate-500 font-semibold">{historyPat.age} yrs | {historyPat.gender}</p>
              </div>

              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-2">
                <div className="flex items-center gap-2 text-slate-700 font-bold">
                  <Phone className="h-3.5 w-3.5 text-slate-400" />
                  {historyPat.phone}
                </div>
                <div className="flex items-center gap-2 text-slate-700 font-bold">
                  <Mail className="h-3.5 w-3.5 text-slate-400" />
                  {historyPat.email}
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Medical History</span>
                <p className="bg-cyan-50/50 border border-cyan-100 p-3 rounded-xl font-bold text-slate-800">
                  {historyPat.medicalHistory || 'No prior medical conditions logged.'}
                </p>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  onClick={() => setHistoryPat(null)}
                  className="px-4 py-2 bg-slate-900 text-white font-bold rounded-xl"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SOAP Notes Modal */}
      <SOAPNotesModal
        isOpen={isSOAPOpen}
        onClose={() => setIsSOAPOpen(false)}
        appointment={selectedApt}
        patient={selectedPat}
        triage={selectedTriage}
        onSave={handleSaveSOAP}
      />

    </div>
  );
};
