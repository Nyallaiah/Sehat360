import React, { useState } from 'react';
import { useMockData } from '../../context/MockDataContext';
import { IVRCallModal, type IVRCallData } from '../../components/shared/IVRCallModal';
import { 
  PhoneCall, 
  Globe, 
  CheckCircle2, 
  Plus, 
  Pill, 
  Phone, 
  Languages, 
  Sparkles, 
  UserCheck 
} from 'lucide-react';

interface IVRScheduleItem {
  id: string;
  patientName: string;
  patientPhone: string;
  medicineName: string;
  dosage: string;
  timeSlot: string;
  langPref: 'en' | 'te';
  status: 'Scheduled' | 'Confirmed Taken' | 'Snoozed' | 'Missed';
  lastCallTime?: string;
}

export const IVRReminders: React.FC = () => {
  const { currentUser } = useMockData();

  // Active IVR Call Modal state
  const [isCallOpen, setIsCallOpen] = useState(false);
  const [activeCallData, setActiveCallData] = useState<IVRCallData | null>(null);

  // Initial Scheduled IVR Call Demos
  const [schedules, setSchedules] = useState<IVRScheduleItem[]>([
    {
      id: 'ivr_1',
      patientName: 'Aarav Sharma',
      patientPhone: '+91 98765 43210',
      medicineName: 'Paracetamol 500mg',
      dosage: '1 Tablet after lunch',
      timeSlot: '02:00 PM',
      langPref: 'te', // Telugu
      status: 'Scheduled'
    },
    {
      id: 'ivr_2',
      patientName: 'Diya Patel',
      patientPhone: '+91 99887 76655',
      medicineName: 'Metformin 500mg',
      dosage: '1 Tablet morning',
      timeSlot: '08:00 AM',
      langPref: 'en', // English
      status: 'Confirmed Taken',
      lastCallTime: 'Today at 08:02 AM'
    },
    {
      id: 'ivr_3',
      patientName: 'Kabir Gupta',
      patientPhone: '+91 97766 55443',
      medicineName: 'Atorvastatin 10mg',
      dosage: '1 Tablet at bedtime',
      timeSlot: '09:00 PM',
      langPref: 'te', // Telugu
      status: 'Snoozed',
      lastCallTime: 'Yesterday at 09:15 PM'
    }
  ]);

  // Form State for new schedule
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [patientName, setPatientName] = useState(currentUser?.email.split('@')[0] || 'Aarav Sharma');
  const [patientPhone, setPatientPhone] = useState('+91 98765 43210');
  const [medicineName, setMedicineName] = useState('Paracetamol 500mg');
  const [dosage, setDosage] = useState('1 Tablet after food');
  const [timeSlot, setTimeSlot] = useState('02:00 PM');
  const [langPref, setLangPref] = useState<'en' | 'te'>('te');

  // Toast
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  const handleStartIVRCall = (schedule: IVRScheduleItem) => {
    setActiveCallData({
      patientName: schedule.patientName,
      patientPhone: schedule.patientPhone,
      medicineName: schedule.medicineName,
      dosage: schedule.dosage,
      timeSlot: schedule.timeSlot
    });
    setIsCallOpen(true);
  };

  const handleCallCompleted = (status: 'taken' | 'snoozed' | 'transferred' | 'missed') => {
    if (activeCallData) {
      setSchedules(prev => prev.map(s => {
        if (s.patientName === activeCallData.patientName && s.medicineName === activeCallData.medicineName) {
          return {
            ...s,
            status: status === 'taken' ? 'Confirmed Taken' : status === 'snoozed' ? 'Snoozed' : 'Scheduled',
            lastCallTime: `Today at ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
          };
        }
        return s;
      }));

      if (status === 'taken') showToast(`IVR confirmed: Tablet taken by ${activeCallData.patientName}`);
      else if (status === 'snoozed') showToast(`IVR snoozed: Reminder rescheduled in 15 mins for ${activeCallData.patientName}`);
      else if (status === 'transferred') showToast(`Call transferred to helpline for ${activeCallData.patientName}`);
    }
  };

  const handleCreateSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    const newItem: IVRScheduleItem = {
      id: `ivr_${Date.now()}`,
      patientName,
      patientPhone,
      medicineName,
      dosage,
      timeSlot,
      langPref,
      status: 'Scheduled'
    };
    setSchedules([newItem, ...schedules]);
    setIsFormOpen(false);
    showToast(`New IVR Call reminder scheduled for ${patientName}!`);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      
      {/* Toast */}
      {toastMsg && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 p-4 bg-slate-900 text-white rounded-2xl shadow-xl border border-slate-700 animate-in fade-in slide-in-from-bottom-5 duration-300">
          <UserCheck className="h-5 w-5 text-brand-success shrink-0" />
          <span className="text-xs font-bold">{toastMsg}</span>
        </div>
      )}

      {/* Header Panel */}
      <div className="bg-white border border-slate-200/60 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 bg-cyan-50 text-brand-primary rounded-xl border border-cyan-100">
              <PhoneCall className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-slate-900">Automated IVR Call System</h2>
                <span className="px-2.5 py-0.5 bg-cyan-100 text-brand-primary rounded-full text-[10px] font-extrabold uppercase tracking-wider flex items-center gap-1">
                  <Languages className="h-3 w-3" /> English & తెలుగు
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Automated voice call reminders sent to patients: <span className="font-bold text-slate-800">"This is time to take your tablet. Have you taken it?"</span>
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsFormOpen(true)}
            className="px-4 py-2.5 bg-brand-primary hover:bg-cyan-800 text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 shadow-sm"
          >
            <Plus className="h-4 w-4" />
            Schedule IVR Call
          </button>
        </div>
      </div>

      {/* Feature Highlight Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        
        {/* Card 1: English & Telugu Voice Script */}
        <div className="bg-gradient-to-br from-slate-900 to-slate-950 text-white rounded-2xl p-5 border border-slate-800 space-y-3 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold text-cyan-400 uppercase tracking-wider">Dual Voice Script</span>
            <Globe className="h-4 w-4 text-cyan-400" />
          </div>
          <h3 className="text-sm font-bold text-white">Bilingual IVR Prompt (EN + TE)</h3>
          <p className="text-xs text-slate-300 leading-relaxed italic">
            "నమస్కారం, మీ సేహత్360 ఆటోమేటెడ్ మందుల హెచ్చరిక. మీ మందు వేసుకునే సమయం అయింది. మీరు టాబ్లెట్ వేసుకున్నారా?"
          </p>
          <div className="pt-1 text-[10px] text-slate-400 font-semibold">
            Press 1 = Taken (తీసుకున్నాను) | Press 2 = Snooze (ఆగు) | Press 3 = Doctor Helpline
          </div>
        </div>

        {/* Card 2: Automatic Adherence Verification */}
        <div className="bg-white border border-slate-200/60 rounded-2xl p-5 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold text-emerald-600 uppercase tracking-wider">Smart Adherence</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          <h3 className="text-sm font-bold text-slate-900">Automatic Adherence Logging</h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            When patient confirms taking tablet via DTMF keypad or voice prompt, adherence is instantly updated in medical records & pharmacy.
          </p>
        </div>

        {/* Card 3: Interactive Demo Simulator */}
        <div className="bg-cyan-50/50 border border-cyan-100 rounded-2xl p-5 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold text-brand-primary uppercase tracking-wider">Live Call Simulator</span>
            <Sparkles className="h-4 w-4 text-brand-primary" />
          </div>
          <h3 className="text-sm font-bold text-slate-900">Instant Phone Call Simulator</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Test the live phone call screen with speech synthesis audio in English or Telugu using any sample schedule below.
          </p>
        </div>

      </div>

      {/* Scheduled IVR Medication Calls List */}
      <div className="bg-white border border-slate-200/60 rounded-2xl p-6 shadow-sm space-y-4">
        
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Pill className="h-4.5 w-4.5 text-brand-primary" />
              Scheduled IVR Medication Reminders ({schedules.length})
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">Automated outbound phone calls scheduled for daily medication compliance</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {schedules.map((item) => {
            const isTaken = item.status === 'Confirmed Taken';
            const isSnoozed = item.status === 'Snoozed';

            return (
              <div 
                key={item.id} 
                className="bg-white border border-slate-200/70 rounded-2xl p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="text-sm font-extrabold text-slate-900">{item.patientName}</h4>
                      <p className="text-xs text-slate-400 font-mono flex items-center gap-1 mt-0.5">
                        <Phone className="h-3 w-3" /> {item.patientPhone}
                      </p>
                    </div>

                    <span className={`px-2.5 py-1 rounded-full text-[9px] font-black border uppercase tracking-wider ${
                      isTaken 
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                        : isSnoozed 
                        ? 'bg-amber-50 text-amber-700 border-amber-200' 
                        : 'bg-cyan-50 text-brand-primary border-cyan-200'
                    }`}>
                      {item.status}
                    </span>
                  </div>

                  {/* Tablet Info */}
                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/70 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-slate-400 uppercase">Medication</span>
                      <span className="text-[10px] font-bold text-brand-primary bg-white border border-slate-200 px-2 py-0.5 rounded">
                        Time: {item.timeSlot}
                      </span>
                    </div>
                    <p className="font-extrabold text-slate-900 text-xs">{item.medicineName}</p>
                    <p className="text-slate-500 font-medium text-[11px]">{item.dosage}</p>
                  </div>

                  {/* Language & Script snippet */}
                  <div className="flex items-center justify-between text-xs pt-1">
                    <span className="text-[11px] font-bold text-slate-500 flex items-center gap-1">
                      <Globe className="h-3.5 w-3.5 text-cyan-600" />
                      Language: <strong className="text-slate-900">{item.langPref === 'te' ? 'తెలుగు (Telugu)' : 'English'}</strong>
                    </span>

                    {item.lastCallTime && (
                      <span className="text-[10px] text-slate-400 font-semibold">{item.lastCallTime}</span>
                    )}
                  </div>
                </div>

                {/* Trigger Demo Call Button */}
                <div className="pt-2 border-t border-slate-100">
                  <button
                    onClick={() => handleStartIVRCall(item)}
                    className="w-full py-2.5 bg-brand-primary hover:bg-cyan-800 text-white rounded-xl text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-2"
                  >
                    <PhoneCall className="h-4 w-4" />
                    Simulate IVR Call Now
                  </button>
                </div>

              </div>
            );
          })}
        </div>

      </div>

      {/* New IVR Schedule Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full shadow-2xl overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-900 text-white">
              <div className="flex items-center gap-2">
                <PhoneCall className="h-5 w-5 text-cyan-400" />
                <h3 className="text-sm font-bold">Schedule IVR Medication Reminder</h3>
              </div>
              <button onClick={() => setIsFormOpen(false)} className="p-1 text-slate-400 hover:text-white">
                <span className="sr-only">Close</span>✕
              </button>
            </div>

            <form onSubmit={handleCreateSchedule} className="p-6 space-y-4 text-xs">
              
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Patient Name</label>
                <input
                  type="text"
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 bg-slate-50 rounded-xl font-bold text-slate-800"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Mobile Number (IVR Dialing)</label>
                <input
                  type="text"
                  value={patientPhone}
                  onChange={(e) => setPatientPhone(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 bg-slate-50 rounded-xl font-bold text-slate-800"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Tablet / Medicine Name</label>
                <input
                  type="text"
                  value={medicineName}
                  onChange={(e) => setMedicineName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 bg-slate-50 rounded-xl font-bold text-slate-800"
                  placeholder="e.g. Paracetamol 500mg, Metformin"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Daily Call Time</label>
                  <select
                    value={timeSlot}
                    onChange={(e) => setTimeSlot(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 bg-slate-50 rounded-xl font-bold text-slate-800"
                  >
                    <option value="08:00 AM">08:00 AM (Morning)</option>
                    <option value="02:00 PM">02:00 PM (Afternoon)</option>
                    <option value="08:00 PM">08:00 PM (Evening)</option>
                    <option value="09:30 PM">09:30 PM (Bedtime)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">IVR Voice Language</label>
                  <select
                    value={langPref}
                    onChange={(e) => setLangPref(e.target.value as any)}
                    className="w-full px-3 py-2 border border-slate-200 bg-slate-50 rounded-xl font-bold text-slate-800"
                  >
                    <option value="te">తెలుగు (Telugu)</option>
                    <option value="en">English</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Dosage Instructions</label>
                <input
                  type="text"
                  value={dosage}
                  onChange={(e) => setDosage(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 bg-slate-50 rounded-xl font-bold text-slate-800"
                  placeholder="e.g. 1 Tablet after meal"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="px-4 py-2 border border-slate-200 hover:bg-slate-50 rounded-xl font-bold text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-brand-primary hover:bg-cyan-800 text-white rounded-xl font-bold flex items-center gap-1.5 shadow-sm"
                >
                  <PhoneCall className="h-4 w-4" />
                  Save IVR Schedule
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* Bilingual IVR Call Phone Modal */}
      <IVRCallModal
        isOpen={isCallOpen}
        onClose={() => setIsCallOpen(false)}
        callData={activeCallData}
        onCallCompleted={handleCallCompleted}
      />

    </div>
  );
};
