import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { 
  ShieldAlert, Activity, AlertTriangle, CheckCircle2, 
  MapPin, PhoneCall, Radio, Clock 
} from 'lucide-react';

const EmergencyAuthorityDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAuthorityDashboard = async () => {
      try {
        const res = await api.get('/authority/dashboard');
        setData(res.data);
      } catch (err) {
        console.error("Failed to load authority view:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchAuthorityDashboard();
  }, []);

  if (loading) {
    return <div className="p-12 text-center text-white bg-slate-900 min-h-screen">Connecting to coordination channel...</div>;
  }

  const { disclaimer, active_incidents_count, critical_count, high_priority_count, verified_incidents } = data || {};

  return (
    <div className="bg-slate-900 text-slate-100 min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Academic Prototype Banner */}
        <div className="bg-rose-950/80 border border-rose-800 p-4 rounded-2xl flex items-center space-x-3 text-rose-200 text-xs sm:text-sm">
          <Radio className="w-5 h-5 text-rose-400 flex-shrink-0 animate-pulse" />
          <p>
            <strong>Simulated Coordination Interface:</strong> This dashboard simulates an authorized Emergency Operations Center coordination environment. All reports shown have been verified by the administrator desk. Real emergency teams are not dispatched by this academic prototype.
          </p>
        </div>

        {/* Header */}
        <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 shadow-xl flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-rose-400 font-bold text-xs uppercase tracking-wider mb-1">
              <ShieldAlert className="w-4 h-4" />
              <span>Simulated Emergency Authority Desk</span>
            </div>
            <h1 className="text-3xl font-extrabold text-white">Emergency Response Coordination View</h1>
            <p className="text-sm text-slate-400 mt-1">
              Triage verified disaster reports and assign nearest responder facilities
            </p>
          </div>

          <div className="flex items-center space-x-3">
            <div className="px-4 py-2 bg-slate-900 rounded-xl border border-slate-800 text-center">
              <div className="text-[10px] text-slate-400 uppercase font-semibold">Active Verified</div>
              <div className="text-xl font-bold text-white">{active_incidents_count}</div>
            </div>
            <div className="px-4 py-2 bg-slate-900 rounded-xl border border-rose-900/60 text-center">
              <div className="text-[10px] text-rose-400 uppercase font-semibold">Critical</div>
              <div className="text-xl font-bold text-rose-400">{critical_count}</div>
            </div>
          </div>
        </div>

        {/* Verified Incidents Cards */}
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-white">Verified Incidents Ready for Coordination</h2>

          {verified_incidents && verified_incidents.length === 0 ? (
            <div className="p-12 text-center bg-slate-950 rounded-2xl border border-slate-800 text-slate-400">
              No active verified incidents at this moment.
            </div>
          ) : (
            verified_incidents.map((inc) => (
              <div
                key={inc.id}
                className="bg-slate-950 p-6 rounded-2xl border border-slate-800 shadow-xl hover:border-slate-700 transition"
              >
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-slate-800 gap-2">
                  <div className="flex items-center space-x-3">
                    <span className="font-mono text-base font-bold text-emerald-400 bg-emerald-950/80 px-2.5 py-0.5 rounded border border-emerald-800">
                      {inc.report_id}
                    </span>
                    <span className="text-base font-bold text-white">{inc.category} Incident</span>
                    <span className={`px-2.5 py-0.5 rounded text-xs font-bold ${
                      inc.priority === 'Critical' ? 'bg-red-950 text-red-300 border border-red-800' :
                      inc.priority === 'High' ? 'bg-orange-950 text-orange-300 border border-orange-800' :
                      'bg-yellow-950 text-yellow-300 border border-yellow-800'
                    }`}>
                      {inc.priority} Priority
                    </span>
                  </div>

                  <span className="text-xs text-slate-400">
                    Verified on {new Date(inc.created_at).toLocaleString()}
                  </span>
                </div>

                <div className="py-4 grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Description */}
                  <div className="md:col-span-2 space-y-2">
                    <p className="text-sm text-slate-300 leading-relaxed">
                      {inc.description}
                    </p>
                    {inc.location_text && (
                      <div className="flex items-center space-x-1.5 text-xs text-slate-400">
                        <MapPin className="w-4 h-4 text-emerald-400" />
                        <span>Coordinates / Location: <strong>{inc.location_text}</strong> ({inc.latitude.toFixed(4)}, {inc.longitude.toFixed(4)})</span>
                      </div>
                    )}
                    <div className="mt-3 p-3 bg-slate-900/80 rounded-xl border border-slate-800 text-xs">
                      <span className="text-slate-400 font-semibold">Desk Coordination Log: </span>
                      <span className="text-slate-200">{inc.coordination_notes}</span>
                    </div>
                  </div>

                  {/* Nearest Suggested Response Units */}
                  <div className="bg-slate-900 p-4 rounded-xl border border-slate-800">
                    <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                      Suggested Nearby Units (Haversine)
                    </h4>
                    <div className="space-y-2">
                      {inc.recommended_facilities && inc.recommended_facilities.map((fac) => (
                        <div key={fac.id} className="p-2 bg-slate-950 rounded-lg border border-slate-800 text-xs">
                          <div className="flex justify-between font-semibold text-white">
                            <span className="truncate max-w-[150px]">{fac.name}</span>
                            <span className="text-emerald-400 font-mono">{fac.distance_km} km</span>
                          </div>
                          <div className="text-[10px] text-slate-400 mt-0.5">{fac.category}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default EmergencyAuthorityDashboard;
