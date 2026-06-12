import React, { useState } from 'react';
import { User, Shield, AlertCircle, Plus, ToggleLeft, Activity, Lock, RefreshCw, LogIn } from 'lucide-react';
import { UserAccount, ActivityLog } from '../types';

interface UserManagementProps {
  users: UserAccount[];
  logs: ActivityLog[];
  currentUser: UserAccount;
  onAddUser: (user: Omit<UserAccount, 'id'>) => void;
  onUpdateUserRole: (userId: string, role: UserAccount['role']) => void;
  onToggleUserStatus: (userId: string) => void;
  onResetPassword: (userId: string) => void;
}

export default function UserManagement({
  users,
  logs,
  currentUser,
  onAddUser,
  onUpdateUserRole,
  onToggleUserStatus,
  onResetPassword,
}: UserManagementProps) {
  // Add User State Form
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newUsername, setNewUsername] = useState('');
  const [newFullName, setNewFullName] = useState('');
  const [newRole, setNewRole] = useState<'Admin' | 'Staff'>('Staff');
  const [newEmail, setNewEmail] = useState('');

  // Password reset notifications
  const [notif, setNotif] = useState('');

  const submitAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUsername.trim() || !newFullName.trim()) return;

    onAddUser({
      username: newUsername.trim().toLowerCase(),
      fullName: newFullName.trim(),
      role: newRole,
      email: newEmail.trim() || `${newUsername}@company.com`,
      status: 'Active',
    });

    setNewUsername('');
    setNewFullName('');
    setNewEmail('');
    setIsAddOpen(false);
  };

  const triggerPasswordReset = (userId: string, username: string) => {
    onResetPassword(userId);
    setNotif(`Enterprise password reset triggered for "${username}". Default password credentials restored to 'password'.`);
    setTimeout(() => setNotif(''), 5000);
  };

  return (
    <div className="space-y-6 font-sans">
      
      {/* Title block */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-3xl font-serif italic text-slate-900 uppercase tracking-tighter">User Management / <span className="text-slate-400">Security</span></h2>
          <p className="text-xs text-slate-500 font-mono mt-1">
            Configure terminal credentials, modify operator authorization roles, and audit precise logs.
          </p>
        </div>

        {currentUser.role === 'Admin' ? (
          <button
            id="register-operator-trigger"
            onClick={() => setIsAddOpen(true)}
            className="px-5 py-3 bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs uppercase tracking-widest rounded-full transition-all shadow-sm flex items-center gap-1.5 self-start sm:self-center"
          >
            <Plus className="w-4 h-4" />
            <span>Register Operator</span>
          </button>
        ) : (
          <div className="px-3.5 py-1.5 bg-slate-100 border border-slate-200 text-slate-500 text-[10px] font-mono uppercase tracking-wider self-start sm:self-center">
            ⚠ Administrative Lock
          </div>
        )}
      </div>

      {/* Notifications */}
      {notif && (
        <div className="p-3.5 bg-emerald-50 border-l-4 border-emerald-500 rounded text-emerald-800 text-xs flex items-start gap-2.5 animate-fade-in font-mono">
          <Activity className="w-4.5 h-4.5 text-emerald-600 shrink-0" />
          <span>{notif}</span>
        </div>
      )}

      {/* Main double column split: Operators List vs System Activity Log */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* LEFT COLUMN: OPERATORS LIST (5 Columns) */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
          <h3 className="font-bold text-slate-900 flex items-center gap-1.5 text-xs sm:text-sm">
            <User className="w-4.5 h-4.5 text-slate-700" />
            <span>Authorized Operators Catalog</span>
          </h3>

          <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
            {users.map((u) => {
              const isCurrent = u.id === currentUser.id;
              
              return (
                <div
                  key={u.id}
                  className={`p-3.5 border rounded-xl space-y-3 transition-all ${
                    isCurrent
                      ? 'border-orange-500 bg-orange-50/5 ring-1 ring-orange-550/10'
                      : 'border-slate-200 bg-white'
                  }`}
                >
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <h4 className="font-bold text-slate-900 text-xs sm:text-sm flex items-center gap-1.5">
                        <span>{u.fullName}</span>
                        {isCurrent && (
                          <span className="px-1.5 py-0.5 bg-orange-100 text-orange-700 rounded text-[8px] font-mono font-bold uppercase">YOU</span>
                        )}
                      </h4>
                      <p className="text-[10px] text-slate-450 font-mono mt-0.5">@{u.username} | {u.email}</p>
                    </div>

                    <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold tracking-wider uppercase ${
                      u.role === 'Admin'
                        ? 'bg-slate-900 text-slate-100'
                        : 'bg-slate-100 text-slate-600'
                    }`}>
                      {u.role}
                    </span>
                  </div>

                  {currentUser.role === 'Admin' && !isCurrent ? (
                    <div className="flex flex-wrap items-center gap-2 pt-2.5 border-t border-slate-100 text-[10px] font-bold uppercase tracking-wider font-mono">
                      
                      {/* Toggle status */}
                      <button
                        onClick={() => onToggleUserStatus(u.id)}
                        className={`px-2 py-1 rounded transition-colors ${
                          u.status === 'Active'
                            ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                            : 'bg-red-50 text-red-700 hover:bg-red-100'
                        }`}
                      >
                        ● {u.status} (Toggle Status)
                      </button>

                      {/* Toggle Role */}
                      <button
                        onClick={() => onUpdateUserRole(u.id, u.role === 'Admin' ? 'Staff' : 'Admin')}
                        className="px-2 py-1 bg-slate-100 hover:bg-slate-200 rounded text-slate-600 transition-colors"
                      >
                        ⇅ Change Authorization
                      </button>

                      {/* Reset Password */}
                      <button
                        onClick={() => triggerPasswordReset(u.id, u.username)}
                        className="px-2 py-1 bg-slate-150 hover:bg-slate-200 rounded text-slate-600 transition-colors ml-auto flex items-center gap-1"
                      >
                        <Lock className="w-3 h-3 text-slate-500" />
                        <span>Reset Pass</span>
                      </button>

                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>

        {/* RIGHT COLUMN: RECURRING SYSTEM LEDGER ACTIVITY LOG (7 Columns) */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
          <div className="flex justify-between items-center border-b border-slate-100 pb-3">
            <h3 className="font-bold text-slate-900 flex items-center gap-1.5 text-xs sm:text-sm">
              <Activity className="w-4.5 h-4.5 text-orange-600" />
              <span>Full System Activity & Security auditing Logs</span>
            </h3>
            <span className="text-[10px] text-slate-400 font-mono">Live telemetry stream</span>
          </div>

          <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
            {[...logs].reverse().map((log) => {
              const dateObj = new Date(log.timestamp);
              
              return (
                <div key={log.id} className="p-3 bg-slate-50 rounded-lg space-y-1.5 text-xs">
                  <div className="flex justify-between items-baseline gap-2 text-[10px] font-mono text-slate-450 border-b border-slate-100 pb-1.5">
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-slate-700">{log.userName}</span>
                      <span>({log.role})</span>
                    </div>

                    <span>
                      {dateObj.toLocaleDateString([], { month: 'short', day: 'numeric' })} | {dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>

                  <p className="font-semibold text-slate-900">{log.details}</p>

                  <div className="flex justify-between text-[9px] font-mono pt-1 text-slate-400">
                    <span className="uppercase text-orange-655 font-bold">Action: {log.actionType}</span>
                    <span>LOG_HEXID_{log.id.toUpperCase()}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* ADD OPERATOR PORTAL MODAL */}
      {isAddOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-sm w-full border border-slate-200 overflow-hidden">
            <div className="bg-slate-950 p-4 text-white flex justify-between items-center">
              <h3 className="font-bold text-xs uppercase tracking-wider font-mono text-orange-400">Add operator account</h3>
              <button onClick={() => setIsAddOpen(false)} className="text-slate-400 hover:text-white p-1">
                [X]
              </button>
            </div>
            
            <form onSubmit={submitAddUser} className="p-6 space-y-4 text-xs text-slate-700">
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-mono text-slate-500 uppercase mb-1">Username (login ID)</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. claire99"
                    value={newUsername}
                    onChange={(e) => setNewUsername(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded text-xs text-slate-800 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono text-slate-500 uppercase mb-1">Role Type</label>
                  <select
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value as any)}
                    className="w-full px-3 py-2 border border-slate-300 rounded text-xs bg-white text-slate-800 font-semibold"
                  >
                    <option value="Staff">Regular Floor Staff</option>
                    <option value="Admin">Full System Admin</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-mono text-slate-500 uppercase mb-1">Full Legal Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Claire Temple"
                  value={newFullName}
                  onChange={(e) => setNewFullName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded text-xs text-slate-808"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono text-slate-500 uppercase mb-1">Assigned Email</label>
                <input
                  type="email"
                  placeholder="name@nexusmgt.com"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded text-xs text-slate-808 font-mono"
                />
              </div>

              <div className="p-3 bg-slate-50 rounded border border-slate-100 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
                <p className="text-[10px] text-slate-500 leading-normal">
                  Operators are initialized with a default fallback password: <strong>'password'</strong>. Advise immediate recovery on first session.
                </p>
              </div>

              <button
                type="submit"
                className="w-full py-2 bg-orange-600 hover:bg-orange-700 text-white font-bold uppercase tracking-wider rounded transition-colors"
              >
                Assemble operator credential
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
