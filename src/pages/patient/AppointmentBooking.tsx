import React, { useState, useEffect } from 'react';
import { useMockData } from '../../context/MockDataContext';
import { Calendar, User, Phone, Brain, CheckCircle, Trash2, Clock, CalendarDays } from 'lucide-react';

interface AppointmentBookingProps {
  prefilledSpecialty?: string;
  prefilledUrgency?: 'Critical' | 'High' | 'Medium' | 'Low';
}

export const AppointmentBooking: React.FC<AppointmentBookingProps> = ({
  prefilledSpecialty = '',
  prefilledUrgency = 'Low'
}) => {
  const { currentUser, patients, doctors, appointments, hospitals, bookAppointment, cancelAppointment } = useMockData();

  // Find active patient profile
  const patientProfile = patients.find(p => p.userId === currentUser?.id);
  const patientId = patientProfile?.id || 'pat_demo';

  // Get records linked to patient
  const myAppointments = appointments.filter(a => a.patientId === patientId);

  // Form States
  const [name, setName] = useState(patientProfile?.name || '');
  const [phone, setPhone] = useState(patientProfile?.phone || '');
  const [hospitalId, setHospitalId] = useState<string>(hospitals[0]?.id || 'hosp_1');
  const [specialty, setSpecialty] = useState(prefilledSpecialty || 'General Medicine');
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('10:00 AM');
  
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // Specialties list
  const specialtiesList = [
    'General Medicine', 'Cardiology', 'Pulmonology', 'Pediatrics',
    'Orthopedics', 'Neurology', 'Dermatology', 'Gynecology'
  ];

  // Doctors filtered by selected specialty (and hospital if available)
  const filteredDoctors = doctors.filter(d => 
    d.specialty === specialty && (!d.hospitalId || d.hospitalId === hospitalId)
  ).length > 0 
    ? doctors.filter(d => d.specialty === specialty && (!d.hospitalId || d.hospitalId === hospitalId))
    : doctors.filter(d => d.specialty === specialty);

  // Reset selected doctor when specialty or hospital changes
  useEffect(() => {
    if (filteredDoctors.length > 0) {
      setDoctorId(filteredDoctors[0].id);
    } else {
      setDoctorId('');
    }
  }, [specialty, hospitalId, doctors]);

  // Sync profile details if they load late
  useEffect(() => {
    if (patientProfile) {
      setName(patientProfile.name);
      setPhone(patientProfile.phone);
    }
  }, [patientProfile]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!name || !phone || !doctorId || !date || !time) {
      alert('Please fill in all details.');
      return;
    }

    const selectedDoc = doctors.find(d => d.id === doctorId);

    // Book appointment in context
    bookAppointment({
      patientId,
      doctorId,
      patientName: name,
      mobileNumber: phone,
      specialty,
      date,
      time,
      triageUrgency: prefilledUrgency,
      doctorName: selectedDoc ? selectedDoc.name : 'Doctor',
      hospitalId: hospitalId || selectedDoc?.hospitalId || 'hosp_1'
    });

    // Reset inputs, show toast
    setDate('');
    setToastMessage('Appointment scheduled successfully!');
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  const handleCancel = (id: string) => {
    if (window.confirm('Are you sure you want to cancel this appointment?')) {
      cancelAppointment(id);
      setToastMessage('Appointment cancelled.');
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      
      {/* Toast Notification */}
      {showToast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 p-4 bg-slate-900 text-white rounded-2xl shadow-xl animate-in fade-in slide-in-from-bottom-5 duration-300">
          <CheckCircle className="h-5 w-5 text-brand-success shrink-0" />
          <span className="text-xs font-bold">{toastMessage}</span>
        </div>
      )}

      {/* Intro info */}
      {prefilledSpecialty && (
        <div className="p-4 bg-cyan-50 border border-cyan-200 rounded-2xl flex items-center gap-3">
          <Brain className="h-5 w-5 text-brand-primary shrink-0 animate-bounce" />
          <div className="text-xs font-semibold text-cyan-900">
            AI Directed: Prefilled <strong>{prefilledSpecialty}</strong> department based on symptoms assessment. Urgency score: <strong>{prefilledUrgency}</strong>.
          </div>
        </div>
      )}

      {/* Dual Panel grid */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        
        {/* Form Panel */}
        <div className="lg:col-span-2 bg-white border border-slate-200/50 rounded-2xl p-6 shadow-sm space-y-4 h-fit">
          <h2 className="text-sm font-bold text-slate-900">Book New Consultation</h2>
          <form onSubmit={handleSubmit} className="space-y-3">
            
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Patient Name</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <User className="h-4 w-4" />
                </div>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="block w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-1 focus:ring-brand-primary focus:outline-none font-semibold text-slate-800"
                  placeholder="Patient Full Name"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Mobile Number</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Phone className="h-4 w-4" />
                </div>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="block w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-1 focus:ring-brand-primary focus:outline-none font-semibold text-slate-800"
                  placeholder="Contact phone"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Hospital Facility</label>
              <select
                value={hospitalId}
                onChange={(e) => setHospitalId(e.target.value)}
                className="block w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-1 focus:ring-brand-primary focus:outline-none font-semibold text-slate-800"
              >
                {hospitals.map(h => (
                  <option key={h.id} value={h.id}>
                    🏥 {h.name} ({h.city})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Specialty</label>
                <select
                  value={specialty}
                  onChange={(e) => setSpecialty(e.target.value)}
                  className="block w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-1 focus:ring-brand-primary focus:outline-none font-semibold text-slate-800"
                >
                  {specialtiesList.map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Doctor</label>
                <select
                  value={doctorId}
                  onChange={(e) => setDoctorId(e.target.value)}
                  className="block w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-1 focus:ring-brand-primary focus:outline-none font-semibold text-slate-800"
                  required
                >
                  {filteredDoctors.length === 0 ? (
                    <option value="">No specialists found</option>
                  ) : (
                    filteredDoctors.map(d => (
                      <option key={d.id} value={d.id}>{d.name} ({d.status})</option>
                    ))
                  )}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Date</label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="block w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-1 focus:ring-brand-primary focus:outline-none font-semibold text-slate-800"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Preferred Time</label>
                <select
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="block w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-1 focus:ring-brand-primary focus:outline-none font-semibold text-slate-800"
                >
                  <option value="09:00 AM">09:00 AM</option>
                  <option value="09:30 AM">09:30 AM</option>
                  <option value="10:00 AM">10:00 AM</option>
                  <option value="10:30 AM">10:30 AM</option>
                  <option value="11:00 AM">11:00 AM</option>
                  <option value="11:30 AM">11:30 AM</option>
                  <option value="02:00 PM">02:00 PM</option>
                  <option value="02:30 PM">02:30 PM</option>
                  <option value="03:00 PM">03:00 PM</option>
                  <option value="03:30 PM">03:30 PM</option>
                  <option value="04:00 PM">04:00 PM</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-brand-primary hover:bg-cyan-800 text-white font-bold rounded-xl text-xs transition-colors shadow-sm mt-2"
            >
              Book Appointment
            </button>
          </form>
        </div>

        {/* List Panel */}
        <div className="lg:col-span-3 bg-white border border-slate-200/50 rounded-2xl p-6 shadow-sm space-y-4">
          <h2 className="text-sm font-bold text-slate-900">Your Appointment History</h2>
          
          {myAppointments.length === 0 ? (
            <div className="py-12 text-center bg-slate-50 border border-slate-100 rounded-2xl flex flex-col items-center justify-center p-4">
              <Calendar className="h-10 w-10 text-slate-300 mb-2" />
              <p className="text-xs font-semibold text-slate-500">No appointments scheduled.</p>
            </div>
          ) : (
            <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
              {myAppointments.map((apt) => {
                const isConfirmed = apt.status === 'Confirmed';
                const isCancelled = apt.status === 'Cancelled';
                return (
                  <div key={apt.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-slate-50 border border-slate-100 rounded-xl gap-4 hover:border-slate-200 transition-colors">
                    
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-800">{apt.specialty} Consult</span>
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold border ${
                          apt.triageUrgency === 'Critical'
                            ? 'bg-red-50 text-brand-danger border-red-100'
                            : apt.triageUrgency === 'High'
                            ? 'bg-orange-50 text-orange-600 border-orange-100'
                            : apt.triageUrgency === 'Medium'
                            ? 'bg-amber-50 text-brand-warning border-amber-100'
                            : 'bg-green-50 text-brand-success border-green-100'
                        }`}>
                          AI {apt.triageUrgency}
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-slate-500">{apt.doctorName}</p>
                      
                      <div className="flex flex-wrap items-center gap-3 pt-1 text-[10px] text-slate-400">
                        <span className="flex items-center gap-1">
                          <CalendarDays className="h-3.5 w-3.5" />
                          {apt.date}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" />
                          {apt.time}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 self-start sm:self-center">
                      <span className={`px-2.5 py-1 text-[10px] font-extrabold rounded-full border ${
                        isConfirmed 
                          ? 'bg-green-50 text-brand-success border-green-150' 
                          : isCancelled 
                          ? 'bg-red-50 text-brand-danger border-red-150' 
                          : 'bg-slate-100 text-slate-600 border-slate-200'
                      }`}>
                        {apt.status}
                      </span>
                      {isConfirmed && (
                        <button
                          onClick={() => handleCancel(apt.id)}
                          className="p-1.5 hover:bg-red-50 text-slate-400 hover:text-brand-danger rounded-lg transition-colors border border-transparent hover:border-red-100"
                          title="Cancel Appointment"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>

                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>

    </div>
  );
};
