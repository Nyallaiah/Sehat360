import React from 'react';
import { useMockData } from '../../context/MockDataContext';
import { Package, Truck, Check, HelpCircle } from 'lucide-react';
import type { PharmacyOrder } from '../../types';

export const PharmacistOrders: React.FC = () => {
  const { pharmacyOrders, updateOrderStatus } = useMockData();

  const getStatusIcon = (status: PharmacyOrder['status']) => {
    switch (status) {
      case 'Delivered':
        return <Check className="h-4 w-4 text-emerald-600" />;
      case 'Ready':
        return <Package className="h-4 w-4 text-cyan-600 animate-pulse" />;
      case 'Packed':
        return <Package className="h-4 w-4 text-amber-600" />;
      case 'Pending':
      default:
        return <HelpCircle className="h-4 w-4 text-slate-500 animate-spin" />;
    }
  };

  const getStatusColor = (status: PharmacyOrder['status']) => {
    switch (status) {
      case 'Delivered':
        return 'bg-emerald-50 text-emerald-700 border-emerald-100';
      case 'Ready':
        return 'bg-cyan-50 text-cyan-700 border-cyan-100';
      case 'Packed':
        return 'bg-amber-50 text-amber-700 border-amber-100';
      case 'Pending':
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Table Container */}
      <div className="bg-white border border-slate-200/60 rounded-2xl shadow-xs p-6 space-y-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">Orders Dispatch Register</h2>
          <p className="text-xs text-slate-500">Manage packing and delivery dispatches for customer medicine logs.</p>
        </div>

        <div className="overflow-x-auto">
          {pharmacyOrders.length === 0 ? (
            <div className="text-center py-16 text-slate-400 text-xs">
              No orders logged.
            </div>
          ) : (
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 font-semibold uppercase tracking-wider">
                  <th className="pb-3 font-semibold">Order ID</th>
                  <th className="pb-3 font-semibold">Patient Name</th>
                  <th className="pb-3 font-semibold">Medicines</th>
                  <th className="pb-3 font-semibold">Amount</th>
                  <th className="pb-3 font-semibold">Status</th>
                  <th className="pb-3 font-semibold text-right">Progress Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pharmacyOrders.map((ord) => (
                  <tr key={ord.id} className="hover:bg-slate-50/50">
                    <td className="py-4 font-mono font-semibold text-slate-600">{ord.id}</td>
                    <td className="py-4 font-bold text-slate-800">{ord.patientName}</td>
                    <td className="py-4 text-slate-600 font-medium">{ord.medicines}</td>
                    <td className="py-4 font-bold text-slate-950">₹{ord.amount}</td>
                    <td className="py-4">
                      <span className={`px-2.5 py-1 rounded-full border text-[10px] font-semibold flex items-center gap-1.5 w-fit ${getStatusColor(ord.status)}`}>
                        {getStatusIcon(ord.status)}
                        {ord.status}
                      </span>
                    </td>
                    <td className="py-4 text-right">
                      {ord.status === 'Pending' && (
                        <button
                          onClick={() => updateOrderStatus(ord.id, 'Packed')}
                          className="px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-700 font-bold rounded-lg transition-colors"
                        >
                          Pack Order
                        </button>
                      )}
                      {ord.status === 'Packed' && (
                        <button
                          onClick={() => updateOrderStatus(ord.id, 'Ready')}
                          className="px-3 py-1.5 bg-cyan-50 hover:bg-cyan-100 text-cyan-700 font-bold rounded-lg transition-colors"
                        >
                          Ready Pickup
                        </button>
                      )}
                      {ord.status === 'Ready' && (
                        <button
                          onClick={() => updateOrderStatus(ord.id, 'Delivered')}
                          className="px-3 py-1.5 bg-cyan-50 hover:bg-cyan-100 text-cyan-700 font-bold rounded-lg transition-colors flex items-center gap-1 ml-auto"
                        >
                          <Truck className="h-3.5 w-3.5" />
                          Deliver
                        </button>
                      )}
                      {ord.status === 'Delivered' && (
                        <span className="text-[10px] font-extrabold text-emerald-600 tracking-wider uppercase">Completed</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

    </div>
  );
};
