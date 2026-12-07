import React from 'react';
import { AlertTriangle, ShieldCheck, HeartPulse, GraduationCap } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-slate-950 text-slate-400 border-t border-slate-800 mt-auto">
      {/* Official Required Academic Disclaimer Banner */}
      <div className="bg-amber-950/40 border-b border-amber-900/60 py-3.5 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex items-start space-x-3 text-amber-200/90 text-xs sm:text-sm">
          <AlertTriangle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong className="font-semibold text-amber-300">Academic Prototype Disclaimer:</strong> This platform is an academic disaster information and decision-support prototype. AI-generated classifications and extracted information require human verification. Mapped facilities may not have current availability or capacity information. This application does not replace official emergency services and does not automatically dispatch rescue teams. For an actual emergency, contact the appropriate official emergency services.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <div className="flex items-center space-x-2 text-white font-bold text-lg mb-3">
              <span className="p-1.5 bg-red-600 rounded text-white inline-block">
                <HeartPulse className="w-4 h-4" />
              </span>
              <span>ResQMap Platform</span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed mb-4 max-w-md">
              AI-Based Disaster Information Extraction and Geospatial Emergency Resource Recommendation System. Final-Year BE Computer Science & Engineering (Artificial Intelligence and Machine Learning) Project.
            </p>
            <div className="flex items-center space-x-2 text-xs text-slate-500">
              <GraduationCap className="w-4 h-4 text-slate-400" />
              <span>BE CSE (AIML) Final Year Capstone Project</span>
            </div>
          </div>

          <div>
            <h4 className="text-white text-sm font-semibold uppercase tracking-wider mb-3">AI & Modules</h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>TF-IDF & Linear SVM / LogReg</li>
              <li>NLP Assistance Needs Extraction</li>
              <li>Spatiotemporal Duplicate Detection</li>
              <li>Haversine Facility Recommendation</li>
            </ul>
          </div>

          <div>
            <h4 className="text-white text-sm font-semibold uppercase tracking-wider mb-3">Decision Support</h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>Citizen Incident Reporting</li>
              <li>Officer Verification Workflow</li>
              <li>Simulated Authority Coordination</li>
              <li>Live Empirical Model Evaluation</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-800/80 mt-8 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500">
          <p>© 2026 ResQMap Academic Decision-Support Prototype. All rights reserved.</p>
          <p className="mt-2 sm:mt-0">Built with React, FastAPI, Scikit-learn, Leaflet & Tailwind CSS.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
