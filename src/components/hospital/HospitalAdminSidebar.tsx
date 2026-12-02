import React from 'react';
import { 
  Building2, 
  Activity, 
  Users, 
  UsersRound, 
  Calendar, 
  Pill, 
  Edit3, 
  LogOut, 
  X,
  ShieldCheck
} from 'lucide-react';
import { useMockData } from '../../context/MockDataContext';

interface HospitalAdminSidebarProps {
  currentTab: string;
  onTabChange: (tab: string) => void;
  isOpen: boolean;
  onClose: () => void;
}

export const HospitalAdminSidebar: React.FC<HospitalAdminSidebarProps> = ({
  currentTab,
  onTabChange,
  isOpen,
  onClose
}) => {
  const { currentUser, hospitals, logout } = useMockData();

  const assignedHospital = hospitals.find(h => h.id === currentUser?.hospitalId) || hospitals[0];

  const menuItems = [
    { id: 'overview', label: 'Command Overview', icon: Activity },
    { id: 'patients', label: 'Patients Register', icon: Users },
    { id: 'doctors', label: 'Medical Staff Roster', icon: UsersRound },
    { id: 'appointments', label: 'Appointments & Triage', icon: Calendar },
    { id: 'pharmacy', label: 'Hospital Pharmacy', icon: Pill },
    { id: 'settings', label: 'Facility Profile & Settings', icon: Edit3 }
  ];

  return (
    <>
      {/* Mobile Backdrop overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 md:hidden animate-in fade-in duration-200"
          onClick={onClose}
        />
      )}

      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-slate-950 text-white flex flex-col justify-between shrink-0 h-screen transition-transform duration-300 md:translate-x-0 md:relative border-r border-slate-800/80 ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        
        {/* Brand Header */}
        <div>
          <div className="h-16 flex items-center justify-between px-6 border-b border-slate-800/80">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-cyan-600 rounded-xl text-white shadow-md shadow-cyan-600/30">
                <Building2 className="h-5 w-5" />
              </div>
              <div>
                <span className="font-extrabold text-sm tracking-tight text-white block leading-none">Hospital Admin</span>
                <span className="text-[10px] text-cyan-400 font-bold uppercase tracking-wider block mt-1">Sehat360 Portal</span>
              </div>
            </div>
            <button 
              onClick={onClose}
              className="md:hidden p-1.5 hover:bg-slate-800 rounded-xl text-slate-400 hover:text-white border border-slate-800"
            >
              <X className="h-4.5 w-4.5" />
            </button>
          </div>

          {/* Logged Hospital Info Card */}
          <div className="p-4 mx-3 my-3 bg-slate-900 rounded-2xl border border-slate-800/80 space-y-1">
            <div className="flex items-center gap-1.5 text-cyan-400 font-bold text-[10px] uppercase tracking-wider">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Assigned Facility</span>
            </div>
            <h4 className="font-extrabold text-xs text-white truncate">{assignedHospital?.name || 'City Hospital Mumbai'}</h4>
            <p className="text-[10px] text-slate-400 flex items-center gap-1">
              <span>{assignedHospital?.city || 'Mumbai'}</span>
              <span>•</span>
              <span className="text-emerald-400 font-bold">{assignedHospital?.status || 'Active'}</span>
            </p>
          </div>

          {/* Menu Navigation */}
          <nav className="px-3 space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onTabChange(item.id);
                    onClose();
                  }}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-xs font-bold rounded-xl transition-all ${
                    isActive
                      ? 'bg-cyan-700 text-white shadow-md shadow-cyan-700/20'
                      : 'text-slate-400 hover:bg-slate-900 hover:text-slate-100'
                  }`}
                >
                  <Icon className={`h-4.5 w-4.5 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Footer Info & Logout */}
        <div className="p-4 border-t border-slate-800/80 space-y-3">
          <div className="flex items-center gap-2 px-2 text-xs">
            <div className="h-7 w-7 bg-cyan-900 text-cyan-200 font-bold rounded-full flex items-center justify-center text-xs">
              {currentUser?.email.charAt(0).toUpperCase()}
            </div>
            <div className="truncate">
              <div className="font-bold text-white text-[11px] truncate">{currentUser?.email}</div>
              <div className="text-[9px] text-slate-400 uppercase font-semibold">Hospital Admin</div>
            </div>
          </div>

          <button
            onClick={() => {
              logout();
              window.location.reload();
            }}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-bold rounded-xl text-red-400 hover:bg-red-950/40 hover:text-red-300 border border-red-900/30 transition-all"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>

      </aside>
    </>
  );
};
