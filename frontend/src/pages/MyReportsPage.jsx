import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { FileText, Filter, ArrowRight, Clock, PlusCircle } from 'lucide-react';

const MyReportsPage = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const res = await api.get('/reports/my');
        setReports(res.data);
      } catch (err) {
        console.error("Error fetching reports:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchReports();
  }, []);

  const filteredReports = statusFilter === 'All' 
    ? reports 
    : reports.filter(r => r.status === statusFilter);

  return (
    <div className="bg-slate-900 text-slate-100 min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-white">My Incident Reports</h1>
            <p className="text-sm text-slate-400 mt-1">
              Review all reports submitted by your account and their live decision-support status
            </p>
          </div>

          <Link
            to="/report"
            className="inline-flex items-center space-x-2 px-4 py-2 bg-red-600 hover:bg-red-500 text-white font-semibold rounded-lg shadow-lg shadow-red-600/30 transition text-sm w-fit"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Submit New Report</span>
          </Link>
        </div>

        {/* Filter bar */}
        <div className="flex flex-wrap items-center gap-2 bg-slate-950 p-3 rounded-xl border border-slate-800">
          <span className="text-xs text-slate-400 mr-2 flex items-center space-x-1">
            <Filter className="w-3.5 h-3.5" />
            <span>Filter Status:</span>
          </span>
          {["All", "Pending Review", "Verified", "Needs More Information", "Rejected", "Resolved"].map(st => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                statusFilter === st
                  ? 'bg-red-600 text-white'
                  : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        {/* Reports List */}
        {loading ? (
          <div className="p-12 text-center text-slate-400">Loading reports...</div>
        ) : filteredReports.length === 0 ? (
          <div className="p-12 text-center bg-slate-950 rounded-2xl border border-slate-800">
            <FileText className="w-12 h-12 text-slate-600 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-white mb-1">No reports found</h3>
            <p className="text-sm text-slate-400">There are no reports matching the selected status filter.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredReports.map((r) => (
              <div
                key={r.id}
                className="bg-slate-950 rounded-2xl border border-slate-800 hover:border-slate-700 transition p-5 shadow-lg flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-mono text-xs font-bold text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-900/60">
                      {r.report_id}
                    </span>
                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                      r.status === 'Verified' ? 'bg-emerald-950 text-emerald-300 border-emerald-800' :
                      r.status === 'Pending Review' ? 'bg-amber-950 text-amber-300 border-amber-800' :
                      r.status === 'Rejected' ? 'bg-red-950 text-red-300 border-red-800' :
                      'bg-slate-800 text-slate-300 border-slate-700'
                    }`}>
                      {r.status}
                    </span>
                  </div>

                  <div className="flex items-center space-x-2 text-xs text-slate-400 mb-2">
                    <span className="font-semibold text-slate-200">{r.user_category}</span>
                    <span>•</span>
                    <span>{new Date(r.created_at).toLocaleString()}</span>
                  </div>

                  <p className="text-sm text-slate-300 line-clamp-3 mb-4 leading-relaxed">
                    {r.description}
                  </p>

                  {/* AI Prediction preview */}
                  {r.predicted_category && (
                    <div className="mb-4 p-2.5 bg-slate-900/80 rounded-lg border border-slate-800 text-xs">
                      <div className="text-slate-400 text-[10px] uppercase font-bold tracking-wider">AI Classification</div>
                      <div className="flex items-center justify-between mt-0.5">
                        <span className="font-semibold text-white">{r.predicted_category}</span>
                        {r.model_score && (
                          <span className="text-slate-400 text-[11px]">
                            {(r.model_score * 100).toFixed(0)}% confidence
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between">
                  <span className="text-xs text-slate-500 font-mono">
                    {r.location_text || `${r.latitude.toFixed(3)}, ${r.longitude.toFixed(3)}`}
                  </span>
                  <Link
                    to={`/reports/${r.id}`}
                    className="inline-flex items-center space-x-1 text-xs font-semibold text-red-400 hover:text-red-300"
                  >
                    <span>Details & Map</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyReportsPage;
