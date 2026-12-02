import React, { useState, useEffect } from 'react';
import { useMockData } from '../../context/MockDataContext';
import { api } from '../../services/api';
import type { Appointment, Patient } from '../../types';
import { SOAPNotesModal } from '../../components/doctor/SOAPNotesModal';
import { 
  Users, 
  Search, 
  Filter, 
  UserCheck, 
  Clock, 
  CheckCircle2, 
  Stethoscope, 
  ShieldAlert,
  Phone,
  Mail,
  User,
  X
} from 'lucide-react';

export const DoctorPatientQueue: React.FC = () => {
  const { currentUser, doctors, patients, appointments, triageAssessments, addSOAPNotes } = useMockData();

  // Active doctor
  const currentDoc = doctors.find(d => d.userId === currentUser?.id) || doctors[0];
  const docId = currentDoc?.id || 'doc_demo';

  const todayStr = '2026-07-20';
  const docAppointments = appointments.filter(a => a.doctorId === docId || a.doctorName === currentDoc.name);

  // States
  const [searchQuery, setSearchQuery] = useState('');
  const [urgencyFilter, setUrgencyFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<string>('All');

  // Fetch Python backend queue on mount
  useEffect(() => {
    api.doctor.getQueue().then(() => {}).catch(() => {});
  }, []);


  // Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedApt, setSelectedApt] = useState<Appointment | null>(null);
  const [selectedPat, setSelectedPat] = useState<Patient | null>(null);
  
  // History Modal State
  const [historyPat, setHistoryPat] = useState<Patient | null>(null);
  const [showToast, setShowToast] = useState(false);

  // Filtered Queue
  const filteredQueue = docAppointments.filter(apt => {
    const matchesSearch = apt.patientName.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          apt.mobileNumber.includes(searchQuery) ||
                          apt.specialty.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesUrgency = urgencyFilter === 'All' || apt.triageUrgency === urgencyFilter;
    const matchesStatus = statusFilter === 'All' || apt.status === statusFilter;
    return matchesSearch && matchesUrgency && matchesStatus;
  });

  const handleOpenConsult = (apt: Appointment) => {
    const pat = patients.find(p => p.id === apt.patientId) || null;
    setSelectedApt(apt);
    setSelectedPat(pat);
    setIsModalOpen(true);
  };

  const handleSaveSOAP = (notes: string) => {
    if (selectedApt) {
      addSOAPNotes(selectedApt.id, notes);
      setIsModalOpen(false);
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    }
  };

  const selectedTriage = selectedApt 
    ? triageAssessments.find(t => t.patientId === selectedApt.patientId) || null
    : null;

  const totalPatients = docAppointments.length;
  const waitingCount = docAppointments.filter(a => a.status === 'Confirmed').length;
  const checkedOutCount = docAppointments.filter(a => a.status === 'Checked Out').length;
  const criticalCount = docAppointments.filter(a => a.triageUrgency === 'Critical' || a.triageUrgency === 'High').length;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      
      {/* Toast */}
      {showToast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 p-4 bg-slate-900 text-white rounded-2xl shadow-xl animate-in fade-in slide-in-from-bottom-5 duration-300">
          <UserCheck className="h-5 w-5 text-brand-success shrink-0" />
          <span className="text-xs font-bold">Consultation completed & SOAP notes logged!</span>
        </div>
      )}

      {/* Header Info */}
      <div className="bg-white border border-slate-200/60 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-cyan-50 text-brand-primary rounded-xl border border-cyan-100">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">Clinical Patient Queue Management</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Active outpatient waiting roster and live consultation queue for <span className="font-bold text-brand-primary">{currentDoc.name}</span> ({currentDoc.specialty}).
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-bold text-slate-500 bg-slate-100 border border-slate-200 px-3 py-1.5 rounded-xl">
            Shift Hours: <span className="text-slate-900 font-extrabold">{currentDoc.availability}</span>
          </span>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
        <div className="bg-white border border-slate-200/60 rounded-2xl p-5 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Total Rostered</span>
            <span className="text-2xl font-extrabold text-slate-900">{totalPatients}</span>
          </div>
          <div className="p-3 bg-cyan-50 text-brand-primary rounded-xl border border-cyan-100">
            <Users className="h-5 w-5" />
          </div>
        </div>

        <div className="bg-white border border-amber-100 rounded-2xl p-5 shadow-sm flex items-center justify-between bg-amber-50/20">
          <div>
            <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wider block">Waiting in Queue</span>
            <span className="text-2xl font-extrabold text-amber-600">{waitingCount}</span>
          </div>
          <div className="p-3 bg-amber-100 text-amber-700 rounded-xl border border-amber-200">
            <Clock className="h-5 w-5" />
          </div>
        </div>

        <div className="bg-white border border-red-100 rounded-2xl p-5 shadow-sm flex items-center justify-between bg-red-50/20">
          <div>
            <span className="text-[10px] font-bold text-red-700 uppercase tracking-wider block">High Urgency Alerts</span>
            <span className="text-2xl font-extrabold text-brand-danger">{criticalCount}</span>
          </div>
          <div className="p-3 bg-red-100 text-brand-danger rounded-xl border border-red-200">
            <ShieldAlert className="h-5 w-5 animate-pulse" />
          </div>
        </div>

        <div className="bg-white border border-emerald-100 rounded-2xl p-5 shadow-sm flex items-center justify-between bg-emerald-50/20">
          <div>
            <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider block">Checked Out Today</span>
            <span className="text-2xl font-extrabold text-emerald-600">{checkedOutCount}</span>
          </div>
          <div className="p-3 bg-emerald-100 text-emerald-700 rounded-xl border border-emerald-200">
            <CheckCircle2 className="h-5 w-5" />
          </div>
        </div>
      </div>

      {/* Queue Filter Panel */}
      <div className="bg-white border border-slate-200/60 rounded-2xl p-6 shadow-sm space-y-4">
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            Active Patient Consultations Queue 
            <span className="bg-cyan-50 text-brand-primary border border-cyan-100 text-xs px-2.5 py-0.5 rounded-md font-extrabold">
              {filteredQueue.length} Patients
            </span>
          </h3>

          <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
            {/* Search */}
            <div className="relative flex-1 sm:w-64">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Search className="h-4 w-4" />
              </span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search patient name, phone..."
                className="w-full pl-10 pr-3 py-2 border border-slate-200 bg-slate-50 rounded-xl text-xs font-semibold focus:ring-1 focus:ring-brand-primary focus:outline-none"
              />
            </div>

            {/* Urgency select */}
            <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl">
              <Filter className="h-3.5 w-3.5 text-slate-400" />
              <select
                value={urgencyFilter}
                onChange={(e) => setUrgencyFilter(e.target.value)}
                className="bg-transparent text-xs font-bold text-slate-700 focus:outline-none cursor-pointer"
              >
                <option value="All">All Urgencies</option>
                <option value="Critical">Critical</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>

            {/* Status select */}
            <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-transparent text-xs font-bold text-slate-700 focus:outline-none cursor-pointer"
              >
                <option value="All">All Statuses</option>
                <option value="Confirmed">Waiting / Confirmed</option>
                <option value="Checked Out">Checked Out</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>
          </div>
        </div>

        {/* Queue Table */}
        <div className="overflow-x-auto border border-slate-100 rounded-xl">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-900 text-white text-[10px] font-bold uppercase tracking-wider">
                <th className="px-5 py-3.5">Patient Info</th>
                <th className="px-4 py-3.5">Specialty</th>
                <th className="px-4 py-3.5">Triage Urgency</th>
                <th className="px-4 py-3.5">Scheduled Slot</th>
                <th className="px-4 py-3.5">Queue Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs font-medium">
              {filteredQueue.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400 font-semibold">
                    No patients currently found in the queue for this criteria.
                  </td>
                </tr>
              ) : (
                filteredQueue.map((apt) => {
                  const pat = patients.find(p => p.id === apt.patientId);
                  const isCheckedOut = apt.status === 'Checked Out';
                  return (
                    <tr key={apt.id} className="hover:bg-slate-50/70 transition-colors">
                      
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className={`h-9 w-9 rounded-xl flex items-center justify-center font-extrabold text-xs shrink-0 ${
                            isCheckedOut ? 'bg-emerald-100 text-emerald-800' : 'bg-cyan-100 text-brand-primary'
                          }`}>
                            {apt.patientName.charAt(0)}
                          </div>
                          <div>
                            <span 
                              className="font-extrabold text-slate-900 block hover:text-brand-primary cursor-pointer"
                              onClick={() => pat && setHistoryPat(pat)}
                            >
                              {apt.patientName}
                            </span>
                            <span className="text-[10px] text-slate-400 font-semibold">{apt.mobileNumber}</span>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3.5 font-bold text-slate-700">{apt.specialty}</td>

                      <td className="px-4 py-3.5">
                        <span className={`px-2.5 py-1 rounded-md text-[10px] font-black border ${
                          apt.triageUrgency === 'Critical'
                            ? 'bg-red-50 text-brand-danger border-red-100 animate-pulse'
                            : apt.triageUrgency === 'High'
                            ? 'bg-orange-50 text-orange-600 border-orange-100'
                            : apt.triageUrgency === 'Medium'
                            ? 'bg-amber-50 text-amber-700 border-amber-100'
                            : 'bg-emerald-50 text-emerald-700 border-emerald-100'
                        }`}>
                          {apt.triageUrgency} Urgency
                        </span>
                      </td>

                      <td className="px-4 py-3.5 font-semibold text-slate-700">
                        {apt.date === todayStr ? <span className="font-bold text-brand-primary">Today</span> : apt.date} at {apt.time}
                      </td>

                      <td className="px-4 py-3.5">
                        <span className={`px-2.5 py-1 rounded-full text-[9px] font-black border ${
                          isCheckedOut 
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                            : 'bg-amber-50 text-amber-700 border-amber-200'
                        }`}>
                          {apt.status}
                        </span>
                      </td>

                      <td className="px-5 py-3.5 text-right">
                        <button
                          onClick={() => handleOpenConsult(apt)}
                          className={`px-3.5 py-1.5 rounded-xl font-bold text-xs transition-all flex items-center gap-1 ml-auto shadow-xs ${
                            isCheckedOut
                              ? 'border border-slate-200 text-slate-600 bg-white hover:bg-slate-50'
                              : 'bg-brand-primary hover:bg-cyan-800 text-white'
                          }`}
                        >
                          <Stethoscope className="h-3.5 w-3.5" />
                          {isCheckedOut ? 'View SOAP Notes' : 'Open SOAP Notes'}
                        </button>
                      </td>

                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

      </div>

      {/* Patient Profile Modal */}
      {historyPat && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full shadow-2xl overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-900 text-white">
              <div className="flex items-center gap-2">
                <User className="h-5 w-5 text-cyan-400" />
                <h3 className="text-sm font-bold">Patient Details</h3>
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
                <button onClick={() => setHistoryPat(null)} className="px-4 py-2 bg-slate-900 text-white font-bold rounded-xl">
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SOAP Notes Dialog */}
      <SOAPNotesModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        appointment={selectedApt}
        patient={selectedPat}
        triage={selectedTriage}
        onSave={handleSaveSOAP}
      />

    </div>
  );
};
