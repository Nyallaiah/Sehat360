import React, { useState, useEffect } from 'react';
import { useMockData } from '../../context/MockDataContext';
import { api } from '../../services/api';
import { Pill, AlertTriangle, CheckCircle2, Search, ShieldCheck } from 'lucide-react';

export const PharmacyDashboard: React.FC = () => {
  const { currentUser } = useMockData();
  const hospitalId = currentUser?.hospitalId || 'hosp_1';

  const [inventory, setInventory] = useState<any[]>([]);
  const [expiryAlerts, setExpiryAlerts] = useState<any>({ low_stock_count: 0, items: [] });
  const [searchQuery, setSearchQuery] = useState('');
  const [dispenseSuccess, setDispenseSuccess] = useState('');

  const loadPharmacyData = async () => {
    const items = await api.v1.pharmacy.getInventory(hospitalId);
    setInventory(items);
    const alerts = await api.v1.pharmacy.getExpiryAlerts(hospitalId);
    setExpiryAlerts(alerts);
  };

  useEffect(() => {
    loadPharmacyData();
  }, [hospitalId]);


  const handleDispense = (medName: string) => {
    setDispenseSuccess(`Dispensed 1 unit of ${medName} successfully.`);
    setTimeout(() => setDispenseSuccess(''), 3500);
  };

  const filteredInventory = inventory.filter(item =>
    item.medicine_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.generic_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.batch_number.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      
      {/* Toast Alert */}
      {dispenseSuccess && (
        <div className="p-4 bg-slate-900 text-white rounded-2xl shadow-xl border border-slate-800 flex items-center gap-3 animate-in fade-in">
          <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
          <span className="text-xs font-bold">{dispenseSuccess}</span>
        </div>
      )}

      {/* Header Banner */}
      <div className="bg-slate-900 text-white p-6 rounded-2xl shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 bg-emerald-500/20 text-emerald-300 font-bold text-[10px] uppercase tracking-wider rounded-full border border-emerald-500/30 inline-block">
              Hospital Pharmacy Module
            </span>
          </div>
          <h2 className="text-xl font-extrabold text-white">Medication & Inventory Management</h2>
          <p className="text-xs text-slate-400 mt-1">Batch tracking, stock alerts, expiry notifications, and prescription validation.</p>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white border border-slate-200/60 p-5 rounded-2xl shadow-sm space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Total SKU Stocked</span>
          <p className="text-2xl font-extrabold text-slate-900">{inventory.length} Medicines</p>
          <span className="text-[10px] text-slate-400 font-semibold">Active Inventory Catalog</span>
        </div>

        <div className="bg-white border border-amber-100 p-5 rounded-2xl shadow-sm space-y-1 bg-amber-50/30">
          <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wider block">Low Stock Alerts</span>
          <p className="text-2xl font-extrabold text-amber-600">{expiryAlerts.low_stock_count} SKUs</p>
          <span className="text-[10px] text-amber-700 font-bold flex items-center gap-1">
            <AlertTriangle className="h-3 w-3" /> Reorder Level Reached
          </span>
        </div>

        <div className="bg-white border border-slate-200/60 p-5 rounded-2xl shadow-sm space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Batch Validation</span>
          <p className="text-2xl font-extrabold text-emerald-600 flex items-center gap-1">
            <ShieldCheck className="h-5 w-5 text-emerald-500" /> Verified
          </p>
          <span className="text-[10px] text-slate-400 font-semibold">Barcode & Batch Checked</span>
        </div>

        <div className="bg-white border border-slate-200/60 p-5 rounded-2xl shadow-sm space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Today's Dispensed</span>
          <p className="text-2xl font-extrabold text-slate-900">142 Prescriptions</p>
          <span className="text-[10px] text-slate-400 font-semibold">Verified Outpatient Sales</span>
        </div>
      </div>

      {/* Inventory Table */}
      <div className="bg-white border border-slate-200/60 rounded-2xl p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Pill className="h-4 w-4 text-emerald-600" />
            Medicine Inventory Catalog
          </h3>

          <div className="relative w-full sm:w-72">
            <Search className="h-4 w-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search medicine, generic name, batch..."
              className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl text-xs font-semibold focus:ring-1 focus:ring-emerald-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="overflow-x-auto border border-slate-100 rounded-xl">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-900 text-white text-[10px] font-bold uppercase tracking-wider">
                <th className="px-5 py-3.5">Medicine Name & Generic</th>
                <th className="px-4 py-3.5">Batch Number</th>
                <th className="px-4 py-3.5">Category</th>
                <th className="px-4 py-3.5">Stock Quantity</th>
                <th className="px-4 py-3.5">Unit Price</th>
                <th className="px-4 py-3.5">Expiry Date</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {filteredInventory.map((item) => {
                const isLow = item.stock_quantity <= item.reorder_level;
                return (
                  <tr key={item._id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-5 py-3.5">
                      <div className="font-extrabold text-slate-900">{item.medicine_name}</div>
                      <span className="text-[10px] text-slate-400 font-semibold">{item.generic_name}</span>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-slate-700">{item.batch_number}</td>
                    <td className="px-4 py-3.5 font-bold text-slate-600">{item.category}</td>
                    <td className="px-4 py-3.5">
                      <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold border ${
                        isLow ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-emerald-50 text-emerald-700 border-emerald-100'
                      }`}>
                        {item.stock_quantity} Units {isLow ? '(Low Stock)' : ''}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-bold text-slate-900">₹ {item.unit_price}</td>
                    <td className="px-4 py-3.5 font-bold text-slate-700">{item.expiry_date}</td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        onClick={() => handleDispense(item.medicine_name)}
                        className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold rounded-xl transition-all shadow-xs"
                      >
                        Dispense Medicine
                      </button>
                    </td>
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
