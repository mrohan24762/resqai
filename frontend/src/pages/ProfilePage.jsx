import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { User, Mail, Phone, Shield, KeyRound, LogOut, CheckCircle2 } from 'lucide-react';

const ProfilePage = () => {
  const { user, logout } = useAuth();
  const [success, setSuccess] = useState('');

  return (
    <div className="bg-slate-900 text-slate-100 min-h-screen py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-extrabold text-white">User Profile & Account</h1>
          <p className="text-sm text-slate-400 mt-1">
            Manage your account credentials and system role permissions
          </p>
        </div>

        <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 shadow-xl space-y-6">
          <div className="flex items-center space-x-4 pb-6 border-b border-slate-800">
            <div className="w-16 h-16 rounded-2xl bg-red-600/20 text-red-500 border border-red-500/30 flex items-center justify-center font-bold text-2xl">
              {user?.full_name?.charAt(0) || 'U'}
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">{user?.full_name}</h2>
              <div className="flex items-center space-x-2 mt-1">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold uppercase bg-slate-800 text-slate-300 border border-slate-700">
                  {user?.role}
                </span>
                <span className="text-xs text-slate-500">
                  Member since {user?.created_at ? new Date(user.created_at).toLocaleDateString() : 'Active session'}
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center space-x-3 text-sm">
              <Mail className="w-4 h-4 text-slate-400" />
              <span className="text-slate-400">Email:</span>
              <span className="font-semibold text-white">{user?.email}</span>
            </div>

            <div className="flex items-center space-x-3 text-sm">
              <Phone className="w-4 h-4 text-slate-400" />
              <span className="text-slate-400">Phone:</span>
              <span className="font-semibold text-white">{user?.phone || 'Not provided'}</span>
            </div>

            <div className="flex items-center space-x-3 text-sm">
              <Shield className="w-4 h-4 text-slate-400" />
              <span className="text-slate-400">Access Scope:</span>
              <span className="font-semibold text-white">
                {user?.role === 'admin' ? 'Full Administrative Review & Dispatch Clearance' :
                 user?.role === 'emergency_authority' ? 'Simulated Emergency Operations Center' :
                 'Citizen Incident Reporting & Personal History'}
              </span>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-800 flex items-center justify-between">
            <button
              onClick={logout}
              className="inline-flex items-center space-x-2 px-4 py-2 bg-red-950/80 hover:bg-red-900 text-red-300 border border-red-800 rounded-lg text-sm font-semibold transition"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
