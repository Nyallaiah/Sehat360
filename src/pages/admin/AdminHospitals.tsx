import React, { useState } from 'react';
import { useMockData } from '../../context/MockDataContext';
import { Building2, Bed, User, Plus, Edit3, Eye, X, MapPin } from 'lucide-react';
import type { Hospital } from '../../types';

interface AdminHospitalsProps {
  onOpenHospitalDashboard?: (hospitalId: string) => void;
}

export const AdminHospitals: React.FC<AdminHospitalsProps> = ({ onOpenHospitalDashboard }) => {
  const { hospitals, addHospital, updateHospital } = useMockData();
  const [activeTab, setActiveTab] = useState<'hospitals' | 'departments'>('hospitals');

  // Modals state
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState<Hospital | null>(null);
  const [showViewModal, setShowViewModal] = useState<Hospital | null>(null);

  // Form states
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [doctorsCount, setDoctorsCount] = useState(10);
  const [patientsCount, setPatientsCount] = useState(100);
  const [status, setStatus] = useState<'Active' | 'Under Maintenance'>('Active');

  const departments = [
    { name: 'Cardiology', head: 'Dr. Ramesh Iyer', bedsTotal: 30, bedsOccupied: 22, status: 'High Load' },
    { name: 'Pulmonology', head: 'Dr. Sunita Rao', bedsTotal: 25, bedsOccupied: 12, status: 'Normal Load' },
    { name: 'General Medicine', head: 'Dr. Amit Patel', bedsTotal: 50, bedsOccupied: 41, status: 'High Load' },
    { name: 'Pediatrics', head: 'Dr. Priya Nair', bedsTotal: 20, bedsOccupied: 8, status: 'Normal Load' },
    { name: 'Orthopedics', head: 'Dr. Sanjay Gupta', bedsTotal: 30, bedsOccupied: 15, status: 'Normal Load' },
    { name: 'Neurology', head: 'Dr. Anjali Desai', bedsTotal: 15, bedsOccupied: 10, status: 'Normal Load' },
    { name: 'Dermatology', head: 'Dr. Vikram Singh', bedsTotal: 10, bedsOccupied: 3, status: 'Normal Load' },
    { name: 'Gynecology', head: 'Dr. Divya Reddy', bedsTotal: 25, bedsOccupied: 19, status: 'Normal Load' }
  ];

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !city) return;

    addHospital({
      name,
      city,
      doctorsCount: Number(doctorsCount),
      patientsCount: Number(patientsCount),
      status,
      totalBeds: 150,
      occupiedBeds: 80,
      icuBedsTotal: 20,
      icuBedsOccupied: 10,
      emergencyBedsTotal: 12,
      emergencyBedsOccupied: 6,
      ventilatorsCount: 8,
      ventilatorsInUse: 4,
      oxygenCapacityPercent: 90,
      emergencyStatus: 'Accepting Patients'
    });

    setName('');
    setCity('');
    setDoctorsCount(10);
    setPatientsCount(100);
    setStatus('Active');
    setShowAddModal(false);
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (showEditModal) {
      updateHospital(showEditModal.id, {
        name,
        city,
        doctorsCount: Number(doctorsCount),
        patientsCount: Number(patientsCount),
        status,
        totalBeds: showEditModal.totalBeds || 150,
        occupiedBeds: showEditModal.occupiedBeds || 80,
        icuBedsTotal: showEditModal.icuBedsTotal || 20,
        icuBedsOccupied: showEditModal.icuBedsOccupied || 10,
        emergencyBedsTotal: showEditModal.emergencyBedsTotal || 12,
        emergencyBedsOccupied: showEditModal.emergencyBedsOccupied || 6,
        ventilatorsCount: showEditModal.ventilatorsCount || 8,
        ventilatorsInUse: showEditModal.ventilatorsInUse || 4,
        oxygenCapacityPercent: showEditModal.oxygenCapacityPercent || 90,
        emergencyStatus: showEditModal.emergencyStatus || 'Accepting Patients',
        departments: showEditModal.departments
      });
      setShowEditModal(null);
    }
  };

  const openEditModal = (hosp: Hospital) => {
    setName(hosp.name);
    setCity(hosp.city);
    setDoctorsCount(hosp.doctorsCount);
    setPatientsCount(hosp.patientsCount);
    setStatus(hosp.status);
    setShowEditModal(hosp);
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      
      {/* Intro and Tabs */}
      <div className="bg-white border border-slate-200/50 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Hospital capacity & Records control</h2>
          <p className="text-xs text-slate-500 mt-1">Configure facilities network locations, clinical loads, and launch individual hospital dashboards.</p>
        </div>

        {/* Tab selector */}
        <div className="flex bg-slate-100 p-1 rounded-xl w-fit self-start md:self-auto border border-slate-200/30">
          <button
            onClick={() => setActiveTab('hospitals')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${
              activeTab === 'hospitals' 
                ? 'bg-white text-cyan-700 shadow-xs' 
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Hospitals Network
          </button>
          <button
            onClick={() => setActiveTab('departments')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${
              activeTab === 'departments' 
                ? 'bg-white text-cyan-700 shadow-xs' 
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Clinics & Departments
          </button>
        </div>
      </div>

      {activeTab === 'hospitals' && (
        <div className="space-y-6">
          {/* Action Bar */}
          <div className="flex justify-between items-center gap-3">
            {onOpenHospitalDashboard && (
              <button
                onClick={() => onOpenHospitalDashboard('hosp_1')}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center gap-1.5"
              >
                <Building2 className="h-4 w-4 text-cyan-400" />
                Launch Hospital Admin Dashboard
              </button>
            )}
            <button
              onClick={() => setShowAddModal(true)}
              className="px-4 py-2 bg-cyan-700 hover:bg-cyan-800 text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center gap-1.5 ml-auto"
            >
              <Plus className="h-4 w-4" />
              Add Hospital Facility
            </button>
          </div>

          {/* Hospitals Table */}
          <div className="bg-white border border-slate-200/50 rounded-2xl p-6 shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-400 font-semibold uppercase tracking-wider">
                    <th className="pb-3 font-semibold">Hospital Name</th>
                    <th className="pb-3 font-semibold">City</th>
                    <th className="pb-3 font-semibold">Staff Count</th>
                    <th className="pb-3 font-semibold">Patient Pool</th>
                    <th className="pb-3 font-semibold">Intake Status</th>
                    <th className="pb-3 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {hospitals.map((hosp) => (
                    <tr key={hosp.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-4 font-bold text-slate-800">
                        <div>{hosp.name}</div>
                        {hosp.hospitalAdminName && (
                          <div className="text-[10px] text-slate-400 font-normal">Admin: {hosp.hospitalAdminName}</div>
                        )}
                      </td>
                      <td className="py-4 text-slate-600 font-medium">
                        <div className="flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-slate-400" />
                          {hosp.city}
                        </div>
                      </td>
                      <td className="py-4 text-slate-700 font-semibold">{hosp.doctorsCount} Physicians</td>
                      <td className="py-4 text-slate-700">{hosp.patientsCount} Registered</td>
                      <td className="py-4">
                        <span className={`px-2 py-0.5 rounded-full border text-[10px] font-bold ${
                          hosp.status === 'Active' 
                            ? 'bg-green-50 text-green-700 border-green-100' 
                            : 'bg-amber-50 text-amber-700 border-amber-100'
                        }`}>
                          {hosp.status}
                        </span>
                      </td>
                      <td className="py-4 text-right flex justify-end items-center gap-2">
                        {onOpenHospitalDashboard && (
                          <button
                            onClick={() => onOpenHospitalDashboard(hosp.id)}
                            className="px-2.5 py-1 bg-cyan-50 hover:bg-cyan-100 text-cyan-800 font-bold text-[11px] rounded-lg transition-colors flex items-center gap-1"
                            title="Open Dedicated Hospital Admin Dashboard"
                          >
                            <Building2 className="h-3.5 w-3.5" />
                            Dashboard
                          </button>
                        )}
                        <button
                          onClick={() => setShowViewModal(hosp)}
                          className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-500 hover:text-slate-800 transition-colors"
                          title="View Card"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => openEditModal(hosp)}
                          className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-500 hover:text-slate-800 transition-colors"
                          title="Edit Facility"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'departments' && (
        /* Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {departments.map((dept, i) => {
            const ratio = (dept.bedsOccupied / dept.bedsTotal) * 100;
            const isHigh = ratio > 75;

            return (
              <div key={i} className="bg-white border border-slate-200/50 rounded-2xl p-5 shadow-sm space-y-4">
                
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <div className="p-2 bg-cyan-50 text-brand-primary rounded-xl">
                      <Building2 className="h-4.5 w-4.5" />
                    </div>
                    <span className="font-bold text-xs text-slate-900">{dept.name}</span>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[9px] font-extrabold border ${
                    isHigh 
                      ? 'bg-red-50 text-brand-danger border-red-100' 
                      : 'bg-green-50 text-brand-success border-green-100'
                  }`}>
                    {dept.status}
                  </span>
                </div>

                <div className="space-y-3 text-xs">
                  
                  <div className="flex items-center gap-2 text-slate-500 font-semibold">
                    <User className="h-4 w-4 text-slate-400 shrink-0" />
                    <span>Head: <strong className="text-slate-700">{dept.head}</strong></span>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-slate-500 font-semibold">
                      <div className="flex items-center gap-1.5">
                        <Bed className="h-4 w-4 text-slate-400" />
                        <span>Bed Occupancy</span>
                      </div>
                      <span>{dept.bedsOccupied} / {dept.bedsTotal}</span>
                    </div>
                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full transition-all ${isHigh ? 'bg-brand-danger' : 'bg-brand-primary'}`} 
                        style={{ width: `${ratio}%` }} 
                      />
                    </div>
                  </div>

                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* Add Hospital Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-lg border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-800">Add New Hospital</h3>
              <button 
                onClick={() => setShowAddModal(false)}
                className="p-1 hover:bg-slate-200 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Hospital Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Apollo Health City"
                  className="w-full p-2.5 border border-slate-200 rounded-xl"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">City</label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. Pune"
                  className="w-full p-2.5 border border-slate-200 rounded-xl"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Doctors Count</label>
                  <input
                    type="number"
                    value={doctorsCount}
                    onChange={(e) => setDoctorsCount(Number(e.target.value))}
                    className="w-full p-2.5 border border-slate-200 rounded-xl"
                    min="0"
                    required
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Patients Count</label>
                  <input
                    type="number"
                    value={patientsCount}
                    onChange={(e) => setPatientsCount(Number(e.target.value))}
                    className="w-full p-2.5 border border-slate-200 rounded-xl"
                    min="0"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as any)}
                  className="w-full p-2.5 border border-slate-200 rounded-xl bg-white"
                >
                  <option value="Active">Active</option>
                  <option value="Under Maintenance">Under Maintenance</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 border border-slate-200 rounded-xl font-bold hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-cyan-700 hover:bg-cyan-800 text-white font-bold rounded-xl transition-all shadow-xs"
                >
                  Save Facility
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Hospital Modal */}
      {showEditModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-lg border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-800">Edit Hospital Facility</h3>
              <button 
                onClick={() => setShowEditModal(null)}
                className="p-1 hover:bg-slate-200 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Hospital Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 rounded-xl"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">City</label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 rounded-xl"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Doctors Count</label>
                  <input
                    type="number"
                    value={doctorsCount}
                    onChange={(e) => setDoctorsCount(Number(e.target.value))}
                    className="w-full p-2.5 border border-slate-200 rounded-xl"
                    min="0"
                    required
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Patients Count</label>
                  <input
                    type="number"
                    value={patientsCount}
                    onChange={(e) => setPatientsCount(Number(e.target.value))}
                    className="w-full p-2.5 border border-slate-200 rounded-xl"
                    min="0"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as any)}
                  className="w-full p-2.5 border border-slate-200 rounded-xl bg-white"
                >
                  <option value="Active">Active</option>
                  <option value="Under Maintenance">Under Maintenance</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowEditModal(null)}
                  className="px-4 py-2 border border-slate-200 rounded-xl font-bold hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-cyan-700 hover:bg-cyan-800 text-white font-bold rounded-xl transition-all shadow-xs"
                >
                  Apply Edits
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Hospital Modal */}
      {showViewModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full shadow-lg border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-800">Facility Information Card</h3>
              <button 
                onClick={() => setShowViewModal(null)}
                className="p-1 hover:bg-slate-200 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs text-slate-700">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-cyan-50 text-cyan-700 rounded-xl">
                  <Building2 className="h-6 w-6" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-slate-900">{showViewModal.name}</h4>
                  <p className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">{showViewModal.id}</p>
                </div>
              </div>

              <div className="divide-y divide-slate-100 border border-slate-100 rounded-2xl p-4 space-y-2 bg-slate-50/50">
                <div className="flex justify-between py-1.5">
                  <span className="text-slate-400 font-medium">City Location</span>
                  <span className="font-bold text-slate-800">{showViewModal.city}</span>
                </div>
                <div className="flex justify-between py-1.5">
                  <span className="text-slate-400 font-medium">Medical Staff Registry</span>
                  <span className="font-bold text-slate-800">{showViewModal.doctorsCount} Physicians</span>
                </div>
                <div className="flex justify-between py-1.5">
                  <span className="text-slate-400 font-medium">Patient Intake Pool</span>
                  <span className="font-bold text-slate-800">{showViewModal.patientsCount} Registered</span>
                </div>
                <div className="flex justify-between py-1.5">
                  <span className="text-slate-400 font-medium">Network Status</span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    showViewModal.status === 'Active' ? 'bg-green-50 text-green-700' : 'bg-amber-50 text-amber-700'
                  }`}>
                    {showViewModal.status}
                  </span>
                </div>
              </div>
            </div>

            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setShowViewModal(null)}
                className="px-4 py-2 bg-cyan-700 hover:bg-cyan-800 text-white font-bold rounded-xl transition-all shadow-xs"
              >
                Close Card
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
