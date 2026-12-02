import React, { useState } from 'react';
import { useMockData } from '../../context/MockDataContext';
import { Search, FileText, UserRound } from 'lucide-react';

export const PharmacistPatients: React.FC = () => {
  const { patients, appointments } = useMockData();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);

  const filteredPatients = patients.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.phone.includes(searchTerm)
  );

  const selectedPatient = patients.find(p => p.id === selectedPatientId);

  // Parse patient's medication history from checked out appointments notes
  const patientApts = appointments.filter(apt => 
    apt.patientName === selectedPatient?.name && 
    apt.status === 'Checked Out' &&
    apt.notes
  );

  const parsedMedicines = patientApts.map(apt => {
    // Attempt to extract P: plan prescription details
    const notesStr = apt.notes || '';
    const treatmentPlan = notesStr.includes('P:') ? notesStr.split('P:')[1].trim() : notesStr;
    return {
      date: apt.date,
      prescribedBy: apt.doctorName,
      details: treatmentPlan
    };
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* Patient Directory List */}
      <div className="bg-white border border-slate-200/60 rounded-2xl shadow-xs p-6 space-y-4 lg:col-span-1 h-[calc(100vh-12rem)] flex flex-col">
        <div>
          <h2 className="text-base font-bold text-slate-900">Patients Register</h2>
          <p className="text-xs text-slate-500">Select a patient profile to access historic medication summaries.</p>
        </div>

        {/* Search */}
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search className="h-4 w-4" />
          </div>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search patients directory..."
            className="w-full pl-9 pr-4 py-2.5 border border-slate-200 rounded-xl text-xs"
          />
        </div>

        {/* Scrollable List */}
        <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
          {filteredPatients.map((pat) => (
            <button
              key={pat.id}
              onClick={() => setSelectedPatientId(pat.id)}
              className={`w-full flex items-center gap-3 p-3 rounded-xl border text-left transition-all ${
                selectedPatientId === pat.id
                  ? 'bg-cyan-50/50 border-cyan-250 text-cyan-950 font-semibold'
                  : 'bg-white border-slate-100 hover:bg-slate-50/50'
              }`}
            >
              <div className={`h-8 w-8 rounded-lg flex items-center justify-center font-bold text-xs uppercase ${
                selectedPatientId === pat.id 
                  ? 'bg-cyan-700 text-white shadow-sm' 
                  : 'bg-slate-100 text-slate-500'
              }`}>
                {pat.name.charAt(0)}
              </div>
              <div className="truncate">
                <p className="text-xs font-bold text-slate-800">{pat.name}</p>
                <p className="text-[10px] text-slate-400 truncate">{pat.phone} • {pat.age}y/o</p>
              </div>
            </button>
          ))}
          {filteredPatients.length === 0 && (
            <div className="text-center py-12 text-slate-400 text-xs">
              No patient profiles match the query.
            </div>
          )}
        </div>
      </div>

      {/* Medication Log History */}
      <div className="bg-white border border-slate-200/60 rounded-2xl shadow-xs p-6 lg:col-span-2 space-y-4">
        {selectedPatient ? (
          <div className="space-y-6">
            
            {/* Header info */}
            <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
              <div className="h-12 w-12 rounded-xl bg-cyan-50 text-cyan-700 flex items-center justify-center font-bold text-lg uppercase shadow-xs">
                {selectedPatient.name.charAt(0)}
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-sm">{selectedPatient.name}</h3>
                <p className="text-xs text-slate-500">Gender: {selectedPatient.gender} • Age: {selectedPatient.age} years • Contact: {selectedPatient.phone}</p>
              </div>
            </div>

            {/* Meds List */}
            <div className="space-y-4">
              <h4 className="font-bold text-slate-800 text-xs">Medication Intake History</h4>
              
              {parsedMedicines.length === 0 ? (
                <div className="text-center py-20 text-slate-400 text-xs border border-dashed border-slate-200 rounded-2xl">
                  No active medication records mapped for this patient. Dispensed consultations will auto-appear.
                </div>
              ) : (
                <div className="space-y-3.5">
                  {parsedMedicines.map((m, idx) => (
                    <div 
                      key={idx}
                      className="p-4 bg-slate-50 border border-slate-100 rounded-2xl space-y-2 relative"
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex items-center gap-2">
                          <FileText className="h-4 w-4 text-cyan-600" />
                          <span className="text-xs font-bold text-slate-800">Prescription Record</span>
                        </div>
                        <span className="text-[10px] text-slate-400 font-semibold">{m.date}</span>
                      </div>
                      <p className="text-xs text-slate-600 font-medium leading-relaxed bg-white p-3 rounded-xl border border-slate-100/50">
                        {m.details}
                      </p>
                      <p className="text-[10px] text-slate-400">
                        Issued by: <strong className="text-slate-600">{m.prescribedBy}</strong>
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-center py-20 space-y-3 text-slate-400">
            <UserRound className="h-10 w-10 text-slate-300 stroke-1" />
            <div>
              <p className="text-xs font-semibold">Select a Patient</p>
              <p className="text-[10px] max-w-[240px] mt-0.5">Pick a profile from the left sidebar register list to query historic pharmacy dispatches.</p>
            </div>
          </div>
        )}
      </div>

    </div>
  );
};
