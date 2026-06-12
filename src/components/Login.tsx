import React, { useState } from 'react';
import { ShieldCheck, Package, Lock, User, AlertCircle } from 'lucide-react';
import { UserAccount } from '../types';

interface LoginProps {
  onLoginSuccess: (user: UserAccount) => void;
  availableUsers: UserAccount[];
}

export default function Login({ onLoginSuccess, availableUsers }: LoginProps) {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('password');
  const [error, setError] = useState('');
  const [selectedRole, setSelectedRole] = useState<'Admin' | 'Staff'>('Admin');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setError('Please enter both your credentials');
      return;
    }

    // Match username and role
    const matched = availableUsers.find(
      (u) => 
        u.username.toLowerCase() === username.trim().toLowerCase() && 
        u.role === selectedRole && 
        u.status === 'Active'
    );

    if (matched) {
      setError('');
      onLoginSuccess(matched);
    } else {
      setError(`No active account found for ${username} with the ${selectedRole} role. Try using standard presets below!`);
    }
  };

  const selectPreset = (u: UserAccount) => {
    setUsername(u.username);
    setSelectedRole(u.role);
    setPassword('password');
    setError('');
  };

  return (
    <div id="login-screen" className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      
      {/* Left decorative brand side */}
      <div className="md:w-1/2 bg-slate-900 text-white flex flex-col justify-between p-8 md:p-16 relative overflow-hidden border-r border-slate-800">
        {/* Subtle decorative circles */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-orange-500/5 rounded-full blur-3xl -mr-20 -mt-20"></div>
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-blue-500/5 rounded-full blur-3xl -ml-20 -mb-20"></div>

        {/* Brand Header */}
        <div className="flex items-center space-x-3.5 z-10">
          <div className="p-2 bg-orange-600 text-white">
            <Package id="icon-brand-pack" className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-serif italic tracking-tight text-white flex items-center gap-1.5">
              <span>NEXUS</span>
              <span className="text-orange-500 font-sans not-italic font-extrabold uppercase text-[10px] tracking-widest px-1.5 py-0.5 bg-orange-500/10 rounded border border-orange-500/20">Pro</span>
            </h1>
            <p className="text-[10px] text-slate-400 font-mono tracking-widest uppercase mt-0.5">Smart Enterprise Inventory</p>
          </div>
        </div>

        {/* Motivational message */}
        <div className="my-auto py-12 md:py-0 text-left z-10 max-w-md">
          <h2 className="text-4xl font-serif font-black italic text-white leading-tight">
            Real-Time Forecasting & Clean POS Control.
          </h2>
          <p className="mt-4 text-slate-300 leading-relaxed text-sm font-sans font-light">
            Control multi-zone warehouse stocks, create lightning-quick digital tax invoices, and leverage automated demand prediction engines inside a unified enterprise terminal.
          </p>
          
          <div className="mt-8 flex flex-wrap gap-2">
            <span className="px-3 py-1 bg-slate-800 text-slate-300 text-[10px] uppercase tracking-wider font-mono border border-slate-700">✓ Multi-Zone Map</span>
            <span className="px-3 py-1 bg-slate-800 text-slate-300 text-[10px] uppercase tracking-wider font-mono border border-slate-700">✓ Instant Reorder</span>
            <span className="px-3 py-1 bg-slate-800 text-slate-300 text-[10px] uppercase tracking-wider font-mono border border-slate-700">✓ Automated Checkout</span>
          </div>
        </div>

        {/* Technology Display Area - required by prompt */}
        <div className="z-10 mt-auto pt-6 border-t border-slate-800">
          <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold mb-3">Simulated Tech Stack Display:</p>
          <div className="flex flex-wrap gap-1.5 text-[10px] font-mono">
            {['Python', 'Flask/Django', 'MySQL', 'HTML', 'CSS', 'JavaScript', 'Pandas', 'NumPy', 'Scikit-learn'].map((tech) => (
              <span key={tech} className="px-2 py-0.5 bg-slate-800/80 text-orange-400 rounded border border-slate-700/60 font-semibold">{tech}</span>
            ))}
          </div>
        </div>
      </div>

      {/* Right clean form side */}
      <div className="md:w-1/2 bg-white flex flex-col justify-center px-6 sm:px-12 md:px-20 py-12">
        <div className="max-w-md w-full mx-auto">
          <div className="text-left mb-8 pb-4 border-b border-slate-100">
            <h3 className="text-3xl font-serif italic text-slate-900 uppercase tracking-tighter">System Portal / <span className="text-slate-400">Login</span></h3>
            <p className="text-xs text-slate-500 mt-1.5">Ensure you select the appropriate role parameters before typing in credentials.</p>
          </div>

          {/* Role selector tabs - white with orange and dark blue accents */}
          <div className="grid grid-cols-2 p-1 bg-slate-100 border border-slate-200 mb-6 font-sans">
            <button
              id="role-tab-admin"
              type="button"
              onClick={() => { setSelectedRole('Admin'); setUsername('admin'); }}
              className={`py-2 text-[10px] font-sans font-extrabold uppercase tracking-widest transition-all ${
                selectedRole === 'Admin'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Enterprise Admin
            </button>
            <button
              id="role-tab-staff"
              type="button"
              onClick={() => { setSelectedRole('Staff'); setUsername('staff1'); }}
              className={`py-2 text-[10px] font-sans font-extrabold uppercase tracking-widest transition-all ${
                selectedRole === 'Staff'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Floor Staff
            </button>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            {error && (
              <div className="p-3.5 bg-red-50 border-l-4 border-red-500 rounded text-red-700 text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-slate-500 mb-1">Username / Identifier</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                  <User className="h-4 w-4" />
                </span>
                <input
                  id="login-username-input"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="block w-full pl-9 pr-3 py-2.5 border border-slate-300 rounded-lg bg-slate-50 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white"
                  placeholder="e.g. admin"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-slate-500 mb-1 font-medium">Password</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                  <Lock className="h-4 w-4" />
                </span>
                <input
                  id="login-password-input"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-9 pr-3 py-2.5 border border-slate-300 rounded-lg bg-slate-50 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <div className="flex items-center justify-between text-xs">
              <label className="flex items-center space-x-2 text-slate-500 cursor-pointer">
                <input type="checkbox" defaultChecked className="rounded border-slate-300 text-orange-500 focus:ring-orange-500" />
                <span>Remember session terminal</span>
              </label>
              <span className="text-orange-600 hover:underline cursor-pointer font-medium">Forgot password?</span>
            </div>

            <button
              id="submit-login-button"
              type="submit"
              className="w-full bg-orange-600 text-white py-3 px-6 rounded-full font-bold text-xs uppercase tracking-widest hover:bg-orange-700 transition-all shadow-sm focus:outline-none focus:ring-2 focus:ring-orange-500 active:transform active:scale-[0.99]"
            >
              Authenticate & Launch App
            </button>
          </form>

          {/* Quick preset triggers for convenient user experience */}
          <div className="mt-8 pt-6 border-t border-slate-100 font-sans">
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-3">Quick Setup Operators</p>
            <div className="grid grid-cols-1 gap-2">
              {availableUsers.map((u) => (
                <button
                  key={u.id}
                  id={`preset-${u.username}`}
                  type="button"
                  onClick={() => selectPreset(u)}
                  className="flex items-center justify-between px-4 py-2.5 bg-slate-50 hover:bg-slate-100 text-slate-800 text-xs font-mono border border-slate-200 transition-colors text-left"
                >
                  <div className="flex items-center gap-2">
                    <ShieldCheck className={`w-4 h-4 ${u.role === 'Admin' ? 'text-orange-600' : 'text-slate-400'}`} />
                    <span>{u.fullName}</span>
                  </div>
                  <span className="px-2 py-0.5 bg-slate-200/60 text-[9px] text-slate-700 font-bold uppercase tracking-wider">{u.role}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
