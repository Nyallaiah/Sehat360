import React, { useState } from 'react';
import { useMockData } from '../../context/MockDataContext';
import { Bell, LogOut, Shield, ChevronDown, Menu, PhoneCall } from 'lucide-react';
import { IVRCallModal } from './IVRCallModal';

interface HeaderProps {
  title: string;
  onNavigateRole?: (role: 'patient' | 'doctor' | 'admin' | 'pharmacist') => void;
  onToggleSidebar?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ title, onToggleSidebar }) => {
  const { currentUser, notifications, markNotificationRead, clearNotifications, logout } = useMockData();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [showIVRModal, setShowIVRModal] = useState(false);

  const unreadCount = notifications.filter(n => !n.read && n.userId === currentUser?.id).length;
  const userNotifications = notifications.filter(n => n.userId === currentUser?.id);


  return (
    <header className="h-16 border-b border-slate-200 bg-white flex items-center justify-between px-6 sticky top-0 z-40">
      
      {/* Page Title & Hamburger */}
      <div className="flex items-center gap-3">
        {onToggleSidebar && (
          <button
            onClick={onToggleSidebar}
            className="p-1.5 hover:bg-slate-50 rounded-xl md:hidden text-slate-600 focus:outline-none border border-slate-100"
            title="Menu"
          >
            <Menu className="h-4.5 w-4.5" />
          </button>
        )}
        <h1 className="text-sm md:text-lg font-bold text-slate-900 capitalize truncate max-w-[180px] sm:max-w-none">{title}</h1>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-4">
        
        {/* IVR Call System Trigger */}
        <button
          onClick={() => setShowIVRModal(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-brand-primary hover:bg-cyan-800 text-white rounded-xl text-xs font-bold transition-all shadow-xs"
          title="Demo IVR Tablet Reminder Call (English / Telugu)"
        >
          <PhoneCall className="h-3.5 w-3.5 animate-pulse" />
          <span className="hidden sm:inline">IVR Call Demo</span>
        </button>

        {/* Quick Role Switcher (Badge indication) */}
        <div className="hidden md:flex items-center gap-1 bg-slate-100 px-3 py-1 rounded-full border border-slate-200">
          <Shield className="h-3.5 w-3.5 text-slate-500" />
          <span className="text-xs font-semibold text-slate-600 capitalize">Mode: {currentUser?.role}</span>
        </div>

        {/* Notifications Center */}
        <div className="relative">
          <button
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowProfileDropdown(false);
            }}
            className="p-2 hover:bg-slate-50 rounded-xl relative transition-colors text-slate-600 hover:text-slate-800"
          >
            <Bell className="h-5 w-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 h-4 w-4 bg-brand-danger text-white rounded-full flex items-center justify-center text-[9px] font-bold border-2 border-white animate-pulse">
                {unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2.5 w-80 bg-white border border-slate-200 rounded-2xl shadow-lg py-2 z-50 animate-in fade-in slide-in-from-top-3 duration-200">
              <div className="flex items-center justify-between px-4 py-2 border-b border-slate-100">
                <span className="text-xs font-bold text-slate-800">Notifications</span>
                {unreadCount > 0 && (
                  <button
                    onClick={clearNotifications}
                    className="text-[10px] text-brand-secondary hover:underline font-semibold"
                  >
                    Mark all read
                  </button>
                )}
              </div>
              <div className="max-h-64 overflow-y-auto">
                {userNotifications.length === 0 ? (
                  <div className="py-8 text-center text-xs text-slate-400">No notifications yet.</div>
                ) : (
                  userNotifications.map((n) => (
                    <div
                      key={n.id}
                      onClick={() => markNotificationRead(n.id)}
                      className={`px-4 py-3 hover:bg-slate-50 border-b border-slate-100/50 cursor-pointer transition-colors ${
                        !n.read ? 'bg-cyan-50/20' : ''
                      }`}
                    >
                      <div className="flex justify-between items-start gap-1">
                        <span className={`text-xs font-bold ${!n.read ? 'text-brand-primary' : 'text-slate-700'}`}>
                          {n.title}
                        </span>
                        {!n.read && <span className="h-1.5 w-1.5 rounded-full bg-brand-primary shrink-0 mt-1" />}
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-2">{n.message}</p>
                      <span className="text-[9px] text-slate-400 mt-1 block">
                        {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Profile Avatar Dropdown with Quick Role Switcher */}
        <div className="relative">
          <button
            onClick={() => {
              setShowProfileDropdown(!showProfileDropdown);
              setShowNotifications(false);
            }}
            className="flex items-center gap-2 p-1.5 hover:bg-slate-50 rounded-xl transition-colors border border-slate-100"
          >
            <div className="h-7 w-7 rounded-lg bg-cyan-700 text-white flex items-center justify-center font-bold text-xs uppercase shadow-sm">
              {currentUser?.email.charAt(0)}
            </div>
            <div className="hidden sm:block text-left pr-1">
              <p className="text-xs font-bold text-slate-900 truncate max-w-[100px]">
                {currentUser?.email.split('@')[0]}
              </p>
              <p className="text-[9px] text-slate-500 capitalize">{currentUser?.role}</p>
            </div>
            <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
          </button>

          {showProfileDropdown && (
            <div className="absolute right-0 mt-2.5 w-56 bg-white border border-slate-200 rounded-2xl shadow-lg py-2 z-50 animate-in fade-in slide-in-from-top-3 duration-200">
              <div className="px-4 py-2.5 border-b border-slate-100">
                <p className="text-xs text-slate-400">Signed in as</p>
                <p className="text-xs font-bold text-slate-800 truncate">{currentUser?.email}</p>
              </div>

              {/* User Role Badge Info */}
              <div className="px-4 py-2 bg-slate-50 border-b border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-400 font-medium">Assigned Role:</span>
                <span className="font-bold text-brand-primary uppercase text-[10px] bg-cyan-50 px-2 py-0.5 rounded-full border border-cyan-100">
                  {currentUser?.role}
                </span>
              </div>


              {/* Log Out */}
              <button
                onClick={() => {
                  logout();
                  window.location.reload();
                }}
                className="w-full flex items-center gap-2 px-4 py-2 hover:bg-red-50 text-xs font-semibold text-red-600 transition-colors text-left"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </button>
            </div>
          )}
        </div>

      </div>

      {/* IVR Call Phone Modal */}
      <IVRCallModal
        isOpen={showIVRModal}
        onClose={() => setShowIVRModal(false)}
      />
    </header>
  );
};
