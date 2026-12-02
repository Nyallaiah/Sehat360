import React, { useState } from 'react';
import { useMockData } from '../../context/MockDataContext';
import type { TriageAssessment, Appointment, Patient } from '../../types';
import { SOAPNotesModal } from '../../components/doctor/SOAPNotesModal';
import { 
  HeartPulse, 
  Search, 
  Filter, 
  ShieldAlert, 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  Calendar, 
  FileText, 
  Stethoscope, 
  X, 
  Plus, 
  Activity, 
  Eye, 
  Check 
} from 'lucide-react';

export const DoctorTriageReports: React.FC = () => {
  const { 
    currentUser, 
    doctors, 
    patients, 
    triageAssessments, 
    appointments, 
    addSOAPNotes, 
    bookAppointment 
  } = useMockData();

  // Active Doctor info
  const currentDoc = doctors.find(d => d.userId === currentUser?.id);
  const docId = currentDoc?.id || 'doc_demo';
  const docSpecialty = currentDoc?.specialty || 'Cardiology';

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [urgencyFilter, setUrgencyFilter] = useState<string>('All');
  const [deptFilter, setDeptFilter] = useState<string>('All');
  const [specialtyOnly, setSpecialtyOnly] = useState<boolean>(false);

  // Selected Detail Modal State
  const [selectedTriageDetail, setSelectedTriageDetail] = useState<TriageAssessment | null>(null);

  // SOAP Modal State
  const [isSOAPOpen, setIsSOAPOpen] = useState(false);
  const [soapApt, setSoapApt] = useState<Appointment | null>(null);
  const [soapPat, setSoapPat] = useState<Patient | null>(null);
  const [soapTriage, setSoapTriage] = useState<TriageAssessment | null>(null);

  // Quick Schedule Modal State
  const [isScheduleOpen, setIsScheduleOpen] = useState(false);
  const [scheduleTriage, setScheduleTriage] = useState<TriageAssessment | null>(null);
  const [scheduleDate, setScheduleDate] = useState('2026-07-20');
  const [scheduleTime, setScheduleTime] = useState('10:30 AM');

  // Toast Notification
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Helper to resolve patient
  const getPatientForTriage = (triage: TriageAssessment): Patient | null => {
    return patients.find(p => p.id === triage.patientId) || null;
  };

  // Helper to resolve linked appointment
  const getAppointmentForTriage = (triage: TriageAssessment): Appointment | null => {
    return appointments.find(a => a.patientId === triage.patientId) || null;
  };

  // Filtered Assessments List
  const filteredTriageList = triageAssessments.filter(triage => {
    const pat = getPatientForTriage(triage);
    const patName = pat?.name || 'Unknown Patient';
    const matchesSearch = patName.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          triage.symptoms.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          triage.reasoning.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesUrgency = urgencyFilter === 'All' || triage.urgencyScore === urgencyFilter;
    const matchesDept = deptFilter === 'All' || triage.departmentRouting === deptFilter;
    const matchesSpecialty = !specialtyOnly || triage.departmentRouting === docSpecialty;

    return matchesSearch && matchesUrgency && matchesDept && matchesSpecialty;
  });

  // Metrics
  const totalReports = triageAssessments.length;
  const criticalCount = triageAssessments.filter(t => t.urgencyScore === 'Critical').length;
  const highCount = triageAssessments.filter(t => t.urgencyScore === 'High').length;
  const mediumLowCount = triageAssessments.filter(t => t.urgencyScore === 'Medium' || t.urgencyScore === 'Low').length;

  // Actions
  const handleOpenSOAPForTriage = (triage: TriageAssessment) => {
    const pat = getPatientForTriage(triage);
    let apt = getAppointmentForTriage(triage);

    // If no appointment exists, construct a temporary consultation object for SOAP modal
    if (!apt) {
      apt = {
        id: `apt_temp_${Date.now()}`,
        patientId: triage.patientId,
        doctorId: docId,
        patientName: pat?.name || 'Walk-in Patient',
        doctorName: currentDoc?.name || 'Dr. Ramesh Iyer',
        mobileNumber: pat?.phone || '+91 99999 99999',
        specialty: triage.departmentRouting,
        date: '2026-07-20',
        time: '10:00 AM',
        status: 'Confirmed',
        triageUrgency: triage.urgencyScore
      };
    }

    setSoapApt(apt);
    setSoapPat(pat);
    setSoapTriage(triage);
    setIsSOAPOpen(true);
  };

  const handleSaveSOAP = (notes: string) => {
    if (soapApt) {
      addSOAPNotes(soapApt.id, notes);
      setIsSOAPOpen(false);
      showToast(`Consultation notes saved & checked out for ${soapApt.patientName}`);
    }
  };

  const handleOpenQuickSchedule = (triage: TriageAssessment) => {
    setScheduleTriage(triage);
    setIsScheduleOpen(true);
  };

  const handleConfirmQuickSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!scheduleTriage) return;
    const pat = getPatientForTriage(scheduleTriage);
    if (!pat) return;

    bookAppointment({
      patientId: pat.id,
      doctorId: docId,
      patientName: pat.name,
      doctorName: currentDoc?.name || 'Dr. Ramesh Iyer',
      mobileNumber: pat.phone,
      specialty: scheduleTriage.departmentRouting,
      date: scheduleDate,
      time: scheduleTime,
      triageUrgency: scheduleTriage.urgencyScore
    });

    setIsScheduleOpen(false);
    showToast(`Appointment booked for ${pat.name} on ${scheduleDate} at ${scheduleTime}`);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 p-4 bg-slate-900 text-white rounded-2xl shadow-xl border border-slate-700 animate-in fade-in slide-in-from-bottom-5 duration-300">
          <Check className="h-5 w-5 text-brand-success shrink-0" />
          <span className="text-xs font-bold">{toastMessage}</span>
        </div>
      )}

      {/* Header Panel */}
      <div className="bg-white border border-slate-200/60 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-red-50 text-brand-danger rounded-xl border border-red-100">
              <HeartPulse className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">AI Triage Reports & Risk Analysis</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                AI-assessed patient symptoms, urgency classifications, and clinical routing for <span className="font-bold text-brand-primary">{docSpecialty}</span> department.
              </p>
            </div>
          </div>
        </div>

        {/* Toggle My Specialty vs All */}
        <div className="flex items-center gap-2 bg-slate-100 p-1.5 rounded-xl self-start md:self-auto border border-slate-200/50">
          <button
            onClick={() => setSpecialtyOnly(false)}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
              !specialtyOnly ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All Hospital Logs
          </button>
          <button
            onClick={() => setSpecialtyOnly(true)}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
              specialtyOnly ? 'bg-brand-primary text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            My Specialty ({docSpecialty})
          </button>
        </div>
      </div>

      {/* Metrics Summary Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
        <div className="bg-white border border-slate-200/60 rounded-2xl p-5 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Total Assessments</span>
            <span className="text-2xl font-extrabold text-slate-900">{totalReports}</span>
          </div>
          <div className="p-3 bg-cyan-50 text-brand-primary rounded-xl border border-cyan-100">
            <FileText className="h-5 w-5" />
          </div>
        </div>

        <div className="bg-white border border-red-100 rounded-2xl p-5 shadow-sm flex items-center justify-between bg-red-50/20">
          <div>
            <span className="text-[10px] font-bold text-red-600 uppercase tracking-wider block">Critical Risk</span>
            <span className="text-2xl font-extrabold text-brand-danger">{criticalCount}</span>
          </div>
          <div className="p-3 bg-red-100/80 text-brand-danger rounded-xl border border-red-200">
            <ShieldAlert className="h-5 w-5 animate-pulse" />
          </div>
        </div>

        <div className="bg-white border border-orange-100 rounded-2xl p-5 shadow-sm flex items-center justify-between bg-orange-50/20">
          <div>
            <span className="text-[10px] font-bold text-orange-600 uppercase tracking-wider block">High Priority</span>
            <span className="text-2xl font-extrabold text-orange-600">{highCount}</span>
          </div>
          <div className="p-3 bg-orange-100/80 text-orange-600 rounded-xl border border-orange-200">
            <AlertTriangle className="h-5 w-5" />
          </div>
        </div>

        <div className="bg-white border border-slate-200/60 rounded-2xl p-5 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Moderate / Low</span>
            <span className="text-2xl font-extrabold text-emerald-600">{mediumLowCount}</span>
          </div>
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl border border-emerald-100">
            <CheckCircle2 className="h-5 w-5" />
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white border border-slate-200/60 rounded-2xl p-5 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          
          {/* Search Box */}
          <div className="relative flex-1 min-w-[260px]">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Search className="h-4 w-4" />
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by patient name, symptom, or reasoning..."
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:ring-1 focus:ring-brand-primary focus:outline-none placeholder:text-slate-400"
            />
          </div>

          {/* Filters */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Urgency Filter */}
            <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl">
              <Filter className="h-3.5 w-3.5 text-slate-400" />
              <span className="text-[11px] font-bold text-slate-500">Urgency:</span>
              <select
                value={urgencyFilter}
                onChange={(e) => setUrgencyFilter(e.target.value)}
                className="bg-transparent text-xs font-bold text-slate-800 focus:outline-none cursor-pointer"
              >
                <option value="All">All Levels</option>
                <option value="Critical">Critical</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>

            {/* Department Filter */}
            <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl">
              <Stethoscope className="h-3.5 w-3.5 text-slate-400" />
              <span className="text-[11px] font-bold text-slate-500">Department:</span>
              <select
                value={deptFilter}
                onChange={(e) => setDeptFilter(e.target.value)}
                className="bg-transparent text-xs font-bold text-slate-800 focus:outline-none cursor-pointer"
              >
                <option value="All">All Departments</option>
                <option value="Cardiology">Cardiology</option>
                <option value="Pulmonology">Pulmonology</option>
                <option value="General Medicine">General Medicine</option>
                <option value="Pediatrics">Pediatrics</option>
                <option value="Orthopedics">Orthopedics</option>
                <option value="Neurology">Neurology</option>
                <option value="Dermatology">Dermatology</option>
                <option value="Gynecology">Gynecology</option>
              </select>
            </div>
          </div>

        </div>
      </div>

      {/* Reports Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredTriageList.length === 0 ? (
          <div className="col-span-2 bg-white border border-slate-200/60 rounded-2xl p-12 text-center text-slate-400 space-y-3">
            <HeartPulse className="h-10 w-10 text-slate-300 mx-auto" />
            <p className="text-sm font-bold text-slate-600">No triage reports match your filter criteria.</p>
            <p className="text-xs text-slate-400">Try clearing the search query or changing urgency / department selection.</p>
          </div>
        ) : (
          filteredTriageList.map((triage) => {
            const pat = getPatientForTriage(triage);
            const apt = getAppointmentForTriage(triage);
            const isCritical = triage.urgencyScore === 'Critical';
            const isHigh = triage.urgencyScore === 'High';
            const isMedium = triage.urgencyScore === 'Medium';

            return (
              <div 
                key={triage.id}
                className={`bg-white border rounded-2xl p-6 shadow-xs flex flex-col justify-between space-y-4 transition-all hover:shadow-md ${
                  isCritical 
                    ? 'border-red-200 bg-gradient-to-b from-red-50/30 to-white' 
                    : isHigh 
                    ? 'border-orange-200 bg-gradient-to-b from-orange-50/20 to-white' 
                    : 'border-slate-200/70 hover:border-cyan-200'
                }`}
              >
                {/* Header info */}
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className={`h-10 w-10 rounded-xl flex items-center justify-center font-extrabold text-sm ${
                        isCritical ? 'bg-red-100 text-brand-danger' : isHigh ? 'bg-orange-100 text-orange-700' : 'bg-cyan-100 text-cyan-800'
                      }`}>
                        {pat ? pat.name.charAt(0) : 'P'}
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                          {pat?.name || 'Patient'}
                          <span className="text-xs font-semibold text-slate-400">({pat?.age}y, {pat?.gender})</span>
                        </h3>
                        <p className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                          <Clock className="h-3 w-3" />
                          Logged: {new Date(triage.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>

                    {/* Urgency Badge */}
                    <span className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold border uppercase tracking-wider flex items-center gap-1 ${
                      isCritical
                        ? 'bg-red-100 text-brand-danger border-red-200 animate-pulse'
                        : isHigh
                        ? 'bg-orange-100 text-orange-700 border-orange-200'
                        : isMedium
                        ? 'bg-amber-100 text-amber-800 border-amber-200'
                        : 'bg-emerald-100 text-emerald-800 border-emerald-200'
                    }`}>
                      {isCritical && <ShieldAlert className="h-3 w-3 shrink-0" />}
                      {triage.urgencyScore}
                    </span>
                  </div>

                  {/* Symptoms & Dept */}
                  <div className="bg-slate-50 border border-slate-150 p-3 rounded-xl space-y-1.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Reported Symptoms</span>
                      <span className="text-[10px] font-bold text-brand-primary bg-cyan-50 border border-cyan-100 px-2 py-0.5 rounded">
                        Dept: {triage.departmentRouting}
                      </span>
                    </div>
                    <p className="font-bold text-slate-800 italic">"{triage.symptoms}"</p>
                  </div>

                  {/* AI Reasoning */}
                  <div className="space-y-1 text-xs">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">AI Clinical Rationale</span>
                    <p className="text-slate-600 leading-relaxed text-[11px] font-medium line-clamp-2">
                      {triage.reasoning}
                    </p>
                  </div>

                  {/* Recommended Action */}
                  <div className="bg-slate-900 text-white p-3 rounded-xl text-xs space-y-1">
                    <span className="text-[9px] font-extrabold text-cyan-400 uppercase tracking-wider block">Recommended Action</span>
                    <p className="font-bold text-[11px] leading-snug">{triage.recommendedAction}</p>
                  </div>
                </div>

                {/* Footer Buttons & Status */}
                <div className="pt-2 border-t border-slate-150 flex items-center justify-between gap-3">
                  <div>
                    {apt ? (
                      <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 border border-emerald-100 px-2.5 py-1 rounded-lg flex items-center gap-1">
                        <CheckCircle2 className="h-3 w-3" />
                        Appointment Booked
                      </span>
                    ) : (
                      <button
                        onClick={() => handleOpenQuickSchedule(triage)}
                        className="text-[10px] font-bold text-brand-primary bg-cyan-50 border border-cyan-100 hover:bg-cyan-100 px-2.5 py-1 rounded-lg transition-colors flex items-center gap-1"
                      >
                        <Plus className="h-3 w-3" />
                        Book Appointment
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setSelectedTriageDetail(triage)}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors flex items-center gap-1"
                      title="View Full AI Analysis"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Details
                    </button>

                    <button
                      onClick={() => handleOpenSOAPForTriage(triage)}
                      className="px-3.5 py-1.5 bg-brand-primary hover:bg-cyan-800 text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-1 shadow-xs"
                    >
                      <Stethoscope className="h-3.5 w-3.5" />
                      Consult Notes
                    </button>
                  </div>
                </div>

              </div>
            );
          })
        )}
      </div>

      {/* AI Clinical Detail Modal */}
      {selectedTriageDetail && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-900 text-white shrink-0">
              <div className="flex items-center gap-2">
                <Activity className="h-5 w-5 text-cyan-400" />
                <h3 className="text-sm font-bold">AI Clinical Analysis & Diagnostic Rationale</h3>
              </div>
              <button 
                onClick={() => setSelectedTriageDetail(null)} 
                className="p-1 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-6 text-xs">
              
              {/* Patient Banner */}
              {(() => {
                const pat = getPatientForTriage(selectedTriageDetail);
                return (
                  <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-extrabold text-slate-900">{pat?.name || 'Patient'}</h4>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Age: {pat?.age} | Gender: {pat?.gender} | Phone: {pat?.phone} | Email: {pat?.email}
                      </p>
                    </div>
                    <span className={`px-3 py-1 rounded-lg text-xs font-black border ${
                      selectedTriageDetail.urgencyScore === 'Critical' ? 'bg-red-100 text-brand-danger border-red-200' : 'bg-emerald-100 text-emerald-800 border-emerald-200'
                    }`}>
                      {selectedTriageDetail.urgencyScore}
                    </span>
                  </div>
                );
              })()}

              {/* Symptom Log */}
              <div className="space-y-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Patient Reported Symptoms</span>
                <div className="bg-cyan-50/50 border border-cyan-100 p-4 rounded-xl text-slate-800 font-semibold text-xs leading-relaxed">
                  "{selectedTriageDetail.symptoms}"
                </div>
              </div>

              {/* Rationale Breakdown */}
              <div className="space-y-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">AI Triage Rationale</span>
                <div className="bg-white border border-slate-200 p-4 rounded-xl text-slate-700 leading-relaxed font-medium space-y-2">
                  <p>{selectedTriageDetail.reasoning}</p>
                </div>
              </div>

              {/* Recommended Vitals & Tests */}
              <div className="space-y-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Recommended Diagnostic Panel</span>
                <div className="grid grid-cols-2 gap-3">
                  <div className="border border-slate-200 p-3 rounded-xl bg-slate-50 font-semibold text-slate-700">
                    <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Target Department</span>
                    <span className="text-brand-primary font-bold text-xs">{selectedTriageDetail.departmentRouting}</span>
                  </div>
                  <div className="border border-slate-200 p-3 rounded-xl bg-slate-50 font-semibold text-slate-700">
                    <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Suggested Vitals Check</span>
                    <span className="text-slate-900 font-bold text-xs">BP, Heart Rate, SpO2, Temp</span>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  onClick={() => setSelectedTriageDetail(null)}
                  className="px-4 py-2 border border-slate-200 hover:bg-slate-50 rounded-xl text-xs font-bold text-slate-600"
                >
                  Close
                </button>
                <button
                  onClick={() => {
                    const trig = selectedTriageDetail;
                    setSelectedTriageDetail(null);
                    handleOpenSOAPForTriage(trig);
                  }}
                  className="px-4 py-2 bg-brand-primary hover:bg-cyan-800 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5"
                >
                  <Stethoscope className="h-4 w-4" />
                  Proceed to Consultation
                </button>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* Quick Schedule Modal */}
      {isScheduleOpen && scheduleTriage && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full shadow-2xl overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-900 text-white">
              <div className="flex items-center gap-2">
                <Calendar className="h-4.5 w-4.5 text-cyan-400" />
                <h3 className="text-sm font-bold">Book Consultation from AI Triage</h3>
              </div>
              <button onClick={() => setIsScheduleOpen(false)} className="p-1 text-slate-400 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmQuickSchedule} className="p-6 space-y-4 text-xs">
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Patient</span>
                <span className="font-extrabold text-slate-900 text-sm block">
                  {getPatientForTriage(scheduleTriage)?.name}
                </span>
                <span className="text-slate-500 font-semibold block text-[11px]">
                  Specialty: {scheduleTriage.departmentRouting} | Urgency: {scheduleTriage.urgencyScore}
                </span>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Appointment Date</label>
                <input
                  type="date"
                  value={scheduleDate}
                  onChange={(e) => setScheduleDate(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl font-semibold bg-slate-50"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Time Slot</label>
                <select
                  value={scheduleTime}
                  onChange={(e) => setScheduleTime(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl font-semibold bg-slate-50"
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

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsScheduleOpen(false)}
                  className="px-4 py-2 border border-slate-200 hover:bg-slate-50 rounded-xl font-bold text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-brand-primary hover:bg-cyan-800 text-white rounded-xl font-bold flex items-center gap-1.5 shadow-xs"
                >
                  <Plus className="h-4 w-4" />
                  Confirm Booking
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SOAP Notes Consultation Modal */}
      <SOAPNotesModal
        isOpen={isSOAPOpen}
        onClose={() => setIsSOAPOpen(false)}
        appointment={soapApt}
        patient={soapPat}
        triage={soapTriage}
        onSave={handleSaveSOAP}
      />

    </div>
  );
};
