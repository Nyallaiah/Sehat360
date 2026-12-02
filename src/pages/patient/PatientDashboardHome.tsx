import React from 'react';
import { useMockData } from '../../context/MockDataContext';
import { Calendar, BrainCircuit, Heart, Activity, Thermometer, ArrowRight, Clock } from 'lucide-react';

interface PatientDashboardHomeProps {
  onNavigate: (page: string) => void;
}

export const PatientDashboardHome: React.FC<PatientDashboardHomeProps> = ({ onNavigate }) => {
  const { currentUser, patients, appointments, triageAssessments } = useMockData();

  // Find active patient profile
  const patientProfile = patients.find(p => p.userId === currentUser?.id);
  const patientId = patientProfile?.id || 'pat_demo';

  // Get records linked to patient
  const myAppointments = appointments.filter(a => a.patientId === patientId);
  const upcomingApts = myAppointments.filter(a => a.status === 'Confirmed');
  
  const myTriageAssessments = triageAssessments.filter(t => t.patientId === patientId);
  const latestTriage = myTriageAssessments[0];

  // Hardcode normal vitals for demo patient, fallback to generic
  const heartRate = 72;
  const bloodPressure = '120/80';
  const temperature = 98.6;

  const stats = [
    {
      title: 'Upcoming Visits',
      value: upcomingApts.length,
      icon: Calendar,
      color: 'bg-cyan-50 text-brand-primary border-cyan-100',
      description: 'Scheduled clinic consults'
    },
    {
      title: 'AI Assessments',
      value: myTriageAssessments.length,
      icon: BrainCircuit,
      color: 'bg-indigo-50 text-indigo-600 border-indigo-100',
      description: 'Symptoms reviews completed'
    },
    {
      title: 'Active Priority Status',
      value: latestTriage ? latestTriage.urgencyScore : 'Stable',
      icon: Activity,
      color: latestTriage?.urgencyScore === 'Critical' || latestTriage?.urgencyScore === 'High'
        ? 'bg-red-50 text-brand-danger border-red-100'
        : 'bg-green-50 text-brand-success border-green-100',
      description: 'Based on latest AI triage'
    }
  ];

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      
      {/* Welcome banner */}
      <div className="p-6 bg-gradient-to-r from-cyan-800 to-brand-primary rounded-2xl text-white shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold">Namaste, {patientProfile?.name || 'User'}</h2>
          <p className="text-sm text-cyan-100 mt-1">Welcome to Sehat360. Enter your symptoms into our AI Agent for automated triage assessments and department routing.</p>
        </div>
        <button
          onClick={() => onNavigate('triage')}
          className="px-5 py-2.5 bg-white hover:bg-slate-100 text-brand-primary font-bold text-xs rounded-xl shadow-sm transition-all flex items-center gap-1.5 shrink-0 self-start md:self-auto"
        >
          Check Symptoms Now
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <div key={i} className="bg-white border border-slate-200/50 p-5 rounded-2xl shadow-sm flex items-center justify-between gap-4">
              <div className="space-y-1">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{stat.title}</span>
                <p className="text-2xl font-extrabold text-slate-900">{stat.value}</p>
                <span className="text-xs text-slate-500 block">{stat.description}</span>
              </div>
              <div className={`p-4 rounded-2xl border ${stat.color}`}>
                <Icon className="h-6 w-6" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Grid: Vitals & Recent activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Col: Vitals telemetry logs */}
        <div className="bg-white border border-slate-200/50 rounded-2xl p-6 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-slate-900">Patient Vitals Telemetry</h3>
          <div className="space-y-3">
            
            <div className="flex items-center justify-between p-3.5 bg-slate-50 border border-slate-100 rounded-xl">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-red-100 text-brand-danger rounded-lg">
                  <Heart className="h-4 w-4 animate-pulse" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900">Heart Rate</p>
                  <p className="text-[10px] text-slate-400">Normal Range (60-100)</p>
                </div>
              </div>
              <span className="text-sm font-extrabold text-slate-800">{heartRate} BPM</span>
            </div>

            <div className="flex items-center justify-between p-3.5 bg-slate-50 border border-slate-100 rounded-xl">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-blue-100 text-brand-secondary rounded-lg">
                  <Activity className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900">Blood Pressure</p>
                  <p className="text-[10px] text-slate-400">Normal Range (120/80)</p>
                </div>
              </div>
              <span className="text-sm font-extrabold text-slate-800">{bloodPressure} mmHg</span>
            </div>

            <div className="flex items-center justify-between p-3.5 bg-slate-50 border border-slate-100 rounded-xl">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-amber-100 text-brand-warning rounded-lg">
                  <Thermometer className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900">Body Temp</p>
                  <p className="text-[10px] text-slate-400">Normal Range (98.6°F)</p>
                </div>
              </div>
              <span className="text-sm font-extrabold text-slate-800">{temperature} °F</span>
            </div>

          </div>
        </div>

        {/* Right Col: Upcoming Appointments & Latest Triage summary */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Upcoming visits */}
          <div className="bg-white border border-slate-200/50 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-slate-900">Upcoming Consultations</h3>
              <button
                onClick={() => onNavigate('appointments')}
                className="text-xs text-brand-secondary hover:underline font-bold"
              >
                View All
              </button>
            </div>
            {upcomingApts.length === 0 ? (
              <div className="py-8 text-center bg-slate-50 border border-slate-100/50 rounded-xl flex flex-col items-center justify-center p-4">
                <Calendar className="h-8 w-8 text-slate-300 mb-2" />
                <p className="text-xs font-semibold text-slate-500">No scheduled appointments.</p>
                <button
                  onClick={() => onNavigate('appointments')}
                  className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-brand-primary hover:underline"
                >
                  Book a new visit
                  <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {upcomingApts.slice(0, 2).map((apt) => (
                  <div key={apt.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-slate-50 border border-slate-100 rounded-xl gap-3">
                    <div className="flex items-start gap-3">
                      <div className="p-2.5 bg-cyan-100 text-brand-primary rounded-xl shrink-0 mt-0.5">
                        <Calendar className="h-4.5 w-4.5" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-900">{apt.specialty} Consultation</p>
                        <p className="text-xs text-slate-500 font-semibold mt-0.5">{apt.doctorName || 'Assigned Specialist'}</p>
                        <div className="flex items-center gap-3 mt-1 text-[10px] text-slate-400">
                          <span className="flex items-center gap-1 font-medium">
                            <Clock className="h-3.5 w-3.5" />
                            {apt.date} at {apt.time}
                          </span>
                        </div>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 bg-green-50 text-brand-success text-[10px] font-extrabold rounded-full border border-green-100 self-start sm:self-center">
                      {apt.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Latest AI Triage Assessment */}
          <div className="bg-white border border-slate-200/50 rounded-2xl p-6 shadow-sm">
            <h3 className="text-sm font-bold text-slate-900 mb-4">Latest AI Triage Result</h3>
            {latestTriage ? (
              <div className="p-4 bg-slate-50 border border-slate-100 rounded-xl space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-600">Symptom:</span>
                    <span className="text-xs text-slate-800 font-bold truncate max-w-[200px] bg-white px-2 py-0.5 rounded border border-slate-150">"{latestTriage.symptoms}"</span>
                  </div>
                  <span className={`px-2.5 py-0.5 text-[10px] font-extrabold rounded-full border ${
                    latestTriage.urgencyScore === 'Critical'
                      ? 'bg-red-50 text-brand-danger border-red-100'
                      : latestTriage.urgencyScore === 'High'
                      ? 'bg-orange-50 text-orange-600 border-orange-100'
                      : latestTriage.urgencyScore === 'Medium'
                      ? 'bg-amber-50 text-brand-warning border-amber-100'
                      : 'bg-green-50 text-brand-success border-green-100'
                  }`}>
                    {latestTriage.urgencyScore}
                  </span>
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">AI Reasoning:</span>
                  <p className="text-xs text-slate-600 leading-relaxed font-semibold">{latestTriage.reasoning}</p>
                </div>
                <div className="grid grid-cols-2 gap-4 border-t border-slate-200/50 pt-3 text-xs">
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider">Recommended Action</span>
                    <span className="font-bold text-slate-800">{latestTriage.recommendedAction}</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider">Suggested Unit</span>
                    <span className="font-bold text-brand-primary">{latestTriage.departmentRouting}</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-8 text-center bg-slate-50 border border-slate-100/50 rounded-xl flex flex-col items-center justify-center p-4">
                <BrainCircuit className="h-8 w-8 text-slate-300 mb-2 animate-pulse" />
                <p className="text-xs font-semibold text-slate-500">No symptoms assessments submitted yet.</p>
                <button
                  onClick={() => onNavigate('triage')}
                  className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-brand-primary hover:underline"
                >
                  Start an assessment
                  <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            )}
          </div>

        </div>

      </div>

    </div>
  );
};
