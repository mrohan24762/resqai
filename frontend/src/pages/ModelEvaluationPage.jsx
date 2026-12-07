import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { 
  BarChart3, CheckCircle2, Activity, Award, 
  Layers, ShieldAlert, Cpu, Sparkles 
} from 'lucide-react';

const ModelEvaluationPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        const res = await api.get('/admin/evaluation');
        setData(res.data);
      } catch (err) {
        console.error("Failed to load model evaluation:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchMetrics();
  }, []);

  if (loading) {
    return <div className="p-12 text-center text-white bg-slate-900 min-h-screen">Computing evaluation metrics...</div>;
  }

  const { classification, duplicate_detection, geospatial_verification } = data || {};
  const { confusion_matrix, classes, comparison } = classification || {};

  return (
    <div className="bg-slate-900 text-slate-100 min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 shadow-xl flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-indigo-400 font-bold text-xs uppercase tracking-wider mb-1">
              <Cpu className="w-4 h-4" />
              <span>AI/ML Empirical Evaluation Benchmarks</span>
            </div>
            <h1 className="text-3xl font-extrabold text-white">Model Performance & Validation Suite</h1>
            <p className="text-sm text-slate-400 mt-1">
              Real calculated performance metrics on disaster classification, duplicate detection, and geospatial matching
            </p>
          </div>
          <div className="px-4 py-2 bg-slate-900 rounded-xl border border-slate-800 text-right">
            <div className="text-xs text-slate-400">Selected Production Model</div>
            <div className="text-sm font-bold text-emerald-400">{classification?.model_name}</div>
          </div>
        </div>

        {/* Classification Metrics Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 shadow">
            <div className="text-xs text-slate-400 font-semibold uppercase">Overall Accuracy</div>
            <div className="text-3xl font-bold text-white mt-1">
              {((classification?.accuracy || 0) * 100).toFixed(1)}%
            </div>
            <div className="text-[11px] text-slate-500 mt-1">Stratified test split</div>
          </div>

          <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 shadow">
            <div className="text-xs text-slate-400 font-semibold uppercase">Weighted Precision</div>
            <div className="text-3xl font-bold text-sky-400 mt-1">
              {((classification?.precision_weighted || 0) * 100).toFixed(1)}%
            </div>
            <div className="text-[11px] text-slate-500 mt-1">Low false alarm rate</div>
          </div>

          <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 shadow">
            <div className="text-xs text-slate-400 font-semibold uppercase">Weighted Recall</div>
            <div className="text-3xl font-bold text-emerald-400 mt-1">
              {((classification?.recall_weighted || 0) * 100).toFixed(1)}%
            </div>
            <div className="text-[11px] text-slate-500 mt-1">Incident capture rate</div>
          </div>

          <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 shadow">
            <div className="text-xs text-slate-400 font-semibold uppercase">Weighted F1-Score</div>
            <div className="text-3xl font-bold text-amber-400 mt-1">
              {((classification?.f1_weighted || 0) * 100).toFixed(1)}%
            </div>
            <div className="text-[11px] text-slate-500 mt-1">Harmonic mean balance</div>
          </div>
        </div>

        {/* Model Comparison Table: Logistic Regression vs Linear SVM */}
        <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 shadow-xl">
          <h3 className="font-bold text-white text-base mb-4 flex items-center space-x-2">
            <Sparkles className="w-5 h-5 text-amber-400" />
            <span>Algorithm Comparison: Logistic Regression vs. Linear SVM</span>
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm text-slate-300">
              <thead className="bg-slate-900 text-slate-400 uppercase text-[11px] border-b border-slate-800">
                <tr>
                  <th className="px-5 py-3">Model Architecture</th>
                  <th className="px-5 py-3">Accuracy</th>
                  <th className="px-5 py-3">Precision</th>
                  <th className="px-5 py-3">Recall</th>
                  <th className="px-5 py-3">F1-Score</th>
                  <th className="px-5 py-3">Selection Outcome</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                <tr className="hover:bg-slate-900/40">
                  <td className="px-5 py-3.5 font-semibold text-white">Linear Support Vector Machine (LinearSVC)</td>
                  <td className="px-5 py-3.5">{((comparison?.linear_svm?.accuracy || 0) * 100).toFixed(1)}%</td>
                  <td className="px-5 py-3.5">{((comparison?.linear_svm?.precision || 0) * 100).toFixed(1)}%</td>
                  <td className="px-5 py-3.5">{((comparison?.linear_svm?.recall || 0) * 100).toFixed(1)}%</td>
                  <td className="px-5 py-3.5 font-bold text-emerald-400">{((comparison?.linear_svm?.f1 || 0) * 100).toFixed(1)}%</td>
                  <td className="px-5 py-3.5">
                    <span className="px-2.5 py-1 bg-emerald-950 text-emerald-300 border border-emerald-800 rounded font-semibold text-xs">
                      Selected (Higher F1)
                    </span>
                  </td>
                </tr>
                <tr className="hover:bg-slate-900/40">
                  <td className="px-5 py-3.5 font-semibold text-slate-300">Logistic Regression (TF-IDF)</td>
                  <td className="px-5 py-3.5">{((comparison?.logistic_regression?.accuracy || 0) * 100).toFixed(1)}%</td>
                  <td className="px-5 py-3.5">{((comparison?.logistic_regression?.precision || 0) * 100).toFixed(1)}%</td>
                  <td className="px-5 py-3.5">{((comparison?.logistic_regression?.recall || 0) * 100).toFixed(1)}%</td>
                  <td className="px-5 py-3.5 text-slate-400">{((comparison?.logistic_regression?.f1 || 0) * 100).toFixed(1)}%</td>
                  <td className="px-5 py-3.5">
                    <span className="px-2.5 py-1 bg-slate-900 text-slate-400 border border-slate-800 rounded text-xs">
                      Baseline
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Confusion Matrix Table */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 shadow-xl">
            <h3 className="font-bold text-white text-base mb-4">Empirical Confusion Matrix</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-center text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="py-2 text-left">Actual \ Pred</th>
                    {classes && classes.map(c => (
                      <th key={c} className="py-2 px-2">{c}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-mono">
                  {confusion_matrix && confusion_matrix.map((row, i) => (
                    <tr key={i} className="hover:bg-slate-900/40">
                      <td className="py-2.5 text-left font-sans font-semibold text-slate-300">{classes[i]}</td>
                      {row.map((val, j) => (
                        <td
                          key={j}
                          className={`py-2 px-2 ${
                            i === j && val > 0 ? 'bg-emerald-950/60 text-emerald-300 font-bold' : 'text-slate-400'
                          }`}
                        >
                          {val}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Duplicate Detection & Geospatial Benchmarks */}
          <div className="space-y-6">
            <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 shadow-xl">
              <h3 className="font-bold text-white text-base mb-3">Duplicate Detection Evaluation</h3>
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
                  <div className="text-[11px] text-slate-400">Precision</div>
                  <div className="text-xl font-bold text-white mt-1">
                    {((duplicate_detection?.precision || 0) * 100).toFixed(1)}%
                  </div>
                </div>
                <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
                  <div className="text-[11px] text-slate-400">Recall</div>
                  <div className="text-xl font-bold text-white mt-1">
                    {((duplicate_detection?.recall || 0) * 100).toFixed(1)}%
                  </div>
                </div>
                <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
                  <div className="text-[11px] text-slate-400">F1-Score</div>
                  <div className="text-xl font-bold text-amber-400 mt-1">
                    {((duplicate_detection?.f1 || 0) * 100).toFixed(1)}%
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 shadow-xl">
              <h3 className="font-bold text-white text-base mb-3">Geospatial Recommendation Verification</h3>
              <div className="space-y-2">
                {geospatial_verification && geospatial_verification.map((tc, idx) => (
                  <div key={idx} className="p-2.5 bg-slate-900 rounded-lg border border-slate-800 flex items-center justify-between text-xs">
                    <div>
                      <div className="font-semibold text-white">{tc.test_case}</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        Matched: {tc.top_match_name} ({tc.top_match_dist_km} km)
                      </div>
                    </div>
                    <span className="px-2 py-0.5 bg-emerald-950 text-emerald-300 font-bold rounded text-[11px]">
                      {tc.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ModelEvaluationPage;
