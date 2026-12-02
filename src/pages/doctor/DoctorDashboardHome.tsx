import React, { useState } from 'react';
import { useMockData } from '../../context/MockDataContext';
import type { Appointment, Patient } from '../../types';
import { SOAPNotesModal } from '../../components/doctor/SOAPNotesModal';
import { 
  Users, 
  HeartPulse, 
  CheckCircle2, 
  ArrowRight, 
  UserCheck, 
  Clock, 
  ShieldAlert, 
  Stethoscope, 
  TrendingUp, 
  Zap, 
  ChevronRight, 
  Sparkles 
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';

interface DoctorDashboardHomeProps {
  onNavigate?: (page: string) => void;
}

export const DoctorDashboardHome: React.FC<DoctorDashboardHomeProps> = ({ onNavigate }) => {
  const { currentUser, doctors, patients, appointments, triageAssessments, addSOAPNotes } = useMockData();

  // Find active doctor profile
  const currentDoc = doctors.find(d => d.userId === currentUser?.id) || doctors[0];
  const docId = currentDoc?.id || 'doc_demo';
  const docSpecialty = currentDoc?.specialty || 'Cardiology';

  // Get appointments linked to this doctor
  const docAppointments = appointments.filter(a => a.doctorId === docId || a.doctorName === currentDoc.name);
  const todayStr = '2026-07-20';

  // Filter counters
  const todaysPatients = docAppointments.filter(a => a.date === todayStr);
  const highPriorityCases = docAppointments.filter(a => a.triageUrgency === 'Critical' || a.triageUrgency === 'High');
  const checkedOutPatients = docAppointments.filter(a => a.status === 'Checked Out');
  const pendingReviews = docAppointments.filter(a => a.status === 'Confirmed');

  // Modal States for Quick Consultation
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedApt, setSelectedApt] = useState<Appointment | null>(null);
  const [selectedPat, setSelectedPat] = useState<Patient | null>(null);
  const [showToast, setShowToast] = useState(false);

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

  // Chart 1: Hourly Consultation Volume Data
  const hourlyFlowData = [
    { time: '09:00 AM', patients: 3, critical: 1 },
    { time: '10:00 AM', patients: 6, critical: 2 },
    { time: '11:00 AM', patients: 8, critical: 1 },
    { time: '12:00 PM', patients: 4, critical: 0 },
    { time: '02:00 PM', patients: 7, critical: 2 },
    { time: '03:00 PM', patients: 5, critical: 1 },
    { time: '04:00 PM', patients: 4, critical: 0 }
  ];

  // Chart 2: Urgency Breakdown Pie Data
  const urgencyCounts = {
    Critical: docAppointments.filter(a => a.triageUrgency === 'Critical').length || 2,
    High: docAppointments.filter(a => a.triageUrgency === 'High').length || 4,
    Medium: docAppointments.filter(a => a.triageUrgency === 'Medium').length || 7,
    Low: docAppointments.filter(a => a.triageUrgency === 'Low').length || 5,
  };

  const urgencyPieData = [
    { name: 'Critical', value: urgencyCounts.Critical, color: '#ef4444' },
    { name: 'High Priority', value: urgencyCounts.High, color: '#f97316' },
    { name: 'Medium', value: urgencyCounts.Medium, color: '#f59e0b' },
    { name: 'Low', value: urgencyCounts.Low, color: '#10b981' }
  ];



  // Live Patient Activity Feed Items
  const activityFeed = [
    {
      id: 'act_1',
      time: '10 mins ago',
      type: 'triage_critical',
      patientName: 'Aarav Sharma',
      text: 'AI Triage completed: Critical Chest Pain symptoms flagged for Cardiology.',
      badge: 'Critical Alert',
      color: 'bg-red-50 text-brand-danger border-red-100'
    },
    {
      id: 'act_2',
      time: '25 mins ago',
      type: 'soap_completed',
      patientName: 'Priyansh Verma',
      text: 'SOAP Consultation completed & prescription sent to Pharmacy.',
      badge: 'Checked Out',
      color: 'bg-emerald-50 text-emerald-700 border-emerald-100'
    },
    {
      id: 'act_3',
      time: '45 mins ago',
      type: 'booking_new',
      patientName: 'Diya Patel',
      text: 'Scheduled new consultation slot for Today at 02:30 PM.',
      badge: 'New Booking',
      color: 'bg-cyan-50 text-brand-primary border-cyan-100'
    },
    {
      id: 'act_4',
      time: '1 hour ago',
      type: 'vitals_warning',
      patientName: 'Kabir Gupta',
      text: 'Vitals alert logged: Temperature 101.4°F, BP 142/90.',
      badge: 'Vitals Alert',
      color: 'bg-amber-50 text-amber-800 border-amber-100'
    },
    {
      id: 'act_5',
      time: '2 hours ago',
      type: 'triage_high',
      patientName: 'Ananya Sharma',
      text: 'AI Triage completed: High Breathing Difficulty routing to Pulmonology.',
      badge: 'High Priority',
      color: 'bg-orange-50 text-orange-700 border-orange-100'
    }
  ];

  const stats = [
    { title: "Today's Consultations", value: todaysPatients.length, label: "Scheduled for today", icon: Users, color: 'bg-cyan-50 text-brand-primary border-cyan-150' },
    { title: "High Urgency Alerts", value: highPriorityCases.length, label: "Critical & High cases", icon: ShieldAlert, color: 'bg-red-50 text-brand-danger border-red-150' },
    { title: "Checked Out", value: checkedOutPatients.length, label: "Completed with SOAP notes", icon: CheckCircle2, color: 'bg-emerald-50 text-emerald-600 border-emerald-150' },
    { title: "Pending Queue", value: pendingReviews.length, label: "Waiting in queue", icon: Clock, color: 'bg-amber-50 text-amber-700 border-amber-150' }
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      
      {/* Toast */}
      {showToast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 p-4 bg-slate-900 text-white rounded-2xl shadow-xl animate-in fade-in slide-in-from-bottom-5 duration-300">
          <UserCheck className="h-5 w-5 text-brand-success shrink-0" />
          <span className="text-xs font-bold">Consultation checked out & notes logged successfully!</span>
        </div>
      )}

      {/* Header Info Banner */}
      <div className="bg-white border border-slate-200/60 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 bg-cyan-100 text-brand-primary rounded-md text-[10px] font-extrabold uppercase tracking-wider">
              Clinical Intelligence Center
            </span>
            <span className="text-xs text-slate-400 font-semibold">• July 20, 2026</span>
          </div>
          <h2 className="text-xl font-black text-slate-900 mt-1">Welcome back, {currentDoc.name}</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Specialty: <span className="font-bold text-brand-primary">{docSpecialty}</span> | Outpatient Consulting Shift: <span className="font-bold text-slate-800">{currentDoc.availability}</span>
          </p>
        </div>

        {/* Quick Nav Actions */}
        <div className="flex flex-wrap items-center gap-2">
          {onNavigate && (
            <>
              <button
                onClick={() => onNavigate('patients')}
                className="px-3.5 py-2 bg-brand-primary hover:bg-cyan-800 text-white rounded-xl text-xs font-bold transition-all shadow-xs flex items-center gap-1.5"
              >
                <Users className="h-4 w-4" />
                Patient Queue
              </button>
              <button
                onClick={() => onNavigate('triage')}
                className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5"
              >
                <HeartPulse className="h-4 w-4 text-brand-danger" />
                AI Triage Reports
              </button>
            </>
          )}
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
        {stats.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <div key={idx} className="bg-white border border-slate-200/60 rounded-2xl p-5 shadow-sm flex items-center justify-between gap-4 transition-all hover:shadow-md">
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">{stat.title}</span>
                <p className="text-2xl font-black text-slate-900">{stat.value}</p>
                <span className="text-[10px] text-slate-500 font-semibold block">{stat.label}</span>
              </div>
              <div className={`p-3 rounded-2xl border ${stat.color} shrink-0`}>
                <Icon className="h-5 w-5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Analytics & Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Patient Flow Area Chart (Takes 2 cols) */}
        <div className="lg:col-span-2 bg-white border border-slate-200/60 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <TrendingUp className="h-4.5 w-4.5 text-brand-primary" />
                Consultation Density & Hourly Patient Flow
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">Real-time consultation timeline across outpatient shifts</p>
            </div>
            <span className="text-[10px] font-extrabold bg-cyan-50 text-brand-primary border border-cyan-100 px-2.5 py-1 rounded-md">
              Peak: 11:00 AM
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={hourlyFlowData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorPatients" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0891b2" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#0891b2" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="time" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '12px' }}
                  itemStyle={{ color: '#38bdf8' }}
                />
                <Area type="monotone" dataKey="patients" stroke="#0891b2" strokeWidth={3} fillOpacity={1} fill="url(#colorPatients)" name="Consultations" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Urgency Distribution Donut Chart */}
        <div className="bg-white border border-slate-200/60 rounded-2xl p-6 shadow-sm space-y-4 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Zap className="h-4.5 w-4.5 text-amber-500" />
              Urgency Risk Breakdown
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">Ratio of critical to low priority triage cases</p>
          </div>

          <div className="h-48 w-full relative flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={urgencyPieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {urgencyPieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderRadius: '10px', color: '#fff', fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-xl font-black text-slate-900">{docAppointments.length}</span>
              <span className="text-[9px] font-extrabold text-slate-400 uppercase">Total Cases</span>
            </div>
          </div>

          {/* Legend */}
          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 text-xs">
            {urgencyPieData.map((item, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                <span className="text-slate-600 font-semibold text-[11px]">{item.name}: <strong className="text-slate-900">{item.value}</strong></span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Feed & Quick Queue Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Real-time Patient Activity Feed (2 Cols) */}
        <div className="lg:col-span-2 bg-white border border-slate-200/60 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Sparkles className="h-4.5 w-4.5 text-cyan-600" />
                Live Patient Clinical Activity Feed
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">Real-time stream of patient triage entries, appointment bookings, and SOAP checkouts</p>
            </div>
            <span className="flex items-center gap-1 text-[10px] font-extrabold text-emerald-600 bg-emerald-50 border border-emerald-100 px-2.5 py-1 rounded-md">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              Live Sync Active
            </span>
          </div>

          <div className="space-y-3">
            {activityFeed.map((item) => (
              <div key={item.id} className="p-3.5 bg-slate-50/80 border border-slate-150 rounded-xl flex items-start justify-between gap-3 transition-colors hover:bg-slate-100/60">
                <div className="flex items-start gap-3">
                  <div className="h-8 w-8 rounded-xl bg-white border border-slate-200 flex items-center justify-center font-bold text-xs text-slate-700 shrink-0 mt-0.5 shadow-2xs">
                    {item.patientName.charAt(0)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-slate-900 text-xs">{item.patientName}</span>
                      <span className={`px-2 py-0.5 rounded text-[9px] font-black border ${item.color}`}>
                        {item.badge}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 font-medium mt-1 leading-snug">{item.text}</p>
                  </div>
                </div>

                <span className="text-[10px] text-slate-400 font-semibold shrink-0 whitespace-nowrap">{item.time}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Today's Queue Snapshot */}
        <div className="bg-white border border-slate-200/60 rounded-2xl p-6 shadow-sm space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Clock className="h-4.5 w-4.5 text-brand-primary" />
                Today's Consultations Snapshot
              </h3>
              {onNavigate && (
                <button
                  onClick={() => onNavigate('patients')}
                  className="text-[11px] font-bold text-brand-primary hover:underline flex items-center gap-0.5"
                >
                  View All
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="space-y-3 mt-4">
              {todaysPatients.length === 0 ? (
                <div className="py-8 text-center text-slate-400 text-xs font-medium">No consultations scheduled for today.</div>
              ) : (
                todaysPatients.slice(0, 3).map((apt) => {
                  const isCheckedOut = apt.status === 'Checked Out';
                  return (
                    <div key={apt.id} className="p-3 bg-slate-50 border border-slate-200/70 rounded-xl space-y-2 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-extrabold text-slate-900">{apt.patientName}</span>
                        <span className={`px-2 py-0.5 rounded text-[9px] font-black border ${
                          isCheckedOut ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-amber-50 text-amber-700 border-amber-100'
                        }`}>
                          {apt.status}
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-slate-500 font-semibold text-[11px]">
                        <span>Slot: {apt.time}</span>
                        <span className="font-bold text-brand-primary">{apt.triageUrgency} Urgency</span>
                      </div>

                      <button
                        onClick={() => handleOpenConsult(apt)}
                        className={`w-full py-1.5 rounded-lg font-bold text-[10px] transition-all flex items-center justify-center gap-1 ${
                          isCheckedOut ? 'bg-slate-200 text-slate-700 hover:bg-slate-300' : 'bg-brand-primary hover:bg-cyan-800 text-white shadow-2xs'
                        }`}
                      >
                        <Stethoscope className="h-3 w-3" />
                        {isCheckedOut ? 'View Notes' : 'Start Consultation'}
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {onNavigate && (
            <button
              onClick={() => onNavigate('patients')}
              className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors shadow-xs"
            >
              Open Full Patient Queue
              <ArrowRight className="h-4 w-4" />
            </button>
          )}

        </div>

      </div>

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
