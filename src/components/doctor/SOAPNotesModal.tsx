import React, { useState, useEffect } from 'react';
import type { Appointment, Patient, TriageAssessment } from '../../types';
import { X, ShieldAlert, Save, Clipboard } from 'lucide-react';

interface SOAPNotesModalProps {
  isOpen: boolean;
  onClose: () => void;
  appointment: Appointment | null;
  patient: Patient | null;
  triage: TriageAssessment | null;
  onSave: (notes: string) => void;
}

export const SOAPNotesModal: React.FC<SOAPNotesModalProps> = ({
  isOpen,
  onClose,
  appointment,
  patient,
  triage,
  onSave
}) => {
  const [soapText, setSoapText] = useState('');

  useEffect(() => {
    if (appointment) {
      if (appointment.notes) {
        setSoapText(appointment.notes);
      } else {
        // Prefill default SOAP template
        setSoapText(
          `S: Patient reports: "${triage?.symptoms || 'No symptoms provided'}"\nO: Temp 98.6°F, HR 72 BPM, BP 120/80. Normal cardiovascular profile.\nA: Symptom analysis shows low critical index. Recommended diagnostic check.\nP: Prescribe rest. Antacid or paracetamol if pain persists.`
        );
      }
    }
  }, [appointment, triage]);

  if (!isOpen || !appointment || !patient) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(soapText);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
      
      <div className="bg-white border border-slate-200 rounded-2xl max-w-3xl w-full shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 max-h-[90vh] flex flex-col">
        
        {/* Header */}
        <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-900 text-white shrink-0">
          <div className="flex items-center gap-2">
            <Clipboard className="h-4.5 w-4.5 text-cyan-400" />
            <h3 className="text-sm font-bold">SOAP Consultation: {patient.name}</h3>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-slate-800 rounded-lg transition-colors text-slate-400 hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Container */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          
          {/* Top Panel: Demographic & Vitals Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Demographics & History */}
            <div className="bg-slate-50 p-4 border border-slate-150 rounded-2xl space-y-2 text-xs">
              <h4 className="font-bold text-slate-800 uppercase tracking-wider text-[10px] mb-2 border-b border-slate-200 pb-1">Patient Details</h4>
              <div className="grid grid-cols-2 gap-2 text-slate-600 font-semibold">
                <div>Age / Gender: <span className="text-slate-900 font-bold">{patient.age} / {patient.gender}</span></div>
                <div>Phone: <span className="text-slate-900 font-bold">{patient.phone}</span></div>
                <div className="col-span-2">Email: <span className="text-slate-900 font-bold">{patient.email}</span></div>
                <div className="col-span-2 mt-1">
                  <span className="block text-[10px] text-slate-400 uppercase tracking-wider font-bold">Medical History</span>
                  <span className="text-slate-900 font-bold block bg-white border border-slate-100 p-2 rounded-xl mt-1 leading-relaxed">
                    {patient.medicalHistory || 'None logged.'}
                  </span>
                </div>
              </div>
            </div>

            {/* AI Triage Assessment Details */}
            <div className="bg-cyan-50/20 p-4 border border-cyan-100/50 rounded-2xl space-y-2 text-xs">
              <div className="flex items-center justify-between border-b border-cyan-100 pb-1 mb-2">
                <h4 className="font-bold text-brand-primary uppercase tracking-wider text-[10px]">AI Triage Summary</h4>
                <span className={`px-2 py-0.5 rounded text-[9px] font-extrabold border ${
                  appointment.triageUrgency === 'Critical'
                    ? 'bg-red-50 text-brand-danger border-red-100'
                    : 'bg-green-50 text-brand-success border-green-100'
                }`}>
                  {appointment.triageUrgency} Urgency
                </span>
              </div>
              <div className="space-y-1.5 text-slate-600 font-semibold leading-relaxed">
                <div><span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Symptoms Input:</span> <span className="text-slate-900 font-bold">"{triage?.symptoms || appointment.specialty + ' complaint'}"</span></div>
                <div><span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">AI Reasoning:</span> <span className="text-slate-800 font-medium block mt-0.5">{triage?.reasoning || 'Referred based on clinical specialization.'}</span></div>
                <div><span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Action recommendation:</span> <span className="text-slate-900 font-bold">{triage?.recommendedAction || 'Schedule regular outpatient consult.'}</span></div>
              </div>
            </div>

          </div>

          {/* Warning banner */}
          <div className="flex items-center gap-2.5 p-3 bg-red-50 border border-red-100 rounded-xl text-[10px] text-red-800 font-semibold animate-pulse shrink-0">
            <ShieldAlert className="h-4.5 w-4.5 text-brand-danger shrink-0" />
            <span>Doctor Review Required: Verify the accuracy of AI triage assessments before approving prescriptions. AI is a support tool, you are the clinical authority.</span>
          </div>

          {/* SOAP Input Form */}
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">SOAP Clinical Notes & Prescriptions</label>
              <textarea
                value={soapText}
                onChange={(e) => setSoapText(e.target.value)}
                className="w-full h-44 px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-semibold focus:ring-1 focus:ring-brand-primary focus:outline-none leading-relaxed"
                placeholder="Enter Subjective, Objective, Assessment, and Plan notes..."
                required
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2 shrink-0">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border border-slate-200 hover:bg-slate-50 rounded-xl text-xs font-bold text-slate-600 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-brand-primary hover:bg-cyan-800 text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 shadow-sm"
              >
                <Save className="h-4 w-4" />
                Complete Consultation
              </button>
            </div>
          </form>

        </div>

      </div>
    </div>
  );
};
