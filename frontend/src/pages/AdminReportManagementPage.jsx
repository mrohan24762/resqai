import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { Search, Filter, UserCheck, Eye, ArrowUpDown, ChevronLeft, ChevronRight } from 'lucide-react';

const AdminReportManagementPage = () => {
  const [reports, setReports] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const res = await api.get('/reports', {
        params: {
          page,
          limit,
          search: search || undefined,
          category: category || undefined,
          status: status || undefined,
          priority: priority || undefined
        }
      });
      setReports(res.data.reports);
      setTotal(res.data.total);
    } catch (err) {
      console.error("Failed to load reports:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, [page, category, status, priority]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchReports();
  };

  const totalPages = Math.ceil(total / limit) || 1;

  return (
    <div className="bg-slate-900 text-slate-100 min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-extrabold text-white">Incident Reports Master Table</h1>
          <p className="text-sm text-slate-400 mt-1">
            Search, filter, inspect AI classifications, and review all citizen-submitted disaster reports
          </p>
        </div>

        {/* Search & Filters */}
        <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 shadow-xl space-y-4">
          <form onSubmit={handleSearchSubmit} className="flex gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-500" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by Report ID, keywords, or location..."
                className="w-full pl-10 pr-4 py-2 bg-slate-900 border border-slate-700 rounded-lg text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
            <button
              type="submit"
              className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm rounded-lg transition"
            >
              Search
            </button>
          </form>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">Filter by Category</label>
              <select
                value={category}
                onChange={(e) => { setCategory(e.target.value); setPage(1); }}
                className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white"
              >
                <option value="">All Categories</option>
                <option value="Flood">Flood</option>
                <option value="Fire">Fire</option>
                <option value="Landslide">Landslide</option>
                <option value="Storm">Storm</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">Filter by Status</label>
              <select
                value={status}
                onChange={(e) => { setStatus(e.target.value); setPage(1); }}
                className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white"
              >
                <option value="">All Statuses</option>
                <option value="Pending Review">Pending Review</option>
                <option value="Under Review">Under Review</option>
                <option value="Needs More Information">Needs More Information</option>
                <option value="Verified">Verified</option>
                <option value="Rejected">Rejected</option>
                <option value="Assistance Identified">Assistance Identified</option>
                <option value="Response In Progress">Response In Progress</option>
                <option value="Resolved">Resolved</option>
                <option value="Potential Duplicate">Potential Duplicate</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">Filter by Priority</label>
              <select
                value={priority}
                onChange={(e) => { setPriority(e.target.value); setPage(1); }}
                className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white"
              >
                <option value="">All Priorities</option>
                <option value="Critical">Critical</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>
          </div>
        </div>

        {/* Master Table */}
        <div className="bg-slate-950 rounded-2xl border border-slate-800 shadow-xl overflow-hidden">
          {loading ? (
            <div className="p-12 text-center text-slate-400">Loading reports table...</div>
          ) : reports.length === 0 ? (
            <div className="p-12 text-center text-slate-400">No matching incident reports found.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm text-slate-300">
                <thead className="bg-slate-900/80 text-slate-400 uppercase text-[11px] border-b border-slate-800">
                  <tr>
                    <th className="px-5 py-3.5">Report ID</th>
                    <th className="px-5 py-3.5">Citizen</th>
                    <th className="px-5 py-3.5">Category</th>
                    <th className="px-5 py-3.5">AI Prediction</th>
                    <th className="px-5 py-3.5">Priority</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5">Date</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {reports.map((r) => (
                    <tr key={r.id} className="hover:bg-slate-900/40 transition">
                      <td className="px-5 py-3.5 font-mono font-semibold text-white">{r.report_id}</td>
                      <td className="px-5 py-3.5 text-xs text-slate-300">{r.user_name}</td>
                      <td className="px-5 py-3.5">
                        <span className="px-2 py-0.5 bg-slate-800 text-slate-200 rounded text-xs">
                          {r.user_category}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-xs font-semibold text-sky-400">
                        {r.predicted_category || "—"}
                      </td>
                      <td className="px-5 py-3.5">
                        <span className={`px-2 py-0.5 rounded text-xs font-semibold ${
                          r.priority === 'Critical' ? 'bg-red-950 text-red-300 border border-red-800' :
                          r.priority === 'High' ? 'bg-orange-950 text-orange-300 border border-orange-800' :
                          r.priority === 'Medium' ? 'bg-yellow-950 text-yellow-300 border border-yellow-800' :
                          'bg-slate-800 text-slate-400'
                        }`}>
                          {r.priority || 'None'}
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
                      <td className="px-5 py-3.5 text-slate-400 text-xs">
                        {new Date(r.created_at).toLocaleDateString()}
                      </td>
                      <td className="px-5 py-3.5 text-right space-x-2">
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
          )}

          {/* Pagination Footer */}
          <div className="p-4 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
            <span>Showing page {page} of {totalPages} ({total} total reports)</span>
            <div className="flex items-center space-x-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
                className="p-1.5 bg-slate-900 border border-slate-700 rounded disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage(page + 1)}
                className="p-1.5 bg-slate-900 border border-slate-700 rounded disabled:opacity-40"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminReportManagementPage;
