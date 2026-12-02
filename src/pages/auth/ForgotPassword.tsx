import React, { useState } from 'react';
import { Activity, ShieldAlert, ArrowLeft, Mail, CheckCircle2 } from 'lucide-react';

interface ForgotPasswordProps {
  onNavigate: (page: string) => void;
}

export const ForgotPassword: React.FC<ForgotPasswordProps> = ({ onNavigate }) => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleReset = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!email) {
      setError('Please enter your registered email address.');
      return;
    }

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSuccess('Reset link dispatched! Please check your inbox for instructions.');
    }, 1000);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-2xl border border-slate-200/50 shadow-md">
        
        {/* Header */}
        <div className="text-center">
          <div className="flex justify-center items-center gap-2 mb-2">
            <div className="p-2.5 bg-cyan-50 rounded-xl text-brand-primary">
              <Activity className="h-7 w-7" />
            </div>
            <span className="text-2xl font-bold tracking-tight text-slate-900">Sehat360</span>
          </div>
          <h2 className="text-2xl font-bold text-slate-950 mt-1">Recover Password</h2>
          <p className="text-sm text-slate-500 mt-1">Provide your email address to receive recovery directions</p>
        </div>

        {error && (
          <div className="flex items-center gap-2 p-3 bg-red-50 text-red-700 text-xs rounded-xl border border-red-100">
            <ShieldAlert className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success ? (
          <div className="space-y-4">
            <div className="flex flex-col items-center justify-center p-4 bg-green-50 text-green-800 text-center rounded-2xl border border-green-100">
              <CheckCircle2 className="h-10 w-10 text-brand-success mb-2 animate-bounce" />
              <span className="text-sm font-semibold">{success}</span>
              <p className="text-xs text-slate-400 mt-1">Make sure to check your spam or promotion folders if you do not receive the email in a minute.</p>
            </div>
            <button
              onClick={() => onNavigate('login')}
              className="w-full flex justify-center items-center py-2.5 bg-brand-primary hover:bg-cyan-800 text-white font-semibold rounded-xl text-sm transition-all shadow-sm"
            >
              Return to Login
            </button>
          </div>
        ) : (
          <form onSubmit={handleReset} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Mail className="h-4 w-4" />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-primary focus:border-transparent text-sm transition-all"
                  placeholder="patient@sehat360.com"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center items-center gap-1.5 py-3 px-4 bg-brand-primary hover:bg-cyan-800 text-white font-semibold rounded-xl text-sm transition-all disabled:opacity-60 shadow-sm"
            >
              {loading ? (
                <span className="flex items-center gap-1.5">
                  <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Sending Reset Link...
                </span>
              ) : (
                'Request Reset Link'
              )}
            </button>
            
            <div className="text-center pt-2">
              <button
                type="button"
                onClick={() => onNavigate('login')}
                className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-slate-800 transition-colors"
              >
                <ArrowLeft className="h-3 w-3" />
                Back to Login
              </button>
            </div>
          </form>
        )}

      </div>
    </div>
  );
};
