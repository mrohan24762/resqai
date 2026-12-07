import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import MapLocationPicker from '../components/MapLocationPicker';
import { 
  ShieldAlert, Send, Upload, AlertCircle, CheckCircle, 
  MapPin, Brain, Activity, ArrowRight, Info
} from 'lucide-react';

const CATEGORIES = ["Flood", "Fire", "Landslide", "Storm", "Other"];

const ReportDisasterPage = () => {
  const navigate = useNavigate();

  const [description, setDescription] = useState('');
  const [userCategory, setUserCategory] = useState('Flood');
  const [latitude, setLatitude] = useState(12.9716);
  const [longitude, setLongitude] = useState(77.5946);
  const [locationText, setLocationText] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [resultData, setResultData] = useState(null);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setError("Image size exceeds 5MB limit.");
        return;
      }
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleLocationChange = (lat, lon) => {
    setLatitude(lat);
    setLongitude(lon);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (description.trim().length < 10) {
      setError("Please provide a descriptive report (at least 10 characters).");
      return;
    }

    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append('description', description);
      formData.append('user_category', userCategory);
      formData.append('latitude', latitude.toString());
      formData.append('longitude', longitude.toString());
      if (locationText.trim()) {
        formData.append('location_text', locationText.trim());
      }
      if (imageFile) {
        formData.append('image', imageFile);
      }

      const res = await api.post('/reports', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      setResultData(res.data);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.detail || "Failed to submit disaster report. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-slate-900 text-slate-100 min-h-screen py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center space-x-2 text-red-500 font-bold text-sm uppercase tracking-wider mb-2">
            <ShieldAlert className="w-5 h-5" />
            <span>Citizen Incident Reporting Portal</span>
          </div>
          <h1 className="text-3xl font-extrabold text-white">Report a Disaster Incident</h1>
          <p className="text-slate-400 text-sm mt-1">
            Submit factual incident details. The ResQMap AI engine will automatically classify category, extract immediate assistance requirements, and match nearby facilities.
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-950/80 border border-red-800 rounded-xl flex items-center space-x-3 text-red-300 text-sm">
            <AlertCircle className="w-5 h-5 flex-shrink-0 text-red-400" />
            <span>{error}</span>
          </div>
        )}

        {/* Confirmation Modal upon Successful Submission */}
        {resultData && (
          <div className="mb-8 p-6 bg-slate-950 border-2 border-emerald-500/80 rounded-2xl shadow-2xl animate-fade-in">
            <div className="flex items-start justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center space-x-3">
                <div className="p-2.5 bg-emerald-950 text-emerald-400 rounded-xl border border-emerald-800">
                  <CheckCircle className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">Report Submitted Successfully!</h3>
                  <p className="text-sm text-slate-400">
                    Unique Report Tracking ID: <span className="font-mono font-bold text-emerald-400">{resultData.report_id}</span>
                  </p>
                </div>
              </div>
              <span className="px-3 py-1 bg-amber-950/80 text-amber-300 border border-amber-800 rounded-full text-xs font-semibold">
                Status: {resultData.status}
              </span>
            </div>

            {/* AI Analysis Result Showcase */}
            <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800">
                <div className="flex items-center space-x-2 text-xs text-sky-400 font-semibold mb-2">
                  <Brain className="w-4 h-4" />
                  <span>AI Supervised Classification</span>
                </div>
                <div className="flex items-baseline space-x-2">
                  <span className="text-lg font-bold text-white">{resultData.predicted_category || "Processing"}</span>
                  {resultData.model_score && (
                    <span className="text-xs text-slate-400">
                      (Confidence: {(resultData.model_score * 100).toFixed(1)}%)
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-400 mt-1">Evaluated by trained Linear Support Vector Machine.</p>
              </div>

              <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800">
                <div className="flex items-center space-x-2 text-xs text-emerald-400 font-semibold mb-2">
                  <Activity className="w-4 h-4" />
                  <span>NLP Extracted Assistance Needs</span>
                </div>
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {resultData.assistance_needs && Object.entries(resultData.assistance_needs).filter(([_, v]) => v).length > 0 ? (
                    Object.entries(resultData.assistance_needs)
                      .filter(([_, v]) => v)
                      .map(([k]) => (
                        <span key={k} className="px-2 py-0.5 bg-emerald-950 text-emerald-300 border border-emerald-800 rounded text-xs uppercase font-medium">
                          {k.replace('_', ' ')}
                        </span>
                      ))
                  ) : (
                    <span className="text-xs text-slate-400">Standard emergency protocol</span>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-end">
              <button
                onClick={() => navigate('/my-reports')}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-semibold rounded-lg transition"
              >
                Go to My Reports
              </button>
              <button
                onClick={() => navigate(`/reports/${resultData.id}`)}
                className="px-5 py-2 bg-red-600 hover:bg-red-500 text-white text-sm font-semibold rounded-lg flex items-center justify-center space-x-2 shadow-lg shadow-red-600/30 transition"
              >
                <span>View Full Details & Nearby Facilities</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Reporting Form */}
        <form onSubmit={handleSubmit} className="bg-slate-950 p-6 sm:p-8 rounded-2xl border border-slate-800 shadow-xl space-y-6">
          {/* Category Selection */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Disaster Category <span className="text-red-400">*</span>
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              {CATEGORIES.map((cat) => (
                <button
                  type="button"
                  key={cat}
                  onClick={() => setUserCategory(cat)}
                  className={`py-2.5 px-3 rounded-lg text-xs sm:text-sm font-semibold border transition text-center ${
                    userCategory === cat
                      ? 'bg-red-600 text-white border-red-500 shadow-md shadow-red-600/20'
                      : 'bg-slate-900 text-slate-400 border-slate-800 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Description */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-sm font-medium text-slate-300">
                Disaster Description <span className="text-red-400">*</span>
              </label>
              <span className="text-xs text-slate-500">{description.length}/2000 chars</span>
            </div>
            <textarea
              required
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe what happened, current hazards, stranded persons, fire conditions, or medical assistance required..."
              className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-red-500 text-sm leading-relaxed"
            />
          </div>

          {/* Location Landmark Text */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">
              Landmark / Location Address Description
            </label>
            <input
              type="text"
              value={locationText}
              onChange={(e) => setLocationText(e.target.value)}
              placeholder="e.g. Near Lake North Gate, Ring Road Junction"
              className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-red-500 text-sm"
            />
          </div>

          {/* Interactive Geospatial Map Coordinate Picker */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Incident Geolocation Coordinates <span className="text-red-400">*</span>
            </label>
            <MapLocationPicker
              latitude={latitude}
              longitude={longitude}
              onLocationChange={handleLocationChange}
            />
          </div>

          {/* Optional Incident Image Upload */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Incident Photo (Optional)
            </label>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <label className="cursor-pointer inline-flex items-center space-x-2 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 rounded-lg text-xs font-semibold transition">
                <Upload className="w-4 h-4 text-slate-400" />
                <span>Choose Image (JPG, PNG, WEBP)</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </label>

              {imageFile && (
                <span className="text-xs text-slate-400 font-mono">
                  {imageFile.name} ({(imageFile.size / 1024).toFixed(1)} KB)
                </span>
              )}
            </div>

            {imagePreview && (
              <div className="mt-3 relative w-36 h-28 rounded-lg overflow-hidden border border-slate-700">
                <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => { setImageFile(null); setImagePreview(null); }}
                  className="absolute top-1 right-1 bg-slate-900/80 text-white rounded-full p-1 text-xs hover:bg-red-600"
                >
                  ✕
                </button>
              </div>
            )}
          </div>

          {/* Submit Button */}
          <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
            <span className="text-xs text-slate-500">
              * Reports are reviewed by authorised officers before dispatch.
            </span>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 bg-red-600 hover:bg-red-500 text-white font-semibold rounded-lg shadow-lg shadow-red-600/30 transition disabled:opacity-50 text-sm flex items-center space-x-2"
            >
              {submitting ? (
                <span>Analysing & Submitting...</span>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>Submit Incident Report</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ReportDisasterPage;
