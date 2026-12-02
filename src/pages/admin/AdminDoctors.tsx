import React, { useState } from 'react';
import { useMockData } from '../../context/MockDataContext';
import type { Doctor } from '../../types';
import { Star, Phone, Mail, Clock, UserCheck } from 'lucide-react';

interface PharmacistMock {
  id: string;
  name: string;
  email: string;
  phone: string;
  status: 'On Shift' | 'Off Duty' | 'On Break';
  availability: string;
}

export const AdminDoctors: React.FC = () => {
  const { doctors, updateDoctorStatus } = useMockData();
  const [activeTab, setActiveTab] = useState<'doctors' | 'pharmacists'>('doctors');
  
  // Local state for pharmacists list
  const [pharmacists, setPharmacists] = useState<PharmacistMock[]>([
    { id: 'pharm_1', name: 'Alok Verma', email: 'pharmacy@sehat360.com', phone: '+91 91234 56789', status: 'On Shift', availability: '08:00 AM - 08:00 PM' },
    { id: 'pharm_2', name: 'Siddharth Sen', email: 'siddharth@sehat360.com', phone: '+91 93456 78901', status: 'Off Duty', availability: '08:00 PM - 08:00 AM' }
  ]);

  const [showToast, setShowToast] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  const handleStatusChange = (doctorId: string, name: string, status: Doctor['status']) => {
    updateDoctorStatus(doctorId, status);
    setToastMsg(`Status updated for ${name} to ${status}`);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 2500);
  };

  const handlePharmacistStatusChange = (id: string, name: string, status: PharmacistMock['status']) => {
    const updated = pharmacists.map(p => p.id === id ? { ...p, status } : p);
    setPharmacists(updated);
    setToastMsg(`Status updated for Pharmacist ${name} to ${status}`);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 2500);
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      
      {/* Toast */}
      {showToast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 p-4 bg-slate-900 text-white rounded-2xl shadow-xl animate-in fade-in slide-in-from-bottom-5 duration-300">
          <UserCheck className="h-5 w-5 text-emerald-400 shrink-0" />
          <span className="text-xs font-bold">{toastMsg}</span>
        </div>
      )}

      {/* Intro and Tabs */}
      <div className="bg-white border border-slate-200/50 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Medical Staff Directory</h2>
          <p className="text-xs text-slate-500 mt-1">Manage clinical rosters, review patient satisfaction ratings, and toggle availability statuses.</p>
        </div>

        {/* Tab switcher */}
        <div className="flex bg-slate-100 p-1 rounded-xl w-fit border border-slate-200/30 self-start md:self-auto">
          <button
            onClick={() => setActiveTab('doctors')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${
              activeTab === 'doctors' 
                ? 'bg-white text-cyan-700 shadow-xs' 
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Doctors Directory
          </button>
          <button
            onClick={() => setActiveTab('pharmacists')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${
              activeTab === 'pharmacists' 
                ? 'bg-white text-cyan-700 shadow-xs' 
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Pharmacists Directory
          </button>
        </div>
      </div>

      {activeTab === 'doctors' ? (
        /* Grid of Doctors cards */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {doctors.map((doc) => {
            return (
              <div key={doc.id} className="bg-white border border-slate-200/50 rounded-2xl p-5 shadow-sm space-y-4 hover:border-slate-300 transition-all flex flex-col justify-between">
                
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-400">{doc.specialty}</span>
                    <div className="flex items-center gap-1 bg-amber-50 text-amber-600 px-2 py-0.5 rounded border border-amber-100 text-[10px] font-bold">
                      <Star className="h-3 w-3 fill-amber-500 stroke-none" />
                      {doc.rating}
                    </div>
                  </div>

                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">{doc.name}</h3>
                    <span className="text-[10px] text-slate-400 font-semibold block">Consults treated: {doc.patientsTreated} patients</span>
                  </div>

                  <div className="space-y-1.5 text-xs text-slate-500 font-semibold pt-1 border-t border-slate-100/50">
                    <div className="flex items-center gap-2">
                      <Phone className="h-3.5 w-3.5 text-slate-400" />
                      <span>{doc.phone}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Mail className="h-3.5 w-3.5 text-slate-400" />
                      <span className="truncate max-w-[200px]">{doc.email}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-3.5 w-3.5 text-slate-400" />
                      <span>{doc.availability}</span>
                    </div>
                  </div>
                </div>

                {/* Status control */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                  <span className={`px-2.5 py-0.5 rounded text-[10px] font-extrabold border ${
                    doc.status === 'Available' 
                      ? 'bg-green-50 text-brand-success border-green-150' 
                      : doc.status === 'In Surgery' 
                      ? 'bg-red-50 text-brand-danger border-red-150' 
                      : 'bg-amber-50 text-brand-warning border-amber-150'
                  }`}>
                    {doc.status}
                  </span>

                  <select
                    value={doc.status}
                    onChange={(e) => handleStatusChange(doc.id, doc.name, e.target.value as Doctor['status'])}
                    className="px-2.5 py-1 border border-slate-200 bg-slate-50 rounded-lg text-[10px] font-bold text-slate-600 focus:outline-none focus:ring-1 focus:ring-brand-primary"
                  >
                    <option value="Available">Available</option>
                    <option value="In Surgery">In Surgery</option>
                    <option value="On Break">On Break</option>
                  </select>
                </div>

              </div>
            );
          })}
        </div>
      ) : (
        /* Grid of Pharmacists cards */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {pharmacists.map((pharm) => {
            return (
              <div key={pharm.id} className="bg-white border border-slate-200/50 rounded-2xl p-5 shadow-sm space-y-4 hover:border-slate-300 transition-all flex flex-col justify-between">
                
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-400">Pharmacy Desk</span>
                  </div>

                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">{pharm.name}</h3>
                    <span className="text-[10px] text-slate-400 font-semibold block">Role: Chief Pharmacist</span>
                  </div>

                  <div className="space-y-1.5 text-xs text-slate-500 font-semibold pt-1 border-t border-slate-100/50">
                    <div className="flex items-center gap-2">
                      <Phone className="h-3.5 w-3.5 text-slate-400" />
                      <span>{pharm.phone}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Mail className="h-3.5 w-3.5 text-slate-400" />
                      <span className="truncate max-w-[200px]">{pharm.email}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-3.5 w-3.5 text-slate-400" />
                      <span>{pharm.availability}</span>
                    </div>
                  </div>
                </div>

                {/* Status control */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                  <span className={`px-2.5 py-0.5 rounded text-[10px] font-extrabold border ${
                    pharm.status === 'On Shift' 
                      ? 'bg-green-50 text-brand-success border-green-150' 
                      : pharm.status === 'Off Duty' 
                      ? 'bg-slate-50 text-slate-500 border-slate-200' 
                      : 'bg-amber-50 text-brand-warning border-amber-150'
                  }`}>
                    {pharm.status}
                  </span>

                  <select
                    value={pharm.status}
                    onChange={(e) => handlePharmacistStatusChange(pharm.id, pharm.name, e.target.value as PharmacistMock['status'])}
                    className="px-2.5 py-1 border border-slate-200 bg-slate-50 rounded-lg text-[10px] font-bold text-slate-600 focus:outline-none focus:ring-1 focus:ring-brand-primary"
                  >
                    <option value="On Shift">On Shift</option>
                    <option value="Off Duty">Off Duty</option>
                    <option value="On Break">On Break</option>
                  </select>
                </div>

              </div>
            );
          })}
        </div>
      )}

    </div>
  );
};
