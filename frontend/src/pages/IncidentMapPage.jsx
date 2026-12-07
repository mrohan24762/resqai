import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { 
  Filter, Layers, MapPin, Hospital, Flame, 
  ShieldAlert, Shield, Home, AlertCircle 
} from 'lucide-react';

// Custom icons by facility type
const hospitalIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const fireIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-orange.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const policeIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const shelterIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-violet.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const incidentIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const IncidentMapPage = () => {
  const [incidents, setIncidents] = useState([]);
  const [facilities, setFacilities] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [showIncidents, setShowIncidents] = useState(true);
  const [showHospitals, setShowHospitals] = useState(true);
  const [showFireStations, setShowFireStations] = useState(true);
  const [showPoliceStations, setShowPoliceStations] = useState(true);
  const [showShelters, setShowShelters] = useState(true);
  const [selectedIncidentCategory, setSelectedIncidentCategory] = useState('All');

  useEffect(() => {
    const loadMapData = async () => {
      try {
        const [repRes, facRes] = await Promise.all([
          api.get('/reports', { params: { limit: 50 } }),
          api.get('/facilities')
        ]);
        setIncidents(repRes.data.reports || []);
        setFacilities(facRes.data || []);
      } catch (err) {
        console.error("Failed to load map data:", err);
      } finally {
        setLoading(false);
      }
    };
    loadMapData();
  }, []);

  const filteredIncidents = incidents.filter(inc => {
    if (!showIncidents) return false;
    if (selectedIncidentCategory !== 'All' && inc.user_category !== selectedIncidentCategory) return false;
    return true;
  });

  const filteredFacilities = facilities.filter(fac => {
    if (fac.category === 'Hospital' && !showHospitals) return false;
    if (fac.category === 'Fire Station' && !showFireStations) return false;
    if (fac.category === 'Police Station' && !showPoliceStations) return false;
    if (fac.category === 'Relief Shelter' && !showShelters) return false;
    return true;
  });

  return (
    <div className="bg-slate-900 text-slate-100 min-h-screen py-6 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-4">
        {/* Title & Legend Controls */}
        <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 shadow-xl flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white flex items-center space-x-2">
              <MapPin className="w-6 h-6 text-emerald-400" />
              <span>Interactive Incident & Emergency Infrastructure Map</span>
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Geospatial view of active citizen reports and surrounding verified hospitals, fire stations, and shelters
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <button
              onClick={() => setShowIncidents(!showIncidents)}
              className={`px-3 py-1.5 rounded-lg font-semibold border transition ${
                showIncidents ? 'bg-red-950 text-red-300 border-red-800' : 'bg-slate-900 text-slate-500 border-slate-800'
              }`}
            >
              🔴 Incidents ({filteredIncidents.length})
            </button>

            <button
              onClick={() => setShowHospitals(!showHospitals)}
              className={`px-3 py-1.5 rounded-lg font-semibold border transition ${
                showHospitals ? 'bg-emerald-950 text-emerald-300 border-emerald-800' : 'bg-slate-900 text-slate-500 border-slate-800'
              }`}
            >
              🟢 Hospitals
            </button>

            <button
              onClick={() => setShowFireStations(!showFireStations)}
              className={`px-3 py-1.5 rounded-lg font-semibold border transition ${
                showFireStations ? 'bg-orange-950 text-orange-300 border-orange-800' : 'bg-slate-900 text-slate-500 border-slate-800'
              }`}
            >
              🟠 Fire Stations
            </button>

            <button
              onClick={() => setShowPoliceStations(!showPoliceStations)}
              className={`px-3 py-1.5 rounded-lg font-semibold border transition ${
                showPoliceStations ? 'bg-blue-950 text-blue-300 border-blue-800' : 'bg-slate-900 text-slate-500 border-slate-800'
              }`}
            >
              🔵 Police
            </button>

            <button
              onClick={() => setShowShelters(!showShelters)}
              className={`px-3 py-1.5 rounded-lg font-semibold border transition ${
                showShelters ? 'bg-purple-950 text-purple-300 border-purple-800' : 'bg-slate-900 text-slate-500 border-slate-800'
              }`}
            >
              🟣 Shelters
            </button>
          </div>
        </div>

        {/* Map Canvas */}
        <div className="h-[72vh] rounded-2xl overflow-hidden border border-slate-800 shadow-2xl relative">
          {loading ? (
            <div className="w-full h-full flex items-center justify-center bg-slate-950 text-slate-400">
              Loading geospatial infrastructure...
            </div>
          ) : (
            <MapContainer
              center={[12.9716, 77.5946]}
              zoom={12}
              style={{ height: "100%", width: "100%" }}
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />

              {/* Incidents Markers */}
              {filteredIncidents.map((inc) => (
                <Marker
                  key={`inc-${inc.id}`}
                  position={[inc.latitude, inc.longitude]}
                  icon={incidentIcon}
                >
                  <Popup>
                    <div className="p-1 max-w-xs text-xs">
                      <div className="font-bold text-red-600 mb-0.5">{inc.report_id}</div>
                      <div className="font-semibold text-slate-900">{inc.user_category} Incident</div>
                      <p className="text-slate-600 mt-1 line-clamp-2">{inc.description}</p>
                      <div className="mt-2 text-slate-500">
                        Status: <strong>{inc.status}</strong>
                      </div>
                      <Link
                        to={`/reports/${inc.id}`}
                        className="mt-2 text-xs text-blue-600 hover:underline block font-semibold"
                      >
                        Open Incident Details →
                      </Link>
                    </div>
                  </Popup>
                </Marker>
              ))}

              {/* Facilities Markers */}
              {filteredFacilities.map((fac) => {
                let icon = hospitalIcon;
                if (fac.category === 'Fire Station') icon = fireIcon;
                else if (fac.category === 'Police Station') icon = policeIcon;
                else if (fac.category === 'Relief Shelter') icon = shelterIcon;

                return (
                  <Marker
                    key={`fac-${fac.id}`}
                    position={[fac.latitude, fac.longitude]}
                    icon={icon}
                  >
                    <Popup>
                      <div className="p-1 max-w-xs text-xs">
                        <div className="font-bold text-slate-900">{fac.name}</div>
                        <div className="text-slate-600 mt-0.5 font-medium">{fac.category}</div>
                        <div className="text-slate-500 mt-1">{fac.address}</div>
                        <div className="text-[10px] text-slate-400 mt-1">Source: {fac.source}</div>
                      </div>
                    </Popup>
                  </Marker>
                );
              })}
            </MapContainer>
          )}
        </div>
      </div>
    </div>
  );
};

export default IncidentMapPage;
