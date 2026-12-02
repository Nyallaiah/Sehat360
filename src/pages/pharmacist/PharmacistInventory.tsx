import React, { useState } from 'react';
import { useMockData } from '../../context/MockDataContext';
import { Plus, Edit3, Trash2, Search, X, AlertCircle } from 'lucide-react';
import type { Medicine } from '../../types';

export const PharmacistInventory: React.FC = () => {
  const { medicines, addMedicine, updateMedicineStock, removeMedicine } = useMockData();
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showUpdateModal, setShowUpdateModal] = useState<Medicine | null>(null);

  // Form states for Add Medicine
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Analgesics');
  const [stockQuantity, setStockQuantity] = useState(50);
  const [expiryDate, setExpiryDate] = useState('2027-01-15');
  const [supplier, setSupplier] = useState('Cipla India');

  // Update stock level form state
  const [updatedStock, setUpdatedStock] = useState<number>(0);

  const filteredMedicines = medicines.filter(med => 
    med.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    med.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
    med.supplier.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;

    addMedicine({
      name,
      category,
      stockQuantity: Number(stockQuantity),
      expiryDate,
      supplier
    });

    // Reset
    setName('');
    setCategory('Analgesics');
    setStockQuantity(50);
    setExpiryDate('2027-01-15');
    setSupplier('Cipla India');
    setShowAddModal(false);
  };

  const handleUpdateStockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (showUpdateModal) {
      updateMedicineStock(showUpdateModal.id, Number(updatedStock));
      setShowUpdateModal(null);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Search and Action Bar */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
        
        {/* Search */}
        <div className="relative w-full sm:max-w-xs">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search className="h-4 w-4" />
          </div>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search inventory database..."
            className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-xl text-xs bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:border-cyan-500"
          />
        </div>

        {/* Add button */}
        <button
          onClick={() => setShowAddModal(true)}
          className="w-full sm:w-auto px-4 py-2 bg-cyan-700 hover:bg-cyan-800 text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center justify-center gap-1.5"
        >
          <Plus className="h-4 w-4" />
          Add Medicine
        </button>

      </div>

      {/* Inventory Table Card */}
      <div className="bg-white border border-slate-200/60 rounded-2xl shadow-xs p-6 space-y-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">Active Stock Registry</h2>
          <p className="text-xs text-slate-500">Monitor and update drug levels inside the pharmacy pharmacy.</p>
        </div>

        <div className="overflow-x-auto">
          {filteredMedicines.length === 0 ? (
            <div className="text-center py-16 text-slate-400 text-xs">
              No matching medicines found in inventory.
            </div>
          ) : (
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 font-semibold uppercase tracking-wider">
                  <th className="pb-3 font-semibold">Medicine Name</th>
                  <th className="pb-3 font-semibold">Category</th>
                  <th className="pb-3 font-semibold">Stock Quantity</th>
                  <th className="pb-3 font-semibold">Expiry Date</th>
                  <th className="pb-3 font-semibold">Supplier</th>
                  <th className="pb-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredMedicines.map((med) => {
                  const isLow = med.stockQuantity < 20;
                  return (
                    <tr 
                      key={med.id} 
                      className={`hover:bg-slate-50/50 transition-colors ${
                        isLow ? 'bg-amber-50/20' : ''
                      }`}
                    >
                      <td className="py-4">
                        <div className="flex items-center gap-2">
                          {isLow && (
                            <AlertCircle className="h-4.5 w-4.5 text-amber-500 shrink-0" />
                          )}
                          <div>
                            <p className="font-bold text-slate-800">{med.name}</p>
                            <p className="text-[10px] text-slate-400 uppercase tracking-widest">{med.id}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 text-slate-600 font-semibold">{med.category}</td>
                      <td className="py-4">
                        <span className={`font-bold px-2 py-0.5 rounded-md text-[11px] ${
                          isLow ? 'text-amber-600 bg-amber-50' : 'text-slate-800'
                        }`}>
                          {med.stockQuantity} units
                        </span>
                      </td>
                      <td className="py-4 text-slate-500 font-medium">{med.expiryDate}</td>
                      <td className="py-4 text-slate-600">{med.supplier}</td>
                      <td className="py-4 text-right flex items-center justify-end gap-2">
                        <button
                          onClick={() => {
                            setShowUpdateModal(med);
                            setUpdatedStock(med.stockQuantity);
                          }}
                          className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-500 hover:text-slate-800 transition-colors"
                          title="Update Stock"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`Remove ${med.name} from inventory?`)) {
                              removeMedicine(med.id);
                            }
                          }}
                          className="p-1.5 hover:bg-red-50 rounded-lg text-slate-400 hover:text-red-600 transition-colors"
                          title="Remove Medicine"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Add Medicine Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-lg border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-800">Add New Medicine</h3>
              <button 
                onClick={() => setShowAddModal(false)}
                className="p-1 hover:bg-slate-200 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Medicine Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Paracetamol 500mg"
                  className="w-full p-2.5 border border-slate-200 rounded-xl"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 rounded-xl bg-white"
                  >
                    <option value="Analgesics">Analgesics</option>
                    <option value="Antibiotics">Antibiotics</option>
                    <option value="Antidiabetic">Antidiabetic</option>
                    <option value="Antihistamines">Antihistamines</option>
                    <option value="Antacids">Antacids</option>
                    <option value="Cardiovascular">Cardiovascular</option>
                    <option value="Respiratory">Respiratory</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Stock Quantity</label>
                  <input
                    type="number"
                    value={stockQuantity}
                    onChange={(e) => setStockQuantity(Number(e.target.value))}
                    className="w-full p-2.5 border border-slate-200 rounded-xl"
                    min="0"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Expiry Date</label>
                  <input
                    type="date"
                    value={expiryDate}
                    onChange={(e) => setExpiryDate(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 rounded-xl"
                    required
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Supplier</label>
                  <input
                    type="text"
                    value={supplier}
                    onChange={(e) => setSupplier(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 rounded-xl"
                    required
                  />
                </div>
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
                  className="px-4 py-2 bg-cyan-700 hover:bg-cyan-800 text-white font-bold rounded-xl transition-all"
                >
                  Save Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Update Stock Modal */}
      {showUpdateModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full shadow-lg border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-800">Update Stock Level</h3>
              <button 
                onClick={() => setShowUpdateModal(null)}
                className="p-1 hover:bg-slate-200 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <form onSubmit={handleUpdateStockSubmit} className="p-6 space-y-4 text-xs">
              <div>
                <p className="font-bold text-slate-800 mb-1">{showUpdateModal.name}</p>
                <p className="text-[10px] text-slate-500">Current Stock: {showUpdateModal.stockQuantity} units</p>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">New Stock Count</label>
                <input
                  type="number"
                  value={updatedStock}
                  onChange={(e) => setUpdatedStock(Number(e.target.value))}
                  className="w-full p-2.5 border border-slate-200 rounded-xl"
                  min="0"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowUpdateModal(null)}
                  className="px-4 py-2 border border-slate-200 rounded-xl font-bold hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-cyan-700 hover:bg-cyan-800 text-white font-bold rounded-xl transition-all"
                >
                  Apply Change
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
