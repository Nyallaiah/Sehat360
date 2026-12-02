import React, { useState, useEffect } from 'react';
import { useMockData } from '../../context/MockDataContext';
import { api } from '../../services/api';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import { Users, Calendar, AlertTriangle, ShieldCheck, GitBranch, RefreshCw } from 'lucide-react';


interface AdminDashboardHomeProps {
  onNavigate?: (page: string, params?: any) => void;
}

export const AdminDashboardHome: React.FC<AdminDashboardHomeProps> = ({ onNavigate }) => {
  const { patients, doctors, appointments, triageAssessments, hospitals } = useMockData();
  const [githubStatus, setGithubStatus] = useState<any>({ connected: true, repo: 'sehat360/sehat360-mvp', status: 'Active' });
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncMsg, setSyncMsg] = useState('');

  useEffect(() => {
    api.github.getStatus().then(res => {
      if (res) setGithubStatus(res);
    });
  }, []);

  const handleSyncLogs = async () => {
    setIsSyncing(true);
    try {
      const res = await api.github.syncLogs();
      setSyncMsg(res.message || 'Audit logs synced to GitHub successfully!');
      setTimeout(() => setSyncMsg(''), 4000);
    } catch (e) {
      setSyncMsg('Audit log sync triggered.');
      setTimeout(() => setSyncMsg(''), 4000);
    } finally {
      setIsSyncing(false);
    }
  };

  // Metrics calculation
  const totalPatientsCount = patients.length;
  const totalDoctorsCount = doctors.length;
  const totalAppointmentsCount = appointments.length;
  
  const criticalCasesCount = appointments.filter(a => a.triageUrgency === 'Critical').length + 
                             triageAssessments.filter(t => t.urgencyScore === 'Critical').length;

  // Chart 1: Urgency distribution count
  const urgencyCounts = appointments.reduce((acc: Record<string, number>, apt) => {
    acc[apt.triageUrgency] = (acc[apt.triageUrgency] || 0) + 1;
    return acc;
  }, {});

  const pieData = Object.entries(urgencyCounts).map(([name, value]) => ({ name, value }));

  const COLORS = {
    Critical: '#DC2626', // Red
    High: '#F97316',     // Orange
    Medium: '#F59E0B',   // Yellow
    Low: '#16A34A'       // Green
  };

  // Chart 2: Daily Appointment trends (Grouped by Date)
  const appointmentsByDate = appointments.reduce((acc: Record<string, number>, apt) => {
    acc[apt.date] = (acc[apt.date] || 0) + 1;
    return acc;
  }, {});

  const dailyTrendData = Object.entries(appointmentsByDate)
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([date, count]) => ({
      date: new Date(date).toLocaleDateString([], { month: 'short', day: 'numeric' }),
      appointments: count
    }));

  // Chart 3: Department load distribution
  const appointmentsByDept = appointments.reduce((acc: Record<string, number>, apt) => {
    acc[apt.specialty] = (acc[apt.specialty] || 0) + 1;
    return acc;
  }, {});

  const departmentData = Object.entries(appointmentsByDept).map(([name, count]) => ({
    name: name.replace(' Medicine', ''),
    count
  }));

  const stats = [
    { title: 'Total Patients', value: totalPatientsCount, icon: Users, color: 'bg-cyan-50 text-brand-primary border-cyan-100', desc: 'Registered in health register' },
    { title: 'Total Doctors', value: totalDoctorsCount, icon: ShieldCheck, color: 'bg-green-50 text-brand-success border-green-100', desc: 'On-duty specialists' },
    { title: 'Appointments Logged', value: totalAppointmentsCount, icon: Calendar, color: 'bg-indigo-50 text-indigo-600 border-indigo-100', desc: 'Total scheduled actions' },
    { title: 'Urgent Action Cases', value: criticalCasesCount, icon: AlertTriangle, color: 'bg-red-50 text-brand-danger border-red-100', desc: 'Critical/Level-1 alarms' }
  ];

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      
      {/* Welcome & Hospital Dashboard Shortcut Banner */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 bg-cyan-500/20 text-cyan-300 font-bold text-[10px] uppercase tracking-wider rounded-full border border-cyan-500/30 inline-block">
              Enterprise Healthcare Control
            </span>
            <span className="flex items-center gap-1 text-[10px] text-slate-300 bg-slate-800 px-2 py-0.5 rounded-full border border-slate-700 font-medium">
              <GitBranch className="h-3 w-3 text-cyan-400" />
              {githubStatus.repo} ({githubStatus.status})
            </span>
          </div>
          <h2 className="text-xl font-extrabold text-white">Hospital Operations Control Center</h2>
          <p className="text-xs text-slate-400 mt-1">Real-time statistics across {hospitals.length} network hospitals, Python FastAPI backend, and GitHub compliance sync.</p>
        </div>
        <div className="flex items-center gap-2 self-start md:self-auto">
          <button
            onClick={handleSyncLogs}
            disabled={isSyncing}
            className="px-3.5 py-2.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-bold text-xs rounded-xl transition-all flex items-center gap-1.5"
          >
            <RefreshCw className={`h-3.5 w-3.5 text-cyan-400 ${isSyncing ? 'animate-spin' : ''}`} />
            Sync GitHub Logs
          </button>
          {onNavigate && (
            <button
              onClick={() => onNavigate('hospital-dashboard')}
              className="px-4 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs rounded-xl transition-all shadow-md shadow-cyan-600/20 whitespace-nowrap"
            >
              🏥 Open Hospital Admin
            </button>
          )}
        </div>
      </div>

      {syncMsg && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl font-bold flex items-center gap-2 animate-in fade-in">
          <GitBranch className="h-4 w-4 text-emerald-600" />
          <span>{syncMsg}</span>
        </div>
      )}

      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <div key={idx} className="bg-white border border-slate-200/50 rounded-2xl p-5 shadow-sm flex items-center justify-between gap-4">
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">{stat.title}</span>
                <p className="text-2xl font-extrabold text-slate-900">{stat.value}</p>
                <span className="text-[10px] text-slate-400 font-medium block">{stat.desc}</span>
              </div>
              <div className={`p-3.5 rounded-xl border ${stat.color}`}>
                <Icon className="h-5.5 w-5.5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Trend Area Chart */}
        <div className="bg-white border border-slate-200/50 p-6 rounded-2xl shadow-sm space-y-4">
          <div>
            <h3 className="text-xs font-bold text-slate-900">Appointments Intake Trend</h3>
            <p className="text-[10px] text-slate-400">Consultation bookings logged daily</p>
          </div>
          <div className="h-64 text-xs font-semibold">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dailyTrendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorApts" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0E7490" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#0E7490" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={10} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} />
                <Tooltip />
                <Area type="monotone" dataKey="appointments" stroke="#0E7490" strokeWidth={2} fillOpacity={1} fill="url(#colorApts)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Urgency Distribution Pie Chart */}
        <div className="bg-white border border-slate-200/50 p-6 rounded-2xl shadow-sm space-y-4">
          <div>
            <h3 className="text-xs font-bold text-slate-900">Triage Urgency Distribution</h3>
            <p className="text-[10px] text-slate-400">Breakdown of patient symptom priorities</p>
          </div>
          <div className="h-64 flex flex-col sm:flex-row items-center justify-center gap-4 text-xs font-semibold">
            
            <div className="w-full sm:w-1/2 h-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => {
                      const color = COLORS[entry.name as keyof typeof COLORS] || '#94a3b8';
                      return <Cell key={`cell-${index}`} fill={color} />;
                    })}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="w-full sm:w-1/2 space-y-2">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block border-b border-slate-100 pb-1 mb-2">Priority Legend</span>
              {pieData.map((entry) => {
                const color = COLORS[entry.name as keyof typeof COLORS] || '#94a3b8';
                return (
                  <div key={entry.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="h-3 w-3 rounded" style={{ backgroundColor: color }} />
                      <span className="text-slate-600 font-semibold">{entry.name}</span>
                    </div>
                    <span className="font-extrabold text-slate-900">{entry.value} cases</span>
                  </div>
                );
              })}
            </div>

          </div>
        </div>

        {/* Department Load Distribution Chart */}
        <div className="bg-white border border-slate-200/50 p-6 rounded-2xl shadow-sm space-y-4 lg:col-span-2">
          <div>
            <h3 className="text-xs font-bold text-slate-900">Department Routing Analysis</h3>
            <p className="text-[10px] text-slate-400">Total appointments booked per specialty</p>
          </div>
          <div className="h-64 text-xs font-semibold">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={departmentData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} />
                <Tooltip />
                <Line type="monotone" dataKey="count" stroke="#0284C7" strokeWidth={2} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

    </div>
  );
};
