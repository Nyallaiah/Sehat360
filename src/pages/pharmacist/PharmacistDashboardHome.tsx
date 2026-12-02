import React from 'react';
import { useMockData } from '../../context/MockDataContext';
import { Package, FileText, AlertTriangle, ShoppingCart, ArrowRight } from 'lucide-react';

interface PharmacistDashboardHomeProps {
  onNavigate: (page: string) => void;
}

export const PharmacistDashboardHome: React.FC<PharmacistDashboardHomeProps> = ({ onNavigate }) => {
  const { medicines, appointments, pharmacyOrders } = useMockData();

  const totalMedicines = medicines.length;
  const pendingPrescriptions = appointments.filter(a => a.status === 'Checked Out' && a.prescriptionStatus === 'Pending').length;
  const lowStockCount = medicines.filter(m => m.stockQuantity < 20).length;
  const todayOrders = pharmacyOrders.length;

  // Get active pending prescriptions to display
  const activePrescriptions = appointments
    .filter(a => a.status === 'Checked Out' && a.prescriptionStatus === 'Pending')
    .slice(0, 5);

  return (
    <div className="space-y-6">
      
      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Total Medicines Card */}
        <div 
          onClick={() => onNavigate('inventory')}
          className="bg-white p-5 rounded-2xl border border-slate-200/60 shadow-xs flex items-center justify-between cursor-pointer hover:border-cyan-200 hover:shadow-md transition-all group"
        >
          <div className="space-y-1">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Medicines</p>
            <p className="text-2xl font-bold text-slate-900">{totalMedicines}</p>
          </div>
          <div className="p-3 bg-cyan-50 rounded-xl text-cyan-600 group-hover:scale-110 transition-transform">
            <Package className="h-6 w-6" />
          </div>
        </div>

        {/* Pending Prescriptions Card */}
        <div 
          onClick={() => onNavigate('prescriptions')}
          className="bg-white p-5 rounded-2xl border border-slate-200/60 shadow-xs flex items-center justify-between cursor-pointer hover:border-cyan-200 hover:shadow-md transition-all group"
        >
          <div className="space-y-1">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Pending Rx</p>
            <p className="text-2xl font-bold text-slate-900">{pendingPrescriptions}</p>
          </div>
          <div className="p-3 bg-cyan-50 rounded-xl text-cyan-600 group-hover:scale-110 transition-transform">
            <FileText className="h-6 w-6" />
          </div>
        </div>

        {/* Low Stock Items Card */}
        <div 
          onClick={() => onNavigate('inventory')}
          className="bg-white p-5 rounded-2xl border border-slate-200/60 shadow-xs flex items-center justify-between cursor-pointer hover:border-amber-200 hover:shadow-md transition-all group"
        >
          <div className="space-y-1">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Low Stock Items</p>
            <p className="text-2xl font-bold text-amber-600">{lowStockCount}</p>
          </div>
          <div className="p-3 bg-amber-50 rounded-xl text-amber-600 group-hover:scale-110 transition-transform">
            <AlertTriangle className="h-6 w-6" />
          </div>
        </div>

        {/* Today's Orders Card */}
        <div 
          onClick={() => onNavigate('orders')}
          className="bg-white p-5 rounded-2xl border border-slate-200/60 shadow-xs flex items-center justify-between cursor-pointer hover:border-purple-200 hover:shadow-md transition-all group"
        >
          <div className="space-y-1">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Active Orders</p>
            <p className="text-2xl font-bold text-slate-900">{todayOrders}</p>
          </div>
          <div className="p-3 bg-purple-50 rounded-xl text-purple-600 group-hover:scale-110 transition-transform">
            <ShoppingCart className="h-6 w-6" />
          </div>
        </div>

      </div>

      {/* Main Content Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Prescriptions Overview */}
        <div className="lg:col-span-2 bg-white border border-slate-200/60 rounded-2xl shadow-xs p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900">Recent Pending Prescriptions</h3>
              <p className="text-xs text-slate-500">Dispense drugs sent from Checked-Out clinical consultations.</p>
            </div>
            <button 
              onClick={() => onNavigate('prescriptions')}
              className="text-xs font-semibold text-cyan-700 hover:underline flex items-center gap-1"
            >
              View All
              <ArrowRight className="h-3 w-3" />
            </button>
          </div>

          <div className="overflow-x-auto">
            {activePrescriptions.length === 0 ? (
              <div className="text-center py-12 text-slate-400 text-xs">
                No pending prescriptions to show right now.
              </div>
            ) : (
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-400 font-semibold uppercase tracking-wider">
                    <th className="pb-3 font-semibold">Rx ID</th>
                    <th className="pb-3 font-semibold">Patient Name</th>
                    <th className="pb-3 font-semibold">Doctor Name</th>
                    <th className="pb-3 font-semibold">Urgency</th>
                    <th className="pb-3 font-semibold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {activePrescriptions.map((apt) => (
                    <tr key={apt.id} className="hover:bg-slate-50/50">
                      <td className="py-3 font-mono font-semibold text-slate-600">#{apt.id}</td>
                      <td className="py-3 font-bold text-slate-800">{apt.patientName}</td>
                      <td className="py-3 text-slate-600">{apt.doctorName}</td>
                      <td className="py-3">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          apt.triageUrgency === 'Critical' 
                            ? 'bg-red-50 text-red-600' 
                            : apt.triageUrgency === 'High'
                            ? 'bg-orange-50 text-orange-600'
                            : 'bg-slate-100 text-slate-600'
                        }`}>
                          {apt.triageUrgency}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        <button
                          onClick={() => onNavigate('prescriptions')}
                          className="px-3 py-1 bg-cyan-50 hover:bg-cyan-100 text-cyan-700 font-bold rounded-lg transition-colors"
                        >
                          Process
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Low Stock Warning Summary */}
        <div className="bg-white border border-slate-200/60 rounded-2xl shadow-xs p-6 space-y-4">
          <div>
            <h3 className="font-bold text-slate-900">Inventory Alert Warning</h3>
            <p className="text-xs text-slate-500">Medicines running low in the stock shelf.</p>
          </div>

          <div className="space-y-3">
            {medicines.filter(m => m.stockQuantity < 20).slice(0, 5).map((med) => (
              <div 
                key={med.id}
                className="flex justify-between items-center p-3 bg-amber-50/40 border border-amber-100/50 rounded-xl"
              >
                <div>
                  <p className="text-xs font-bold text-slate-800">{med.name}</p>
                  <p className="text-[10px] text-slate-500">{med.category} • Exp: {med.expiryDate}</p>
                </div>
                <div className="text-right">
                  <span className="text-xs font-extrabold text-amber-600">{med.stockQuantity}</span>
                  <span className="text-[10px] text-slate-400 block">units left</span>
                </div>
              </div>
            ))}
            {medicines.filter(m => m.stockQuantity < 20).length === 0 && (
              <div className="text-center py-12 text-slate-400 text-xs">
                All inventory quantities are above low stock warning limit.
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
};
