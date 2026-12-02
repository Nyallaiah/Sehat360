import React, { useState, useEffect } from 'react';
import { useMockData } from '../../context/MockDataContext';
import { User, Phone, Mail, CheckCircle2, ShieldCheck } from 'lucide-react';

export const PatientProfile: React.FC = () => {
  const { currentUser, patients, updatePatientProfile } = useMockData();

  // Find active patient profile
  const patientProfile = patients.find(p => p.userId === currentUser?.id);
  const patientId = patientProfile?.id || 'pat_demo';

  // Form States
  const [name, setName] = useState(patientProfile?.name || '');
  const [email, setEmail] = useState(patientProfile?.email || '');
  const [age, setAge] = useState(patientProfile?.age?.toString() || '');
  const [gender, setGender] = useState(patientProfile?.gender || 'Male');
  const [phone, setPhone] = useState(patientProfile?.phone || '');
  
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // Sync profile details if they load late
  useEffect(() => {
    if (patientProfile) {
      setName(patientProfile.name);
      setEmail(patientProfile.email);
      setAge(patientProfile.age.toString());
      setGender(patientProfile.gender);
      setPhone(patientProfile.phone);
    }
  }, [patientProfile]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();

    if (!name || !email || !age || !phone) {
      alert('Please fill in all details.');
      return;
    }

    if (isNaN(Number(age)) || Number(age) <= 0) {
      alert('Please enter a valid age.');
      return;
    }

    updatePatientProfile(patientId, name, Number(age), gender, phone, email);
    setToastMessage('Profile details updated successfully!');
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      
      {/* Toast Notification */}
      {showToast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 p-4 bg-slate-900 text-white rounded-2xl shadow-xl animate-in fade-in slide-in-from-bottom-5 duration-300">
          <CheckCircle2 className="h-5 w-5 text-brand-success shrink-0" />
          <span className="text-xs font-bold">{toastMessage}</span>
        </div>
      )}

      {/* Profile Card Header */}
      <div className="bg-white border border-slate-200/50 rounded-2xl p-6 shadow-sm flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
        <div className="h-16 w-16 bg-cyan-700 text-white flex items-center justify-center font-bold text-2xl rounded-2xl shadow-inner">
          {name.charAt(0)}
        </div>
        <div className="space-y-1">
          <h2 className="text-base font-bold text-slate-900">{name || 'Loading Name...'}</h2>
          <div className="flex flex-wrap justify-center sm:justify-start items-center gap-3 text-xs text-slate-400 font-semibold">
            <span>Patient ID: {patientId}</span>
            <span>•</span>
            <span>{gender}, {age} Years</span>
          </div>
        </div>
      </div>

      {/* Profile Form */}
      <div className="bg-white border border-slate-200/50 rounded-2xl p-6 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-slate-900">Demographic Information</h3>
        <form onSubmit={handleSave} className="space-y-4">
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Full Name</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <User className="h-4 w-4" />
                </div>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="block w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-1 focus:ring-brand-primary focus:outline-none font-semibold text-slate-800"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Email Address</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Mail className="h-4 w-4" />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-1 focus:ring-brand-primary focus:outline-none font-semibold text-slate-800"
                  required
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Age</label>
              <input
                type="number"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                className="block w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-1 focus:ring-brand-primary focus:outline-none font-semibold text-slate-800"
                required
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Gender</label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="block w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-1 focus:ring-brand-primary focus:outline-none font-semibold text-slate-800"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Phone Number</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Phone className="h-4 w-4" />
                </div>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="block w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-1 focus:ring-brand-primary focus:outline-none font-semibold text-slate-800"
                  required
                />
              </div>
            </div>
          </div>

          {/* Privacy Check */}
          <div className="flex gap-2.5 p-3.5 bg-slate-50 rounded-xl border border-slate-100/50 text-[10px] text-slate-500 font-semibold">
            <ShieldCheck className="h-5 w-5 text-brand-success shrink-0" />
            <div>
              <p className="font-bold text-slate-700">DPDP Consent Confirmed</p>
              <p className="text-[9px] text-slate-400 mt-0.5">Your profile details are managed according to consent specifications. You can withdraw access logs requests at any time.</p>
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 bg-brand-primary hover:bg-cyan-800 text-white font-bold rounded-xl text-xs transition-colors shadow-sm"
          >
            Save Profile Updates
          </button>
        </form>
      </div>

    </div>
  );
};
