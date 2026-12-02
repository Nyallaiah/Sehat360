import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { Building2, Plus, Server, CheckCircle2 } from 'lucide-react';


export const SuperAdminDashboard: React.FC = () => {
  const [hospitals, setHospitals] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [city, setCity] = useState('Mumbai');
  const [plan, setPlan] = useState('Enterprise');
  const [maxBeds, setMaxBeds] = useState('300');
  const [toastMsg, setToastMsg] = useState('');

  const fetchHospitals = async () => {
    const list = await api.v1.hospitals.list();
    if (list && list.length > 0) {
      setHospitals(list);
    }
  };

  useEffect(() => {
    fetchHospitals();
  }, []);

  const handleCreateHospital = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !code) return;

    const newHosp = await api.v1.hospitals.create({
      name,
      code,
      city,
      state: 'India',
      address: `${city} Central Medical Zone`,
      contact_phone: '+91 22 9876 5432',
      contact_email: `${code.toLowerCase()}@sehat360.in`,
      subscription_plan: plan,
      max_beds: Number(maxBeds)
    });

    setHospitals(prev => [newHosp, ...prev]);
    setIsModalOpen(false);
    setName('');
    setCode('');
    setToastMsg(`Successfully onboarded new tenant: ${newHosp.name}`);
    setTimeout(() => setToastMsg(''), 4000);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      
      {/* Toast Notification */}
      {toastMsg && (
        <div className="p-4 bg-slate-900 text-white rounded-2xl shadow-xl border border-slate-800 flex items-center gap-3 animate-in fade-in">
          <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
          <span className="text-xs font-bold">{toastMsg}</span>
        </div>
      )}

      {/* Header Banner */}
      <div className="bg-slate-900 text-white p-6 rounded-2xl shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <span className="px-2.5 py-0.5 bg-cyan-500/20 text-cyan-300 font-bold text-[10px] uppercase tracking-wider rounded-full border border-cyan-500/30 inline-block mb-1">
            Super Admin Control Center
          </span>
          <h2 className="text-xl font-extrabold text-white">Multi-Tenant Platform SaaS Operations</h2>
          <p className="text-xs text-slate-400 mt-1">Global monitoring, hospital tenant provisioning, and platform-wide data isolation management.</p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold rounded-xl transition-all shadow-md flex items-center gap-1.5 shrink-0"
        >
          <Plus className="h-4 w-4" />
          Onboard New Hospital Tenant
        </button>
      </div>

      {/* Global SaaS Platform Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white border border-slate-200/60 p-5 rounded-2xl shadow-sm space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Total SaaS Tenants</span>
          <p className="text-2xl font-extrabold text-slate-900">{hospitals.length}</p>
          <span className="text-[10px] text-emerald-600 font-bold flex items-center gap-1">
            <CheckCircle2 className="h-3 w-3" />
            100% Data Isolated
          </span>
        </div>

        <div className="bg-white border border-slate-200/60 p-5 rounded-2xl shadow-sm space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Platform ARR</span>
          <p className="text-2xl font-extrabold text-slate-900">₹ 2.45 Cr</p>
          <span className="text-[10px] text-slate-400 font-semibold">Enterprise Subscriptions</span>
        </div>

        <div className="bg-white border border-slate-200/60 p-5 rounded-2xl shadow-sm space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Total Licensed Beds</span>
          <p className="text-2xl font-extrabold text-slate-900">1,030 Beds</p>
          <span className="text-[10px] text-cyan-700 font-bold">3 Hospital Networks</span>
        </div>

        <div className="bg-white border border-slate-200/60 p-5 rounded-2xl shadow-sm space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">System Health</span>
          <p className="text-2xl font-extrabold text-emerald-600 flex items-center gap-1.5">
            <Server className="h-5 w-5 text-emerald-500" />
            99.99% Uptime
          </p>
          <span className="text-[10px] text-slate-400 font-semibold">MongoDB + FastAPI Cluster</span>
        </div>
      </div>

      {/* Hospital Network Directory Table */}
      <div className="bg-white border border-slate-200/60 rounded-2xl p-6 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <Building2 className="h-4 w-4 text-brand-primary" />
          Onboarded Hospital Tenants
        </h3>

        <div className="overflow-x-auto border border-slate-100 rounded-xl">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-900 text-white text-[10px] font-bold uppercase tracking-wider">
                <th className="px-5 py-3.5">Hospital Name & Code</th>
                <th className="px-4 py-3.5">Location</th>
                <th className="px-4 py-3.5">Subscription Plan</th>
                <th className="px-4 py-3.5">Bed Capacity</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {hospitals.map((hosp) => (
                <tr key={hosp.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="px-5 py-3.5">
                    <div className="font-extrabold text-slate-900">{hosp.name}</div>
                    <span className="text-[10px] text-slate-400 font-semibold font-mono">{hosp.code}</span>
                  </td>
                  <td className="px-4 py-3.5 font-bold text-slate-700">{hosp.city}, {hosp.state}</td>
                  <td className="px-4 py-3.5">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-cyan-50 text-brand-primary border border-cyan-100">
                      {hosp.subscription_plan}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 font-bold text-slate-800">{hosp.max_beds} Licensed Beds</td>
                  <td className="px-4 py-3.5">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-100">
                      Active Tenant
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <button className="text-brand-secondary hover:underline font-bold text-xs">
                      Manage Config
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Onboard Hospital Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h3 className="text-base font-extrabold text-slate-900">Onboard New Hospital Tenant</h3>
            
            <form onSubmit={handleCreateHospital} className="space-y-3 text-xs font-semibold">
              <div>
                <label className="block text-slate-600 mb-1">Hospital Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="e.g. Apollo Super Specialty Hospital"
                  className="w-full border border-slate-200 px-3 py-2 rounded-xl focus:ring-1 focus:ring-brand-primary"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-600 mb-1">Tenant Code (Unique)</label>
                <input
                  type="text"
                  value={code}
                  onChange={e => setCode(e.target.value)}
                  placeholder="e.g. APOLLO_MUM"
                  className="w-full border border-slate-200 px-3 py-2 rounded-xl uppercase font-mono focus:ring-1 focus:ring-brand-primary"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 mb-1">City</label>
                  <input
                    type="text"
                    value={city}
                    onChange={e => setCity(e.target.value)}
                    className="w-full border border-slate-200 px-3 py-2 rounded-xl focus:ring-1 focus:ring-brand-primary"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 mb-1">Licensed Beds</label>
                  <input
                    type="number"
                    value={maxBeds}
                    onChange={e => setMaxBeds(e.target.value)}
                    className="w-full border border-slate-200 px-3 py-2 rounded-xl focus:ring-1 focus:ring-brand-primary"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-600 mb-1">Subscription Plan</label>
                <select
                  value={plan}
                  onChange={e => setPlan(e.target.value)}
                  className="w-full border border-slate-200 px-3 py-2 rounded-xl focus:ring-1 focus:ring-brand-primary"
                >
                  <option value="Enterprise">Enterprise Plan</option>
                  <option value="Standard">Standard Plan</option>
                </select>
              </div>

              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 rounded-xl text-slate-600 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-brand-primary text-white rounded-xl font-bold hover:bg-cyan-800"
                >
                  Provision Tenant
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
