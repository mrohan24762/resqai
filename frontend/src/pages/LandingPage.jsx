import React from 'react';
import { Link } from 'react-router-dom';
import { 
  ShieldAlert, Brain, MapPin, CheckCircle2, 
  Layers, Users, ArrowRight, Activity, Flame, Waves, Wind, Mountain
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const LandingPage = () => {
  const { user } = useAuth();

  return (
    <div className="bg-slate-900 text-slate-100 min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-28 border-b border-slate-800">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-red-950/40 via-slate-900 to-slate-950 -z-10"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-red-950/80 border border-red-800/80 text-red-400 text-xs font-semibold mb-6 shadow-sm">
              <span className="flex h-2 w-2 rounded-full bg-red-500 animate-ping"></span>
              <span>Final-Year CSE AIML Decision-Support Platform</span>
            </div>
            
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white mb-6">
              AI-Powered Disaster Extraction & <span className="text-red-500">Geospatial Resource</span> Recommendation
            </h1>
            
            <p className="text-lg sm:text-xl text-slate-300 mb-10 leading-relaxed font-normal">
              A comprehensive decision-support system connecting citizens, administrative reviewers, and emergency authorities. Utilises NLP for needs extraction, supervised machine learning for disaster classification, and geospatial algorithms for nearby hospital, fire station, and shelter allocation.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                to={user ? "/report" : "/login"}
                className="w-full sm:w-auto px-8 py-3.5 rounded-lg bg-red-600 hover:bg-red-500 text-white font-semibold text-base shadow-lg shadow-red-600/30 flex items-center justify-center space-x-2 transition duration-200"
              >
                <ShieldAlert className="w-5 h-5" />
                <span>Report an Incident</span>
              </Link>

              <Link
                to="/map"
                className="w-full sm:w-auto px-8 py-3.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-base border border-slate-700 flex items-center justify-center space-x-2 transition duration-200"
              >
                <MapPin className="w-5 h-5 text-emerald-400" />
                <span>Explore Live Incident Map</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* How the Platform Works Workflow */}
      <section className="py-16 bg-slate-950 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-xs uppercase tracking-widest text-red-400 font-semibold mb-2">5-Stage Pipeline</h2>
            <h3 className="text-3xl font-bold text-white">How the ResQMap Engine Works</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
            <div className="bg-slate-900/80 p-6 rounded-xl border border-slate-800 relative">
              <div className="w-10 h-10 rounded-lg bg-red-950 text-red-400 flex items-center justify-center font-bold text-lg mb-4 border border-red-800">1</div>
              <h4 className="text-lg font-semibold text-white mb-2">Citizen Report</h4>
              <p className="text-xs text-slate-400 leading-relaxed">Citizen describes incident, marks location on map or GPS, and uploads photo.</p>
            </div>

            <div className="bg-slate-900/80 p-6 rounded-xl border border-slate-800 relative">
              <div className="w-10 h-10 rounded-lg bg-sky-950 text-sky-400 flex items-center justify-center font-bold text-lg mb-4 border border-sky-800">2</div>
              <h4 className="text-lg font-semibold text-white mb-2">ML Classification</h4>
              <p className="text-xs text-slate-400 leading-relaxed">TF-IDF Vectorizer + Calibrated Linear SVM predicts disaster category with confidence score.</p>
            </div>

            <div className="bg-slate-900/80 p-6 rounded-xl border border-slate-800 relative">
              <div className="w-10 h-10 rounded-lg bg-emerald-950 text-emerald-400 flex items-center justify-center font-bold text-lg mb-4 border border-emerald-800">3</div>
              <h4 className="text-lg font-semibold text-white mb-2">NLP Extraction</h4>
              <p className="text-xs text-slate-400 leading-relaxed">Extracts location markers and assistance needs (medical, rescue, shelter, fire, road access).</p>
            </div>

            <div className="bg-slate-900/80 p-6 rounded-xl border border-slate-800 relative">
              <div className="w-10 h-10 rounded-lg bg-amber-950 text-amber-400 flex items-center justify-center font-bold text-lg mb-4 border border-amber-800">4</div>
              <h4 className="text-lg font-semibold text-white mb-2">Duplicate Check</h4>
              <p className="text-xs text-slate-400 leading-relaxed">Cosine text similarity + Haversine distance flags possible duplicate reports for admin review.</p>
            </div>

            <div className="bg-slate-900/80 p-6 rounded-xl border border-slate-800 relative">
              <div className="w-10 h-10 rounded-lg bg-indigo-950 text-indigo-400 flex items-center justify-center font-bold text-lg mb-4 border border-indigo-800">5</div>
              <h4 className="text-lg font-semibold text-white mb-2">Resource Allocation</h4>
              <p className="text-xs text-slate-400 leading-relaxed">Haversine formula ranks closest verified hospitals, fire stations, and relief centers.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Supported Disaster Types */}
      <section className="py-16 bg-slate-900 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-xs uppercase tracking-widest text-red-400 font-semibold mb-2">Categories</h2>
            <h3 className="text-3xl font-bold text-white">Supervised Classification Categories</h3>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            <div className="p-5 rounded-xl bg-slate-800/60 border border-slate-700/60 text-center hover:border-blue-500/50 transition">
              <Waves className="w-8 h-8 text-blue-400 mx-auto mb-3" />
              <h4 className="font-semibold text-white">Flood</h4>
              <p className="text-xs text-slate-400 mt-1">Waterlogging, canal breach, submerged areas</p>
            </div>

            <div className="p-5 rounded-xl bg-slate-800/60 border border-slate-700/60 text-center hover:border-red-500/50 transition">
              <Flame className="w-8 h-8 text-orange-400 mx-auto mb-3" />
              <h4 className="font-semibold text-white">Fire</h4>
              <p className="text-xs text-slate-400 mt-1">Warehouse, LPG blast, building, wildfire</p>
            </div>

            <div className="p-5 rounded-xl bg-slate-800/60 border border-slate-700/60 text-center hover:border-amber-500/50 transition">
              <Mountain className="w-8 h-8 text-amber-500 mx-auto mb-3" />
              <h4 className="font-semibold text-white">Landslide</h4>
              <p className="text-xs text-slate-400 mt-1">Mudslides, rockfall, ghat road cutoffs</p>
            </div>

            <div className="p-5 rounded-xl bg-slate-800/60 border border-slate-700/60 text-center hover:border-cyan-500/50 transition">
              <Wind className="w-8 h-8 text-cyan-400 mx-auto mb-3" />
              <h4 className="font-semibold text-white">Storm</h4>
              <p className="text-xs text-slate-400 mt-1">Cyclones, gales, fallen transformers</p>
            </div>

            <div className="p-5 rounded-xl bg-slate-800/60 border border-slate-700/60 text-center hover:border-slate-500/50 transition">
              <Layers className="w-8 h-8 text-slate-400 mx-auto mb-3" />
              <h4 className="font-semibold text-white">Other / Routine</h4>
              <p className="text-xs text-slate-400 mt-1">Municipal queries, non-emergency events</p>
            </div>
          </div>
        </div>
      </section>

      {/* Role Demonstration Showcase */}
      <section className="py-16 bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-xs uppercase tracking-widest text-red-400 font-semibold mb-2">Role Access</h2>
            <h3 className="text-3xl font-bold text-white">Three Interactive System Roles</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-slate-900 p-6 rounded-xl border border-slate-800 shadow-md">
              <div className="p-3 bg-sky-950 text-sky-400 rounded-lg w-fit mb-4">
                <Users className="w-6 h-6" />
              </div>
              <h4 className="text-xl font-bold text-white mb-2">1. Citizen / Public</h4>
              <p className="text-sm text-slate-400 mb-4">
                Submit incident reports with interactive map coordinate picker, track status timeline, and view nearby emergency services.
              </p>
              <div className="bg-slate-800/80 p-3 rounded-lg text-xs font-mono text-slate-300">
                Demo: <strong>citizen@resqmap.org</strong><br />
                Pass: <strong>Citizen@123</strong>
              </div>
            </div>

            <div className="bg-slate-900 p-6 rounded-xl border border-amber-900/60 shadow-md">
              <div className="p-3 bg-amber-950 text-amber-400 rounded-lg w-fit mb-4">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <h4 className="text-xl font-bold text-white mb-2">2. Administrator Reviewer</h4>
              <p className="text-sm text-slate-400 mb-4">
                Verify or reject reports with mandatory reasons, inspect AI predictions, inspect duplicate candidates, and assign priority.
              </p>
              <div className="bg-slate-800/80 p-3 rounded-lg text-xs font-mono text-amber-200/90">
                Demo: <strong>admin@resqmap.org</strong><br />
                Pass: <strong>Admin@123</strong>
              </div>
            </div>

            <div className="bg-slate-900 p-6 rounded-xl border border-rose-900/60 shadow-md">
              <div className="p-3 bg-rose-950 text-rose-400 rounded-lg w-fit mb-4">
                <Activity className="w-6 h-6" />
              </div>
              <h4 className="text-xl font-bold text-white mb-2">3. Emergency Authority</h4>
              <p className="text-sm text-slate-400 mb-4">
                Simulated response view showing verified incidents, tactical priorities, and nearest recommended response units.
              </p>
              <div className="bg-slate-800/80 p-3 rounded-lg text-xs font-mono text-rose-200/90">
                Demo: <strong>authority@resqmap.org</strong><br />
                Pass: <strong>Authority@123</strong>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
