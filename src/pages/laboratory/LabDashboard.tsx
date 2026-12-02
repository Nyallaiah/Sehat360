import React, { useState, useEffect } from 'react';
import { useMockData } from '../../context/MockDataContext';
import { api } from '../../services/api';
import { TestTube, CheckCircle2, Clock, Search } from 'lucide-react';

export const LabDashboard: React.FC = () => {
  const { currentUser } = useMockData();
  const hospitalId = currentUser?.hospitalId || 'hosp_1';

  const [tests, setTests] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchLabData = async () => {
    const list = await api.v1.laboratory.getTests(hospitalId);
    setTests(list);
  };

  useEffect(() => {
    fetchLabData();
  }, [hospitalId]);


  const filteredTests = tests.filter(t =>
    t.patient_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.test_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.doctor_name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      
      {/* Header Banner */}
      <div className="bg-slate-900 text-white p-6 rounded-2xl shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <span className="px-2.5 py-0.5 bg-sky-500/20 text-sky-300 font-bold text-[10px] uppercase tracking-wider rounded-full border border-sky-500/30 inline-block mb-1">
            Diagnostics & Pathology Module
          </span>
          <h2 className="text-xl font-extrabold text-white">Laboratory Test Requests & Reports</h2>
          <p className="text-xs text-slate-400 mt-1">Sample tracking, diagnostic test execution, and digital report generation.</p>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white border border-slate-200/60 p-5 rounded-2xl shadow-sm space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Total Test Requests</span>
          <p className="text-2xl font-extrabold text-slate-900">{tests.length} Orders</p>
          <span className="text-[10px] text-slate-400 font-semibold">Active Hospital Orders</span>
        </div>

        <div className="bg-white border border-slate-200/60 p-5 rounded-2xl shadow-sm space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">In Analysis</span>
          <p className="text-2xl font-extrabold text-amber-600">1 Pending</p>
          <span className="text-[10px] text-amber-700 font-bold flex items-center gap-1">
            <Clock className="h-3 w-3" /> Processing in Lab
          </span>
        </div>

        <div className="bg-white border border-slate-200/60 p-5 rounded-2xl shadow-sm space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Completed Reports</span>
          <p className="text-2xl font-extrabold text-emerald-600 flex items-center gap-1">
            <CheckCircle2 className="h-5 w-5 text-emerald-500" /> Verified
          </p>
          <span className="text-[10px] text-slate-400 font-semibold">Digitally Signed</span>
        </div>

        <div className="bg-white border border-slate-200/60 p-5 rounded-2xl shadow-sm space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Turnaround Time</span>
          <p className="text-2xl font-extrabold text-slate-900">45 Mins</p>
          <span className="text-[10px] text-slate-400 font-semibold">Average TAT</span>
        </div>
      </div>

      {/* Lab Tests Table */}
      <div className="bg-white border border-slate-200/60 rounded-2xl p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <TestTube className="h-4 w-4 text-sky-600" />
            Diagnostic Work Queue
          </h3>

          <div className="relative w-full sm:w-72">
            <Search className="h-4 w-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search patient, test name, doctor..."
              className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl text-xs font-semibold focus:ring-1 focus:ring-sky-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="overflow-x-auto border border-slate-100 rounded-xl">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-900 text-white text-[10px] font-bold uppercase tracking-wider">
                <th className="px-5 py-3.5">Patient & Ordering Doctor</th>
                <th className="px-4 py-3.5">Test Name</th>
                <th className="px-4 py-3.5">Category</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-5 py-3.5">Result Summary</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {filteredTests.map((test) => {
                const isDone = test.status === 'Completed';
                return (
                  <tr key={test._id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-5 py-3.5">
                      <div className="font-extrabold text-slate-900">{test.patient_name}</div>
                      <span className="text-[10px] text-slate-400 font-semibold">{test.doctor_name}</span>
                    </td>
                    <td className="px-4 py-3.5 font-bold text-slate-800">{test.test_name}</td>
                    <td className="px-4 py-3.5 font-bold text-slate-600">{test.category}</td>
                    <td className="px-4 py-3.5">
                      <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold border ${
                        isDone ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-amber-50 text-amber-700 border-amber-100'
                      }`}>
                        {test.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-slate-700">{test.result_summary || 'Pending Laboratory Analysis'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
