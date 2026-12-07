import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Navigation, Crosshair, MapPin } from 'lucide-react';

// Custom Marker Icon to prevent Leaflet asset bundling issues
const customMarkerIcon = new L.Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

// Helper component to center map when position changes programmatically
function ChangeMapView({ coords }) {
  const map = useMap();
  useEffect(() => {
    if (coords && coords[0] && coords[1]) {
      map.setView(coords, map.getZoom());
    }
  }, [coords, map]);
  return null;
}

// Map click listener
function LocationMarker({ position, setPosition }) {
  useMapEvents({
    click(e) {
      setPosition([e.latlng.lat, e.latlng.lng]);
    },
  });

  return position === null ? null : (
    <Marker 
      position={position} 
      icon={customMarkerIcon}
      draggable={true}
      eventHandlers={{
        dragend: (e) => {
          const marker = e.target;
          const pos = marker.getLatLng();
          setPosition([pos.lat, pos.lng]);
        }
      }}
    />
  );
}

const MapLocationPicker = ({ latitude, longitude, onLocationChange }) => {
  const [position, setPosition] = useState([latitude || 12.9716, longitude || 77.5946]);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsError, setGpsError] = useState('');

  useEffect(() => {
    if (latitude && longitude && (latitude !== position[0] || longitude !== position[1])) {
      setPosition([latitude, longitude]);
    }
  }, [latitude, longitude]);

  const handlePositionChange = (newPos) => {
    setPosition(newPos);
    onLocationChange(newPos[0], newPos[1]);
  };

  const handleGpsClick = () => {
    if (!navigator.geolocation) {
      setGpsError("Geolocation is not supported by your browser.");
      return;
    }

    setGpsLoading(true);
    setGpsError('');

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        handlePositionChange([lat, lon]);
        setGpsLoading(false);
      },
      (err) => {
        setGpsError(`Unable to retrieve GPS: ${err.message}. Please click map manually.`);
        setGpsLoading(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="text-slate-400">
          Click map or drag the pin to set incident location coordinates:
        </span>
        <button
          type="button"
          onClick={handleGpsClick}
          disabled={gpsLoading}
          className="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-sky-400 border border-slate-700 rounded-md font-medium transition"
        >
          <Navigation className="w-3.5 h-3.5" />
          <span>{gpsLoading ? "Acquiring GPS..." : "Use My GPS Location"}</span>
        </button>
      </div>

      {gpsError && (
        <div className="p-2 bg-amber-950/60 border border-amber-900/60 rounded text-amber-300 text-xs">
          {gpsError}
        </div>
      )}

      {/* Leaflet Map Canvas */}
      <div className="h-64 sm:h-72 w-full rounded-xl overflow-hidden border border-slate-700 shadow-inner">
        <MapContainer
          center={position}
          zoom={13}
          scrollWheelZoom={true}
          style={{ height: "100%", width: "100%" }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <ChangeMapView coords={position} />
          <LocationMarker position={position} setPosition={handlePositionChange} />
        </MapContainer>
      </div>

      {/* Manual Coordinate Override Inputs */}
      <div className="grid grid-cols-2 gap-3 pt-1">
        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1">Latitude</label>
          <input
            type="number"
            step="0.0001"
            value={position[0]}
            onChange={(e) => handlePositionChange([parseFloat(e.target.value) || 0, position[1]])}
            className="w-full px-3 py-1.5 bg-slate-900 border border-slate-700 rounded text-xs text-white"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1">Longitude</label>
          <input
            type="number"
            step="0.0001"
            value={position[1]}
            onChange={(e) => handlePositionChange([position[0], parseFloat(e.target.value) || 0])}
            className="w-full px-3 py-1.5 bg-slate-900 border border-slate-700 rounded text-xs text-white"
          />
        </div>
      </div>
    </div>
  );
};

export default MapLocationPicker;
