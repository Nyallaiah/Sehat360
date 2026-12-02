import React, { useState } from 'react';
import { useMockData } from '../../context/MockDataContext';
import type { Appointment } from '../../types';
import { Eye, CheckCircle2, Loader, Play, X, Calendar, UserRound } from 'lucide-react';

export const PharmacistPrescriptions: React.FC = () => {
  const { appointments, updatePrescriptionStatus } = useMockData();
  const [selectedRx, setSelectedRx] = useState<Appointment | null>(null);

  // Checked Out consultations are where prescriptions exist
  const rxList = appointments.filter(apt => apt.status === 'Checked Out' && apt.prescriptionStatus);

  const getStatusColor = (status?: Appointment['prescriptionStatus']) => {
    switch (status) {
      case 'Dispensed':
        return 'bg-emerald-50 text-emerald-700 border-emerald-100';
      case 'Ready':
        return 'bg-cyan-50 text-cyan-700 border-cyan-100';
      case 'Processing':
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
          <h2 className="text-base font-bold text-slate-900">Prescription Desk</h2>
          <p className="text-xs text-slate-500">Track and fulfill drug orders received from clinic doctors.</p>
        </div>

        <div className="overflow-x-auto">
          {rxList.length === 0 ? (
            <div className="text-center py-16 text-slate-400 text-xs">
              No prescriptions recorded in the database. Checked Out consultations will auto-appear here.
            </div>
          ) : (
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 font-semibold uppercase tracking-wider">
                  <th className="pb-3 font-semibold">Prescription ID</th>
                  <th className="pb-3 font-semibold">Patient Name</th>
                  <th className="pb-3 font-semibold">Doctor Name</th>
                  <th className="pb-3 font-semibold">Date</th>
                  <th className="pb-3 font-semibold">Status</th>
                  <th className="pb-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rxList.map((rx) => (
                  <tr key={rx.id} className="hover:bg-slate-50/50">
                    <td className="py-4 font-mono font-semibold text-slate-600">#{rx.id}</td>
                    <td className="py-4 font-bold text-slate-800">{rx.patientName}</td>
                    <td className="py-4 text-slate-600">{rx.doctorName}</td>
                    <td className="py-4 text-slate-500">{rx.date}</td>
                    <td className="py-4">
                      <span className={`px-2 py-0.5 rounded-full border text-[10px] font-semibold ${getStatusColor(rx.prescriptionStatus)}`}>
                        {rx.prescriptionStatus}
                      </span>
                    </td>
                    <td className="py-4 text-right flex items-center justify-end gap-2.5">
                      <button
                        onClick={() => setSelectedRx(rx)}
                        className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-500 hover:text-slate-800 transition-colors"
                        title="View Details"
                      >
                        <Eye className="h-4.5 w-4.5" />
                      </button>
                      {rx.prescriptionStatus === 'Pending' && (
                        <button
                          onClick={() => updatePrescriptionStatus(rx.id, 'Processing')}
                          className="px-2.5 py-1 bg-amber-50 hover:bg-amber-100 text-amber-700 font-bold rounded-lg transition-colors flex items-center gap-1"
                        >
                          <Play className="h-3 w-3" />
                          Process
                        </button>
                      )}
                      {rx.prescriptionStatus === 'Processing' && (
                        <button
                          onClick={() => updatePrescriptionStatus(rx.id, 'Ready')}
                          className="px-2.5 py-1 bg-cyan-50 hover:bg-cyan-100 text-cyan-700 font-bold rounded-lg transition-colors flex items-center gap-1"
                        >
                          <Loader className="h-3 w-3 animate-spin" />
                          Ready
                        </button>
                      )}
                      {rx.prescriptionStatus === 'Ready' && (
                        <button
                          onClick={() => updatePrescriptionStatus(rx.id, 'Dispensed')}
                          className="px-2.5 py-1 bg-cyan-50 hover:bg-cyan-100 text-cyan-700 font-bold rounded-lg transition-colors flex items-center gap-1"
                        >
                          <CheckCircle2 className="h-3 w-3" />
                          Dispense
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Prescription Details Modal */}
      {selectedRx && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-lg border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-800">Prescription Voucher #{selectedRx.id}</h3>
              <button 
                onClick={() => setSelectedRx(null)}
                className="p-1 hover:bg-slate-200 rounded-lg text-slate-400 hover:text-slate-600 transition-colors"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <div className="p-6 space-y-5 text-xs text-slate-700">
              
              {/* Demographics */}
              <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100">
                <div className="flex items-center gap-2">
                  <UserRound className="h-4 w-4 text-slate-400" />
                  <div>
                    <p className="text-[10px] text-slate-400 uppercase tracking-wider">Patient Name</p>
                    <p className="font-bold text-slate-800">{selectedRx.patientName}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-slate-400" />
                  <div>
                    <p className="text-[10px] text-slate-400 uppercase tracking-wider">Doctor & Date</p>
                    <p className="font-bold text-slate-800">{selectedRx.doctorName} • {selectedRx.date}</p>
                  </div>
                </div>
              </div>

              {/* Consultation Notes */}
              <div className="space-y-2">
                <h4 className="font-semibold text-slate-900">Clinical SOAP notes summary:</h4>
                <div className="p-4 bg-slate-50/50 border border-slate-100 rounded-xl leading-relaxed whitespace-pre-line text-slate-600 font-medium">
                  {selectedRx.notes || 'No SOAP notes logged.'}
                </div>
              </div>

              {/* Parsed Treatment details */}
              <div className="space-y-2">
                <h4 className="font-semibold text-slate-900">Prescribed Medicine Plan (P):</h4>
                <div className="p-3 bg-cyan-50/20 border border-cyan-100/50 rounded-xl text-cyan-900 flex items-center justify-between">
                  <div>
                    <p className="font-bold">
                      {selectedRx.notes?.split('P:')[1] || 'Standard dosage advice'}
                    </p>
                    <p className="text-[10px] text-cyan-600 mt-0.5">Dispensing will automatically adjust matching inventory stock levels.</p>
                  </div>
                </div>
              </div>

            </div>

            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">
              <button
                onClick={() => setSelectedRx(null)}
                className="px-4 py-2 border border-slate-200 rounded-xl font-bold hover:bg-slate-100 transition-all text-slate-600"
              >
                Close Window
              </button>
              {selectedRx.prescriptionStatus !== 'Dispensed' && (
                <button
                  onClick={() => {
                    const nextStatusMap = {
                      'Pending': 'Processing',
                      'Processing': 'Ready',
                      'Ready': 'Dispensed'
                    };
                    const current = selectedRx.prescriptionStatus || 'Pending';
                    const next = (nextStatusMap as any)[current] || 'Dispensed';
                    updatePrescriptionStatus(selectedRx.id, next);
                    setSelectedRx(null);
                  }}
                  className="px-4 py-2 bg-cyan-700 hover:bg-cyan-800 text-white font-bold rounded-xl transition-all shadow-xs"
                >
                  Proceed Fulfill
                </button>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
