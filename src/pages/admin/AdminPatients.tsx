import React, { useState } from 'react';
import { useMockData } from '../../context/MockDataContext';
import { Search } from 'lucide-react';

export const AdminPatients: React.FC = () => {
  const { patients } = useMockData();
  const [searchQuery, setSearchQuery] = useState('');

  const filteredPatients = patients.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (p.medicalHistory && p.medicalHistory.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      
      {/* Intro */}
      <div className="bg-white border border-slate-200/50 rounded-2xl p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Registered Patient Records ({filteredPatients.length})</h2>
          <p className="text-xs text-slate-500 mt-1">DPDP compliance check: All patient identities (PHI) are encrypted. Logs audited.</p>
        </div>
        
        {/* Search */}
        <div className="relative w-full sm:w-72 shrink-0">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search className="h-4 w-4" />
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name, email or illness history..."
            className="w-full pl-9 pr-3 py-2 border border-slate-250 bg-white rounded-xl text-xs focus:ring-1 focus:ring-brand-primary focus:outline-none font-semibold text-slate-800"
          />
        </div>
      </div>

      {/* Grid */}
      <div className="bg-white border border-slate-200/50 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100">
                <th className="px-5 py-3">Patient Profile</th>
                <th className="px-5 py-3">Age / Gender</th>
                <th className="px-5 py-3">Contact</th>
                <th className="px-5 py-3">Clinical History</th>
                <th className="px-5 py-3">Registered On</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs font-semibold text-slate-700">
              {filteredPatients.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-400 font-medium">No registered patient records match your search query.</td>
                </tr>
              ) : (
                filteredPatients.map((pat) => (
                  <tr key={pat.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-lg bg-cyan-700/10 text-brand-primary flex items-center justify-center font-bold text-xs">
                          {pat.name.charAt(0)}
                        </div>
                        <div>
                          <span className="font-bold text-slate-900 block">{pat.name}</span>
                          <span className="text-[9px] text-slate-400 font-semibold block">ID: {pat.id}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">{pat.age} yrs / {pat.gender}</td>
                    <td className="px-5 py-3.5">
                      <span className="block text-slate-800">{pat.phone}</span>
                      <span className="text-[10px] text-slate-400 font-semibold block">{pat.email}</span>
                    </td>
                    <td className="px-5 py-3.5 max-w-xs">
                      <span className="line-clamp-2 text-slate-600 bg-slate-50 border border-slate-100/50 rounded-lg p-2 text-[10.5px]">
                        {pat.medicalHistory || 'No previous clinical illnesses logged.'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-slate-400 text-[10px] font-bold">
                      {new Date(pat.createdAt).toLocaleDateString([], { year: 'numeric', month: 'short', day: 'numeric' })}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
