import React from 'react';
import { useMockData } from '../../context/MockDataContext';
import { FileText, Calendar, User, Shield } from 'lucide-react';

export const MedicalRecords: React.FC = () => {
  const { currentUser, patients, appointments } = useMockData();

  // Find active patient profile
  const patientProfile = patients.find(p => p.userId === currentUser?.id);
  const patientId = patientProfile?.id || 'pat_demo';

  // Get completed consultations
  const completedApts = appointments.filter(a => a.patientId === patientId && a.status === 'Checked Out');

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      
      {/* Disclaimer */}
      <div className="flex gap-2.5 p-3.5 bg-slate-100 border border-slate-200 rounded-2xl text-xs text-slate-500">
        <Shield className="h-4.5 w-4.5 text-slate-400 shrink-0" />
        <span>Confidential Medical Records. ABDM health locker integrated simulation. Under Indian DPDP Act 2023 guidelines, access logs are fully audited.</span>
      </div>

      {/* Main Records Section */}
      <div className="space-y-4">
        <h2 className="text-sm font-bold text-slate-900">Your Consultations Log ({completedApts.length})</h2>

        {completedApts.length === 0 ? (
          <div className="py-16 text-center bg-white border border-slate-200/50 rounded-2xl flex flex-col items-center justify-center p-4">
            <FileText className="h-10 w-10 text-slate-300 mb-2" />
            <p className="text-xs font-semibold text-slate-500">No medical consultation records found.</p>
            <p className="text-[10px] text-slate-400 mt-1">Once a doctor checks you out and files SOAP notes, it will appear here.</p>
          </div>
        ) : (
          completedApts.map((apt) => {
            // Split mock SOAP notes if structured, or display fallback
            const hasSOAP = apt.notes && apt.notes.includes('S:') && apt.notes.includes('O:');
            let s = apt.notes || '';
            let o = '';
            let a = '';
            let p = '';

            if (hasSOAP && apt.notes) {
              const sParts = apt.notes.split('S:');
              const oParts = sParts[1]?.split('O:') || [];
              const aParts = oParts[1]?.split('A:') || [];
              const pParts = aParts[1]?.split('P:') || [];

              s = oParts[0]?.trim() || '';
              o = aParts[0]?.trim() || '';
              a = pParts[0]?.trim() || '';
              p = pParts[1]?.trim() || '';
            }

            return (
              <div key={apt.id} className="bg-white border border-slate-200/50 rounded-2xl shadow-sm overflow-hidden hover:border-slate-300 transition-all">
                
                {/* Header */}
                <div className="bg-slate-50 border-b border-slate-100 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-cyan-50 text-brand-primary rounded-xl">
                      <FileText className="h-4.5 w-4.5" />
                    </div>
                    <div>
                      <h3 className="text-xs font-bold text-slate-900">{apt.specialty} Consultation</h3>
                      <div className="flex items-center gap-3 mt-0.5 text-[10px] text-slate-400 font-semibold">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5" />
                          {apt.date}
                        </span>
                        <span className="flex items-center gap-1">
                          <User className="h-3.5 w-3.5" />
                          {apt.doctorName}
                        </span>
                      </div>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 bg-green-50 text-brand-success text-[10px] font-extrabold rounded-full border border-green-100 self-start sm:self-center">
                    Prescription Ready
                  </span>
                </div>

                {/* Body (Notes) */}
                <div className="p-5 space-y-4">
                  {hasSOAP ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                      
                      <div className="space-y-3">
                        <div className="p-3 bg-slate-50 rounded-xl border border-slate-100/50">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Subjective (Symptoms)</span>
                          <p className="text-slate-700 font-semibold leading-relaxed">{s}</p>
                        </div>
                        <div className="p-3 bg-slate-50 rounded-xl border border-slate-100/50">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Objective (Vitals & Exams)</span>
                          <p className="text-slate-700 font-semibold leading-relaxed">{o}</p>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <div className="p-3 bg-slate-50 rounded-xl border border-slate-100/50">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Clinical Assessment</span>
                          <p className="text-slate-700 font-semibold leading-relaxed">{a}</p>
                        </div>
                        <div className="p-3 bg-cyan-50/20 rounded-xl border border-cyan-100/50">
                          <span className="text-[10px] font-bold text-brand-primary uppercase tracking-wider block mb-1">Treatment Plan & Prescription</span>
                          <p className="text-brand-primary font-bold leading-relaxed">{p}</p>
                        </div>
                      </div>

                    </div>
                  ) : (
                    <div className="text-xs">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Consultation Summary Notes</span>
                      <p className="text-slate-700 font-semibold leading-relaxed p-3 bg-slate-50 rounded-xl border border-slate-100">{s || 'No detailed clinical notes provided.'}</p>
                    </div>
                  )}
                </div>

              </div>
            );
          })
        )}
      </div>

    </div>
  );
};
