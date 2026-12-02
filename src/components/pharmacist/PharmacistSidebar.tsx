import React from 'react';
import { Activity, LayoutDashboard, ClipboardCheck, Package, ShoppingBag, Users, BarChart3, LogOut, X } from 'lucide-react';
import { useMockData } from '../../context/MockDataContext';

interface PharmacistSidebarProps {
  currentPage: string;
  onNavigate: (page: string) => void;
  isOpen: boolean;
  onClose: () => void;
}

export const PharmacistSidebar: React.FC<PharmacistSidebarProps> = ({ currentPage, onNavigate, isOpen, onClose }) => {
  const { logout } = useMockData();

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'prescriptions', label: 'Prescriptions', icon: ClipboardCheck },
    { id: 'inventory', label: 'Inventory Manager', icon: Package },
    { id: 'orders', label: 'Orders Register', icon: ShoppingBag },
    { id: 'patients', label: 'Medication History', icon: Users },
    { id: 'reports', label: 'Financial Reports', icon: BarChart3 }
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

      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 text-white flex flex-col justify-between shrink-0 h-screen transition-transform duration-300 md:translate-x-0 md:relative ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        
        {/* Brand Header */}
        <div>
          <div className="h-16 flex items-center justify-between px-6 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-cyan-700 rounded-lg text-white">
                <Activity className="h-5 w-5" />
              </div>
              <span className="font-bold text-lg tracking-tight">Sehat360 Pharmacy</span>
            </div>
            <button 
              onClick={onClose}
              className="md:hidden p-1.5 hover:bg-slate-800 rounded-xl transition-colors text-slate-400 hover:text-white border border-slate-800"
              title="Close Menu"
            >
              <X className="h-4.5 w-4.5" />
            </button>
          </div>

          {/* Menu Navigation */}
          <nav className="p-4 space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onNavigate(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-semibold rounded-xl transition-all ${
                    isActive
                      ? 'bg-cyan-700 text-white shadow-sm'
                      : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
                  }`}
                >
                  <Icon className={`h-5 w-5 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Footer Info */}
        <div className="p-4 border-t border-slate-800">
          <button
            onClick={() => {
              logout();
              window.location.reload();
            }}
            className="w-full flex items-center gap-3 px-4 py-3 text-sm font-semibold rounded-xl text-red-400 hover:bg-red-950/30 hover:text-red-300 transition-all"
          >
            <LogOut className="h-5 w-5" />
            Sign Out
          </button>
        </div>

      </aside>
    </>
  );
};
