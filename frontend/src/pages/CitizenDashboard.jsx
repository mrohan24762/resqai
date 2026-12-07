import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { 
  FileText, Clock, CheckCircle2, AlertTriangle, 
  PlusCircle, MapPin, ArrowRight, ShieldCheck 
} from 'lucide-react';

const CitizenDashboard = () => {
  const { user } = useAuth();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const res = await api.get('/reports/my');
        setReports(res.data);
      } catch (err) {
        console.error("Failed to load reports:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchReports();
  }, []);

  const totalSubmitted = reports.length;
  const pendingCount = reports.filter(r => r.status === 'Pending Review' || r.status === 'Under Review').length;
  const verifiedCount = reports.filter(r => r.status === 'Verified' || r.status === 'Assistance Identified' || r.status === 'Response In Progress').length;
  const resolvedCount = reports.filter(r => r.status === 'Resolved' || r.status === 'Closed').length;

  return (
    <div className="bg-slate-900 text-slate-100 min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Welcome & Quick Action */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-slate-950 p-6 rounded-2xl border border-slate-800 shadow-xl">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
              Welcome back, {user?.full_name}
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Citizen Reporting Dashboard • Track your emergency submissions and review status
            </p>
          </div>
          <Link
            to="/report"
            className="inline-flex items-center space-x-2 px-5 py-2.5 bg-red-600 hover:bg-red-500 text-white font-semibold rounded-lg shadow-lg shadow-red-600/30 transition text-sm w-fit"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Report New Incident</span>
          </Link>
        </div>

        {/* Metric Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 shadow">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Total Reports</span>
              <FileText className="w-4 h-4 text-sky-400" />
            </div>
            <div className="text-2xl sm:text-3xl font-bold text-white">{totalSubmitted}</div>
            <div className="text-[11px] text-slate-500 mt-1">Submitted from your account</div>
          </div>

          <div className="bg-slate-950 p-5 rounded-xl border border-amber-900/40 shadow">
            <div className="flex items-center justify-between text-amber-400 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Pending Review</span>
              <Clock className="w-4 h-4 text-amber-400" />
            </div>
            <div className="text-2xl sm:text-3xl font-bold text-amber-400">{pendingCount}</div>
            <div className="text-[11px] text-slate-500 mt-1">Awaiting administrative check</div>
          </div>

          <div className="bg-slate-950 p-5 rounded-xl border border-emerald-900/40 shadow">
            <div className="flex items-center justify-between text-emerald-400 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Verified</span>
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-2xl sm:text-3xl font-bold text-emerald-400">{verifiedCount}</div>
            <div className="text-[11px] text-slate-500 mt-1">Approved by disaster desk</div>
          </div>

          <div className="bg-slate-950 p-5 rounded-xl border border-blue-900/40 shadow">
            <div className="flex items-center justify-between text-blue-400 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Resolved</span>
              <CheckCircle2 className="w-4 h-4 text-blue-400" />
            </div>
            <div className="text-2xl sm:text-3xl font-bold text-blue-400">{resolvedCount}</div>
            <div className="text-[11px] text-slate-500 mt-1">Incident response closed</div>
          </div>
        </div>

        {/* Recent Submissions Table */}
        <div className="bg-slate-950 rounded-2xl border border-slate-800 shadow-xl overflow-hidden">
          <div className="p-5 border-b border-slate-800 flex items-center justify-between">
            <h3 className="font-bold text-white text-base">Your Recent Reports</h3>
            <Link to="/my-reports" className="text-xs text-red-400 hover:underline font-semibold flex items-center space-x-1">
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {loading ? (
            <div className="p-8 text-center text-slate-400">Loading your reports...</div>
          ) : reports.length === 0 ? (
            <div className="p-10 text-center text-slate-400">
              <FileText className="w-10 h-10 text-slate-600 mx-auto mb-2" />
              <p className="text-sm font-medium">You haven't submitted any disaster reports yet.</p>
              <Link to="/report" className="text-xs text-red-400 hover:underline mt-2 inline-block">
                Report an Incident
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm text-slate-300">
                <thead className="bg-slate-900/80 text-slate-400 uppercase text-[11px] border-b border-slate-800">
                  <tr>
                    <th className="px-5 py-3.5">Report ID</th>
                    <th className="px-5 py-3.5">Category</th>
                    <th className="px-5 py-3.5">Description</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5">Submitted</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {reports.slice(0, 5).map((r) => (
                    <tr key={r.id} className="hover:bg-slate-900/40 transition">
                      <td className="px-5 py-3.5 font-mono font-semibold text-white">{r.report_id}</td>
                      <td className="px-5 py-3.5">
                        <span className="px-2.5 py-1 bg-slate-800 text-slate-200 rounded-md font-medium text-xs">
                          {r.user_category}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 max-w-xs truncate text-slate-300">{r.description}</td>
                      <td className="px-5 py-3.5">
                        <span className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                          r.status === 'Verified' ? 'bg-emerald-950 text-emerald-300 border-emerald-800' :
                          r.status === 'Pending Review' ? 'bg-amber-950 text-amber-300 border-amber-800' :
                          r.status === 'Rejected' ? 'bg-red-950 text-red-300 border-red-800' :
                          'bg-slate-800 text-slate-300 border-slate-700'
                        }`}>
                          {r.status}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-slate-400 text-xs">
                        {new Date(r.created_at).toLocaleDateString()}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <Link
                          to={`/reports/${r.id}`}
                          className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded transition"
                        >
                          View Details
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CitizenDashboard;
