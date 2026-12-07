import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { 
  ShieldAlert, MapPin, Clock, Brain, Activity, 
  Hospital, Phone, ShieldCheck, ArrowLeft, AlertCircle 
} from 'lucide-react';

const incidentIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const facilityIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const ReportDetailsPage = () => {
  const { id } = useParams();
  const [report, setReport] = useState(null);
  const [facilities, setFacilities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchReportData = async () => {
      try {
        const res = await api.get(`/reports/${id}`);
        setReport(res.data);

        // Fetch nearby recommended facilities based on incident coordinates
        const facRes = await api.get('/facilities/nearby', {
          params: {
            latitude: res.data.latitude,
            longitude: res.data.longitude,
            radius_km: 25.0,
            limit: 6
          }
        });
        setFacilities(facRes.data);
      } catch (err) {
        console.error(err);
        setError("Failed to load report details.");
      } finally {
        setLoading(false);
      }
    };

    fetchReportData();
  }, [id]);

  if (loading) {
    return <div className="p-12 text-center text-white bg-slate-900 min-h-screen">Loading incident record...</div>;
  }

  if (error || !report) {
    return (
      <div className="p-12 text-center text-red-400 bg-slate-900 min-h-screen">
        <AlertCircle className="w-12 h-12 mx-auto mb-2" />
        <p>{error || "Report not found"}</p>
        <Link to="/my-reports" className="text-white underline mt-4 inline-block text-sm">
          Return to My Reports
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-slate-900 text-slate-100 min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Navigation Breadcrumb */}
        <Link to="/my-reports" className="inline-flex items-center space-x-1.5 text-sm text-slate-400 hover:text-white">
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Reports</span>
        </Link>

        {/* Header Banner */}
        <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 shadow-xl flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="flex items-center space-x-3 mb-2">
              <span className="font-mono text-lg font-bold text-emerald-400 bg-emerald-950/80 px-3 py-0.5 rounded border border-emerald-800">
                {report.report_id}
              </span>
              <span className={`px-3 py-1 rounded-full text-xs font-bold border ${
                report.status === 'Verified' ? 'bg-emerald-950 text-emerald-300 border-emerald-800' :
                report.status === 'Pending Review' ? 'bg-amber-950 text-amber-300 border-amber-800' :
                report.status === 'Rejected' ? 'bg-red-950 text-red-300 border-red-800' :
                'bg-slate-800 text-slate-300 border-slate-700'
              }`}>
                {report.status}
              </span>
              {report.priority && (
                <span className="px-2.5 py-0.5 bg-rose-950 text-rose-300 border border-rose-800 rounded text-xs font-semibold">
                  Priority: {report.priority}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400">
              Submitted on {new Date(report.created_at).toLocaleString()} by {report.user_name}
            </p>
          </div>

          <div className="text-right">
            <span className="px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-sm font-semibold text-slate-200">
              Category: {report.user_category}
            </span>
          </div>
        </div>

        {/* 2-Column Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: Report Details & AI Inference */}
          <div className="lg:col-span-2 space-y-6">
            {/* Description Card */}
            <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 shadow-lg">
              <h3 className="font-bold text-white text-base mb-3">Citizen Incident Description</h3>
              <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-wrap">
                {report.description}
              </p>

              {report.location_text && (
                <div className="mt-4 pt-4 border-t border-slate-800/80 flex items-center space-x-2 text-xs text-slate-400">
                  <MapPin className="w-4 h-4 text-emerald-400" />
                  <span>Landmark / Location: <strong>{report.location_text}</strong></span>
                </div>
              )}

              {report.image_path && (
                <div className="mt-4">
                  <h4 className="text-xs font-semibold text-slate-400 mb-2">Uploaded Incident Photo:</h4>
                  <img
                    src={report.image_path}
                    alt="Incident Report Photo"
                    className="max-h-64 rounded-xl border border-slate-700 object-cover"
                  />
                </div>
              )}
            </div>

            {/* AI Classification & NLP Analysis Module */}
            <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 shadow-lg">
              <div className="flex items-center space-x-2 text-sky-400 font-bold text-sm mb-4">
                <Brain className="w-5 h-5" />
                <span>AI & NLP Automated Extraction Findings</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-slate-900 p-4 rounded-xl border border-slate-800">
                  <div className="text-xs text-slate-400 font-semibold mb-1">Predicted Category</div>
                  <div className="text-lg font-bold text-white">{report.predicted_category || "Uncertain"}</div>
                  {report.model_score && (
                    <div className="text-xs text-slate-400 mt-1">
                      Confidence Score: {(report.model_score * 100).toFixed(1)}%
                    </div>
                  )}
                </div>

                <div className="bg-slate-900 p-4 rounded-xl border border-slate-800">
                  <div className="text-xs text-slate-400 font-semibold mb-1">Location Mentions Detected</div>
                  <div className="text-sm font-medium text-slate-200">
                    {report.extracted_entities?.locations?.join(', ') || "Unknown"}
                  </div>
                </div>
              </div>

              {/* Assistance Needs */}
              <div className="mt-4">
                <div className="text-xs text-slate-400 font-semibold mb-2">Assistance Requirements Detected:</div>
                <div className="flex flex-wrap gap-2">
                  {report.assistance_needs && Object.entries(report.assistance_needs).map(([need, active]) => (
                    <span
                      key={need}
                      className={`px-3 py-1 rounded-full text-xs font-semibold border ${
                        active
                          ? 'bg-red-950 text-red-300 border-red-800 font-bold'
                          : 'bg-slate-900 text-slate-500 border-slate-800 line-through opacity-60'
                      }`}
                    >
                      {need.replace('_', ' ').toUpperCase()}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Status Timeline History */}
            <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 shadow-lg">
              <div className="flex items-center space-x-2 text-white font-bold text-sm mb-4">
                <Clock className="w-4 h-4 text-sky-400" />
                <span>Incident Status Audit Timeline</span>
              </div>

              <div className="space-y-4">
                {report.status_history && report.status_history.map((hist, idx) => (
                  <div key={hist.id} className="relative pl-6 pb-2 border-l border-slate-800 last:border-none">
                    <div className="absolute -left-1.5 top-0 w-3 h-3 rounded-full bg-red-500 border border-slate-900"></div>
                    <div className="text-xs font-semibold text-white">{hist.new_status}</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      {new Date(hist.changed_at).toLocaleString()} • Action by {hist.changed_by_name || "System"}
                    </div>
                    {hist.note && (
                      <div className="text-xs text-slate-300 mt-1 bg-slate-900/60 p-2 rounded border border-slate-800/80">
                        {hist.note}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Geospatial Map & Nearby Recommended Facilities */}
          <div className="space-y-6">
            {/* Interactive Leaflet Map */}
            <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 shadow-lg">
              <h3 className="font-bold text-white text-sm mb-3 flex items-center space-x-1.5">
                <MapPin className="w-4 h-4 text-emerald-400" />
                <span>Geospatial Incident Location</span>
              </h3>
              <div className="h-64 rounded-xl overflow-hidden border border-slate-800">
                <MapContainer
                  center={[report.latitude, report.longitude]}
                  zoom={13}
                  style={{ height: "100%", width: "100%" }}
                >
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  {/* Incident Marker */}
                  <Marker position={[report.latitude, report.longitude]} icon={incidentIcon}>
                    <Popup>
                      <div className="text-xs">
                        <strong>Incident {report.report_id}</strong><br />
                        {report.user_category}
                      </div>
                    </Popup>
                  </Marker>

                  {/* Nearby Recommended Facility Markers */}
                  {facilities.map((fac) => (
                    <Marker
                      key={fac.id}
                      position={[fac.latitude, fac.longitude]}
                      icon={facilityIcon}
                    >
                      <Popup>
                        <div className="text-xs">
                          <strong>{fac.name}</strong><br />
                          {fac.category} ({fac.distance_km} km away)
                        </div>
                      </Popup>
                    </Marker>
                  ))}
                </MapContainer>
              </div>
              <div className="text-[11px] text-slate-400 mt-2 font-mono text-center">
                Lat: {report.latitude.toFixed(4)}, Lon: {report.longitude.toFixed(4)}
              </div>
            </div>

            {/* Recommended Facilities List */}
            <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 shadow-lg">
              <h3 className="font-bold text-white text-sm mb-3 flex items-center justify-between">
                <span>Recommended Nearby Facilities</span>
                <span className="text-[10px] text-slate-500 font-normal">Haversine Calculated</span>
              </h3>

              <div className="space-y-3">
                {facilities.length === 0 ? (
                  <p className="text-xs text-slate-500">No emergency facilities found within radius.</p>
                ) : (
                  facilities.map((f) => (
                    <div key={f.id} className="p-3 bg-slate-900 rounded-xl border border-slate-800/80">
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="font-semibold text-xs text-white">{f.name}</div>
                          <div className="text-[11px] text-slate-400 mt-0.5">{f.address}</div>
                        </div>
                        <span className="text-xs font-mono font-bold text-emerald-400">
                          {f.distance_km} km
                        </span>
                      </div>
                      <div className="mt-2 flex items-center justify-between text-[10px] text-slate-500">
                        <span className="px-2 py-0.5 bg-slate-800 rounded text-slate-300 font-medium">
                          {f.category}
                        </span>
                        <span>Source: {f.source}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportDetailsPage;
