import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { 
  ShieldCheck, AlertTriangle, XCircle, HelpCircle, 
  Copy, ArrowLeft, Brain, Activity, Clock, CheckCircle2 
} from 'lucide-react';

const incidentIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const AdminReportReviewPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Review Form Controls
  const [action, setAction] = useState('verify');
  const [priority, setPriority] = useState('Medium');
  const [reason, setReason] = useState('');
  const [adminNotes, setAdminNotes] = useState('');
  const [reviewing, setReviewing] = useState(false);

  useEffect(() => {
    const fetchReport = async () => {
      try {
        const res = await api.get(`/reports/${id}`);
        setReport(res.data);
        if (res.data.priority) setPriority(res.data.priority);
        if (res.data.admin_notes) setAdminNotes(res.data.admin_notes);
      } catch (err) {
        console.error("Failed to load report:", err);
        setError("Report not found.");
      } finally {
        setLoading(false);
      }
    };
    fetchReport();
  }, [id]);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if ((action === 'reject' || action === 'request_info') && !reason.trim()) {
      setError(`A specific justification reason is mandatory when choosing '${action}'.`);
      return;
    }

    setReviewing(true);

    try {
      const res = await api.patch(`/reports/${id}/review`, {
        action,
        reason: reason.trim() || undefined,
        priority,
        admin_notes: adminNotes.trim() || undefined
      });

      setReport(res.data);
      setSuccessMsg(`Report successfully updated to '${res.data.status}'!`);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.detail || "Failed to update review status.");
    } finally {
      setReviewing(false);
    }
  };

  if (loading) {
    return <div className="p-12 text-center text-white bg-slate-900 min-h-screen">Loading review workspace...</div>;
  }

  if (!report) {
    return <div className="p-12 text-center text-red-400 bg-slate-900 min-h-screen">Report not found.</div>;
  }

  return (
    <div className="bg-slate-900 text-slate-100 min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <Link to="/admin/reports" className="inline-flex items-center space-x-1.5 text-sm text-slate-400 hover:text-white">
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Report Management</span>
        </Link>

        {/* Header */}
        <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 shadow-xl flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="flex items-center space-x-3 mb-2">
              <span className="font-mono text-xl font-bold text-amber-400 bg-amber-950/80 px-3 py-0.5 rounded border border-amber-800">
                {report.report_id}
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-slate-800 text-slate-200 border border-slate-700">
                Current Status: {report.status}
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Submitted by <strong>{report.user_name}</strong> on {new Date(report.created_at).toLocaleString()}
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <span className="text-xs text-slate-400">Reported Category:</span>
            <span className="px-3 py-1 bg-red-950 text-red-300 font-bold rounded border border-red-800 text-xs">
              {report.user_category}
            </span>
          </div>
        </div>

        {error && (
          <div className="p-4 bg-red-950/80 border border-red-800 rounded-xl text-red-300 text-sm flex items-center space-x-2">
            <AlertTriangle className="w-5 h-5 flex-shrink-0 text-red-400" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="p-4 bg-emerald-950/80 border border-emerald-800 rounded-xl text-emerald-300 text-sm flex items-center space-x-2">
            <CheckCircle2 className="w-5 h-5 flex-shrink-0 text-emerald-400" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* 2-Column Review Interface */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: Evidence & AI Analysis */}
          <div className="lg:col-span-2 space-y-6">
            {/* Description & Photo */}
            <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 shadow-lg">
              <h3 className="font-bold text-white text-base mb-3">Citizen Description</h3>
              <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-wrap bg-slate-900/60 p-4 rounded-xl border border-slate-800">
                {report.description}
              </p>

              {report.location_text && (
                <div className="mt-3 text-xs text-slate-400">
                  Landmark Mentioned: <strong>{report.location_text}</strong>
                </div>
              )}

              {report.image_path && (
                <div className="mt-4">
                  <h4 className="text-xs font-semibold text-slate-400 mb-2">Uploaded Incident Photo:</h4>
                  <img src={report.image_path} alt="Incident" className="max-h-60 rounded-xl border border-slate-700" />
                </div>
              )}
            </div>

            {/* AI Model Prediction Details */}
            <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 shadow-lg">
              <div className="flex items-center space-x-2 text-sky-400 font-bold text-sm mb-4">
                <Brain className="w-5 h-5" />
                <span>AI Supervised Machine Learning Evaluation</span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-900 p-4 rounded-xl border border-slate-800">
                  <div className="text-xs text-slate-400">Predicted Category</div>
                  <div className="text-lg font-bold text-white mt-1">{report.predicted_category || "Uncertain"}</div>
                  {report.model_score && (
                    <div className="text-xs text-slate-400 mt-1">
                      Probability / Confidence: {(report.model_score * 100).toFixed(1)}%
                    </div>
                  )}
                </div>

                <div className="bg-slate-900 p-4 rounded-xl border border-slate-800">
                  <div className="text-xs text-slate-400">Assistance Needs Inferred</div>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {report.assistance_needs && Object.entries(report.assistance_needs).filter(([_, v]) => v).map(([k]) => (
                      <span key={k} className="px-2 py-0.5 bg-red-950 text-red-300 border border-red-800 rounded text-xs uppercase font-semibold">
                        {k.replace('_', ' ')}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Spatiotemporal Duplicate Candidates Panel */}
            <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 shadow-lg">
              <div className="flex items-center space-x-2 text-amber-400 font-bold text-sm mb-3">
                <Copy className="w-4 h-4" />
                <span>Spatiotemporal Duplicate Detection Engine</span>
              </div>

              {(!report.duplicate_candidates || report.duplicate_candidates.length === 0) ? (
                <p className="text-xs text-slate-400">
                  No duplicate candidate reports detected within the geographic and time threshold.
                </p>
              ) : (
                <div className="space-y-3">
                  <p className="text-xs text-slate-400">
                    The system identified {report.duplicate_candidates.length} potential duplicate candidates based on TF-IDF cosine text similarity and Haversine proximity:
                  </p>
                  {report.duplicate_candidates.map((dup) => (
                    <div key={dup.id} className="p-3 bg-slate-900 rounded-xl border border-amber-900/40 text-xs">
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="font-mono font-bold text-amber-300">{dup.candidate_report_code}</span>
                        <span className="text-slate-400">Status: {dup.candidate_status}</span>
                      </div>
                      <p className="text-slate-300 italic mb-2">"{dup.candidate_description}"</p>
                      <div className="flex items-center space-x-4 text-[11px] text-slate-400 font-mono">
                        <span>Text Similarity: <strong>{(dup.text_similarity * 100).toFixed(1)}%</strong></span>
                        <span>Distance: <strong>{dup.distance_km} km</strong></span>
                        <span>Time Gap: <strong>{dup.time_gap_minutes} mins</strong></span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Review Action Form & Geospatial Pin */}
          <div className="space-y-6">
            {/* Review Form */}
            <form onSubmit={handleReviewSubmit} className="bg-slate-950 p-6 rounded-2xl border border-slate-800 shadow-xl space-y-5">
              <h3 className="font-bold text-white text-base border-b border-slate-800 pb-3">
                Official Review Decision
              </h3>

              {/* Action Selector */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-2">Select Action</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setAction('verify')}
                    className={`py-2 px-3 rounded-lg text-xs font-bold border transition ${
                      action === 'verify' ? 'bg-emerald-600 text-white border-emerald-500' : 'bg-slate-900 text-slate-400 border-slate-800'
                    }`}
                  >
                    Verify
                  </button>

                  <button
                    type="button"
                    onClick={() => setAction('reject')}
                    className={`py-2 px-3 rounded-lg text-xs font-bold border transition ${
                      action === 'reject' ? 'bg-red-600 text-white border-red-500' : 'bg-slate-900 text-slate-400 border-slate-800'
                    }`}
                  >
                    Reject
                  </button>

                  <button
                    type="button"
                    onClick={() => setAction('request_info')}
                    className={`py-2 px-3 rounded-lg text-xs font-bold border transition ${
                      action === 'request_info' ? 'bg-sky-600 text-white border-sky-500' : 'bg-slate-900 text-slate-400 border-slate-800'
                    }`}
                  >
                    Request Info
                  </button>

                  <button
                    type="button"
                    onClick={() => setAction('mark_duplicate')}
                    className={`py-2 px-3 rounded-lg text-xs font-bold border transition ${
                      action === 'mark_duplicate' ? 'bg-amber-600 text-white border-amber-500' : 'bg-slate-900 text-slate-400 border-slate-800'
                    }`}
                  >
                    Mark Duplicate
                  </button>
                </div>
              </div>

              {/* Priority */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Assign Priority Level
                </label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white"
                >
                  <option value="Low">Low Priority</option>
                  <option value="Medium">Medium Priority</option>
                  <option value="High">High Priority</option>
                  <option value="Critical">Critical Priority</option>
                </select>
              </div>

              {/* Mandatory Reason for Reject / Request Info */}
              {(action === 'reject' || action === 'request_info') && (
                <div>
                  <label className="block text-xs font-semibold text-red-400 mb-1">
                    Justification Reason (Mandatory) *
                  </label>
                  <textarea
                    required
                    rows={2}
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Enter explicit reason for rejecting or requesting more info..."
                    className="w-full px-3 py-2 bg-slate-900 border border-red-800 rounded-lg text-xs text-white"
                  />
                </div>
              )}

              {/* Internal Admin Notes */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Internal Administrative Notes (Private)
                </label>
                <textarea
                  rows={3}
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  placeholder="Notes for fellow reviewers and coordination units..."
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white"
                />
              </div>

              <button
                type="submit"
                disabled={reviewing}
                className="w-full py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-lg transition shadow-lg shadow-amber-500/20"
              >
                {reviewing ? "Updating..." : "Commit Review Decision"}
              </button>
            </form>

            {/* Miniature Map Pin */}
            <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 shadow-lg">
              <h4 className="text-xs font-bold text-white mb-2">Report Location Pin</h4>
              <div className="h-48 rounded-xl overflow-hidden border border-slate-800">
                <MapContainer
                  center={[report.latitude, report.longitude]}
                  zoom={13}
                  style={{ height: "100%", width: "100%" }}
                >
                  <TileLayer
                    attribution='&copy; OpenStreetMap'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  <Marker position={[report.latitude, report.longitude]} icon={incidentIcon} />
                </MapContainer>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminReportReviewPage;
