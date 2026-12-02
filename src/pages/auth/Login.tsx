import React, { useState } from 'react';
import { useMockData } from '../../context/MockDataContext';
import { useAuth } from '../../context/AuthContext';
import { Activity, ShieldAlert, KeyRound, User as UserIcon, ArrowRight } from 'lucide-react';

interface LoginProps {
  onNavigate: (page: string) => void;
}

export const Login: React.FC<LoginProps> = ({ onNavigate }) => {
  const { login: mockLogin } = useMockData();
  const { login: authLogin } = useAuth();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!identifier || !password) {
      setError('Please enter your Username or Gmail address and password.');
      return;
    }

    setLoading(true);
    try {
      // Authenticate via Python FastAPI backend API
      const user = await authLogin(identifier, password);
      // Sync mock data context
      mockLogin(user.email, user.role as any);
    } catch (err: any) {
      setError(err.message || 'Invalid username/gmail or password.');
    } finally {
      setLoading(false);
    }
  };


  const handleQuickFill = (email: string) => {
    setIdentifier(email);
    setPassword('Password123');
    setError('');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-2xl border border-slate-200/50 shadow-md">
        
        {/* Logo and header */}
        <div className="text-center">
          <div className="flex justify-center items-center gap-2 mb-2">
            <div className="p-2.5 bg-cyan-50 rounded-xl text-brand-primary">
              <Activity className="h-7 w-7" />
            </div>
            <span className="text-2xl font-bold tracking-tight text-slate-900">Sehat360</span>
          </div>
          <h2 className="text-2xl font-bold text-slate-950 mt-1">Welcome Back</h2>
          <p className="text-sm text-slate-500 mt-1">AI-Powered Healthcare Management Platform</p>
        </div>

        {error && (
          <div className="flex items-center gap-2 p-3 bg-red-50 text-red-700 text-xs rounded-xl border border-red-100 animate-pulse">
            <ShieldAlert className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Login form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Username or Gmail / Email</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <UserIcon className="h-4 w-4" />
              </div>
              <input
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                className="block w-full pl-10 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-primary focus:border-transparent text-sm transition-all"
                placeholder="Username or user@gmail.com"
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="block text-xs font-semibold text-slate-700">Password</label>
              <button
                type="button"
                onClick={() => onNavigate('forgot-password')}
                className="text-xs text-brand-secondary hover:underline font-medium"
              >
                Forgot Password?
              </button>
            </div>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <KeyRound className="h-4 w-4" />
              </div>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="block w-full pl-10 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-primary focus:border-transparent text-sm transition-all"
                placeholder="••••••••"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex justify-center items-center gap-1.5 py-3 px-4 bg-brand-primary hover:bg-cyan-800 text-white font-semibold rounded-xl text-sm transition-all disabled:opacity-60 shadow-sm cursor-pointer"
          >
            {loading ? (
              <span className="flex items-center gap-1.5">
                <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Authenticating...
              </span>
            ) : (
              <>
                Sign In
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>

        {/* Quick Credentials Panel */}
        <div className="border-t border-slate-200 pt-5 space-y-3">
          <p className="text-xs font-semibold text-slate-400 text-center uppercase tracking-wider">Quick Fill Demo Accounts</p>
          
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <button
              type="button"
              onClick={() => handleQuickFill('patient@gmail.com')}
              className="flex flex-col items-center justify-center p-2 bg-cyan-50/60 hover:bg-cyan-100/70 border border-cyan-200/70 rounded-xl transition-all cursor-pointer"
            >
              <span className="text-[11px] font-bold text-brand-primary">Patient</span>
              <span className="text-[9px] text-slate-500 mt-0.5 truncate w-full text-center">patient@gmail.com</span>
            </button>
            <button
              type="button"
              onClick={() => handleQuickFill('dr.sharma@sehat360.in')}
              className="flex flex-col items-center justify-center p-2 bg-sky-50/60 hover:bg-sky-100/70 border border-sky-200/70 rounded-xl transition-all cursor-pointer"
            >
              <span className="text-[11px] font-bold text-sky-700">Doctor</span>
              <span className="text-[9px] text-slate-500 mt-0.5 truncate w-full text-center">dr.sharma@...</span>
            </button>
            <button
              type="button"
              onClick={() => handleQuickFill('pharmacy@sehat360.com')}
              className="flex flex-col items-center justify-center p-2 bg-emerald-50/60 hover:bg-emerald-100/70 border border-emerald-200/70 rounded-xl transition-all cursor-pointer"
            >
              <span className="text-[11px] font-bold text-emerald-700">Pharmacy</span>
              <span className="text-[9px] text-slate-500 mt-0.5 truncate w-full text-center">pharmacy@...</span>
            </button>
            <button
              type="button"
              onClick={() => handleQuickFill('admin@sehat360.in')}
              className="flex flex-col items-center justify-center p-2 bg-slate-100 hover:bg-slate-200 border border-slate-300/80 rounded-xl transition-all cursor-pointer"
            >
              <span className="text-[11px] font-bold text-slate-800">Admin</span>
              <span className="text-[9px] text-slate-500 mt-0.5 truncate w-full text-center">admin@...</span>
            </button>
          </div>

          <p className="text-[10px] text-slate-400 text-center mt-1">All demo accounts use password <strong>Password123</strong></p>
        </div>

        {/* Footer info */}
        <div className="text-center text-xs">
          <span className="text-slate-400">Don't have an account? </span>
          <button
            onClick={() => onNavigate('register')}
            className="text-brand-primary font-bold hover:underline"
          >
            Register Profile
          </button>
        </div>

      </div>
    </div>
  );
};

