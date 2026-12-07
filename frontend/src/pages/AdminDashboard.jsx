import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { 
  ShieldAlert, Clock, CheckCircle2, AlertTriangle, 
  Layers, MapPin, Activity, ArrowRight, Eye, UserCheck, Flame 
} from 'lucide-react';

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await api.get('/admin/dashboard');
        setData(res.data);
      } catch (err) {
        console.error("Failed to load admin dashboard:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) {
    return <div className="p-12 text-center text-white bg-slate-900 min-h-screen">Loading Command Center...</div>;
  }

  const { stats, category_distribution, priority_distribution, recent_reports } = data || {};

  return (
    <div className="bg-slate-900 text-slate-100 min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-slate-950 p-6 rounded-2xl border border-slate-800 shadow-xl">
          <div>
            <div className="flex items-center space-x-2 text-amber-400 font-bold text-xs uppercase tracking-wider mb-1">
              <ShieldAlert className="w-4 h-4" />
              <span>Official Decision-Support Dashboard</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Disaster Review Command Center</h1>
            <p className="text-sm text-slate-400 mt-1">
              Verify citizen reports, assess ML confidence, resolve duplicates, and triage priority incidents
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <Link
              to="/admin/reports"
              className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-lg text-sm transition"
            >
              Manage All Reports
            </Link>
            <Link
              to="/admin/evaluation"
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white font-semibold rounded-lg text-sm border border-slate-700 transition"
            >
              Model Metrics
            </Link>
          </div>
        </div>

        {/* 8 Metric Stat Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 shadow">
            <div className="text-xs text-slate-400 uppercase font-semibold">Total Reports</div>
            <div className="text-3xl font-bold text-white mt-2">{stats?.total_reports || 0}</div>
            <div className="text-[11px] text-slate-500 mt-1">Logged across all wards</div>
          </div>

          <div className="bg-slate-950 p-5 rounded-xl border border-amber-900/60 shadow">
            <div className="text-xs text-amber-400 uppercase font-semibold">Pending Review</div>
            <div className="text-3xl font-bold text-amber-400 mt-2">{stats?.pending_verification || 0}</div>
            <div className="text-[11px] text-slate-500 mt-1">Require officer verification</div>
          </div>

          <div className="bg-slate-950 p-5 rounded-xl border border-emerald-900/60 shadow">
            <div className="text-xs text-emerald-400 uppercase font-semibold">Verified Incidents</div>
            <div className="text-3xl font-bold text-emerald-400 mt-2">{stats?.verified_incidents || 0}</div>
            <div className="text-[11px] text-slate-500 mt-1">Confirmed valid emergencies</div>
          </div>

          <div className="bg-slate-950 p-5 rounded-xl border border-rose-900/60 shadow">
            <div className="text-xs text-rose-400 uppercase font-semibold">High / Critical Priority</div>
            <div className="text-3xl font-bold text-rose-400 mt-2">{stats?.high_priority || 0}</div>
            <div className="text-[11px] text-slate-500 mt-1">Urgent immediate focus</div>
          </div>
        </div>

        {/* Category & Priority Charts Breakdown */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Category Breakdown */}
          <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 shadow-xl">
            <h3 className="font-bold text-white text-base mb-4 flex items-center justify-between">
              <span>Disaster Category Distribution</span>
              <Layers className="w-4 h-4 text-slate-400" />
            </h3>
            <div className="space-y-3">
              {category_distribution && Object.entries(category_distribution).map(([cat, count]) => {
                const total = stats?.total_reports || 1;
                const pct = Math.round((count / total) * 100);
                return (
                  <div key={cat} className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-slate-300">{cat}</span>
                      <span className="text-slate-400">{count} ({pct}%)</span>
                    </div>
                    <div className="w-full bg-slate-900 rounded-full h-2 overflow-hidden">
                      <div
                        className="bg-red-500 h-2 rounded-full transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Priority Breakdown & Duplicates */}
          <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 shadow-xl flex flex-col justify-between">
            <div>
              <h3 className="font-bold text-white text-base mb-4 flex items-center justify-between">
                <span>Priority Triage Distribution</span>
                <Flame className="w-4 h-4 text-orange-400" />
              </h3>
              <div className="grid grid-cols-2 gap-3 mb-6">
                {['Critical', 'High', 'Medium', 'Low'].map(p => (
                  <div key={p} className="p-3 bg-slate-900 rounded-xl border border-slate-800 text-center">
                    <div className="text-xs text-slate-400 font-medium">{p}</div>
                    <div className="text-xl font-bold text-white mt-1">
                      {priority_distribution?.[p] || 0}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-4 bg-slate-900 rounded-xl border border-slate-800 flex items-center justify-between">
              <div>
                <div className="text-xs font-bold text-amber-400">Potential Duplicate Candidates</div>
                <div className="text-xs text-slate-400 mt-0.5">Identified via Cosine similarity & Haversine proximity</div>
              </div>
              <span className="text-xl font-bold text-white font-mono bg-slate-800 px-3 py-1 rounded-lg">
                {stats?.potential_duplicates || 0}
              </span>
            </div>
          </div>
        </div>

        {/* Recent Submissions Triage Table */}
        <div className="bg-slate-950 rounded-2xl border border-slate-800 shadow-xl overflow-hidden">
          <div className="p-5 border-b border-slate-800 flex items-center justify-between">
            <h3 className="font-bold text-white text-base">Latest Incident Submissions Awaiting Review</h3>
            <Link to="/admin/reports" className="text-xs text-amber-400 hover:underline font-semibold flex items-center space-x-1">
              <span>View All Reports</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm text-slate-300">
              <thead className="bg-slate-900/80 text-slate-400 uppercase text-[11px] border-b border-slate-800">
                <tr>
                  <th className="px-5 py-3.5">Report ID</th>
                  <th className="px-5 py-3.5">Reported Category</th>
                  <th className="px-5 py-3.5">AI Prediction</th>
                  <th className="px-5 py-3.5">Priority</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Review Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {recent_reports && recent_reports.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-900/40 transition">
                    <td className="px-5 py-3.5 font-mono font-semibold text-white">{r.report_id}</td>
                    <td className="px-5 py-3.5">
                      <span className="px-2 py-0.5 bg-slate-800 text-slate-200 rounded text-xs font-medium">
                        {r.user_category}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-sky-400 font-semibold">
                      {r.predicted_category || "Processing"}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="px-2 py-0.5 bg-slate-800 text-slate-300 rounded text-xs font-semibold">
                        {r.priority || "Unassigned"}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                        r.status === 'Verified' ? 'bg-emerald-950 text-emerald-300 border-emerald-800' :
                        r.status === 'Pending Review' ? 'bg-amber-950 text-amber-300 border-amber-800' :
                        r.status === 'Rejected' ? 'bg-red-950 text-red-300 border-red-800' :
                        'bg-slate-800 text-slate-300 border-slate-700'
                      }`}>
                        {r.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Link
                        to={`/admin/reports/${r.id}/review`}
                        className="px-3 py-1 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded transition inline-flex items-center space-x-1"
                      >
                        <UserCheck className="w-3.5 h-3.5" />
                        <span>Review</span>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
