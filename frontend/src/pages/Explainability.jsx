import React, { useState, useEffect } from 'react';
import { BrainCircuit, Activity, CheckCircle2, AlertOctagon, RefreshCw, Server, Target, Crosshair, RotateCcw, Award, AlertTriangle } from 'lucide-react';
import { AreaChart, Area, LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';
import axios from 'axios';

const getSettings = () => {
  const local = localStorage.getItem('urban_dt_settings');
  return local ? JSON.parse(local) : { backendUrl: 'http://localhost:8000' };
};

const Explainability = () => {
  const [sysConfig, setSysConfig] = useState(getSettings());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastSynced, setLastSynced] = useState("Pending...");

  const [metrics, setMetrics] = useState(null);

  const calculateKPIs = (cm) => {
    if (!cm) return { accuracy: 0, precision: 0, recall: 0, f1Score: 0 };
    const TP = cm.risk_risk || 0; 
    const TN = cm.safe_safe || 0; 
    const FP = cm.safe_risk || 0; 
    const FN = cm.risk_safe || 0; 

    const total = TP + TN + FP + FN;
    if (total === 0) return { accuracy: 0, precision: 0, recall: 0, f1Score: 0 };

    const accuracy = ((TP + TN) / total) * 100;
    const precision = (TP + FP) > 0 ? (TP / (TP + FP)) * 100 : 0;
    const recall = (TP + FN) > 0 ? (TP / (TP + FN)) * 100 : 0;
    const f1Score = (precision + recall) > 0 ? (2 * (precision * recall)) / (precision + recall) : 0;

    return {
      accuracy: accuracy.toFixed(1),
      precision: precision.toFixed(1),
      recall: recall.toFixed(1),
      f1Score: (f1Score / 100).toFixed(3) 
    };
  };

  const fetchModelMetrics = async () => {
    setLoading(true);
    setError(null);
    try {
      // 🚨 STRICT CONNECTION: Directly hitting your FastAPI Backend 🚨
      const response = await axios.get(`${sysConfig.backendUrl}/api/v1/explain/metrics`);
      
      if (response.data.error) {
        throw new Error(response.data.error);
      }
      
      setMetrics(response.data);
      setLastSynced(new Date().toLocaleTimeString());
    } catch (err) {
      console.error("Strict Backend Connection Failed:", err);
      setError("CRITICAL: Failed to fetch real data from backend. Check FastAPI server and dataset path.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchModelMetrics();
    const handleSettingsUpdate = () => {
      setSysConfig(getSettings());
      fetchModelMetrics();
    };
    window.addEventListener('settingsUpdated', handleSettingsUpdate);
    return () => window.removeEventListener('settingsUpdated', handleSettingsUpdate);
  }, []);

  if (error) {
    return (
      <div className="bg-[#0b1120] min-h-[calc(100vh-5rem)] p-6 flex flex-col items-center justify-center text-slate-200">
        <AlertTriangle size={64} className="text-red-500 mb-4 animate-pulse" />
        <h2 className="text-xl font-bold text-red-400 mb-2">Backend Connection Dropped</h2>
        <p className="text-slate-400 font-mono text-sm max-w-lg text-center">{error}</p>
        <button onClick={fetchModelMetrics} className="mt-6 bg-red-600 hover:bg-red-500 text-white font-bold py-2 px-6 rounded-lg flex items-center gap-2">
          <RefreshCw size={16} /> Retry Connection
        </button>
      </div>
    );
  }

  if (loading || !metrics) {
    return (
      <div className="bg-[#0b1120] min-h-[calc(100vh-5rem)] flex items-center justify-center text-cyan-400 font-mono">
        <RefreshCw size={32} className="animate-spin mr-3" /> Fetching Live ML Weights & CSV Data...
      </div>
    );
  }

  const kpis = calculateKPIs(metrics.confusionMatrix);

  return (
    <div className="bg-[#0b1120] min-h-[calc(100vh-5rem)] p-4 md:p-6 text-slate-200 font-sans flex flex-col gap-6 overflow-y-auto custom-scrollbar">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-[#1e293b]/50 p-5 rounded-2xl border border-slate-700/50 shadow-lg gap-4 shrink-0">
        <div>
          <h2 className="text-xl font-black text-white flex items-center gap-2 uppercase tracking-wider">
            <BrainCircuit size={24} className="text-purple-400" /> Model Metrics & Explainability (XAI)
          </h2>
          <p className="text-slate-400 text-xs mt-1">Deep learning performance and transparent feature contributions directly from PyTorch/XGBoost backends.</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1 text-[10px] text-emerald-400 font-mono bg-emerald-950/30 px-2 py-1 rounded border border-emerald-900/50">
            <Server size={12} /> Sync: {lastSynced}
          </span>
          <button 
            onClick={fetchModelMetrics}
            disabled={loading}
            className="bg-purple-600 hover:bg-purple-500 text-white text-[10px] font-bold uppercase tracking-widest py-2 px-4 rounded-lg flex items-center gap-2 transition-colors disabled:opacity-50"
          >
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} /> Reload Weights
          </button>
        </div>
      </div>

      {/* KPI RIBBON */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 shrink-0">
        <div className="bg-gradient-to-br from-[#1e293b] to-[#0f172a] p-4 rounded-xl border border-slate-700/50 shadow-lg flex items-center gap-4">
          <div className="bg-blue-500/20 p-3 rounded-lg border border-blue-500/30 text-blue-400"><Target size={24} /></div>
          <div><p className="text-[10px] uppercase tracking-widest text-slate-400 font-bold">Accuracy</p><p className="text-2xl font-black text-white font-mono">{kpis.accuracy}%</p></div>
        </div>
        <div className="bg-gradient-to-br from-[#1e293b] to-[#0f172a] p-4 rounded-xl border border-slate-700/50 shadow-lg flex items-center gap-4">
          <div className="bg-emerald-500/20 p-3 rounded-lg border border-emerald-500/30 text-emerald-400"><Crosshair size={24} /></div>
          <div><p className="text-[10px] uppercase tracking-widest text-slate-400 font-bold">Precision</p><p className="text-2xl font-black text-white font-mono">{kpis.precision}%</p></div>
        </div>
        <div className="bg-gradient-to-br from-[#1e293b] to-[#0f172a] p-4 rounded-xl border border-slate-700/50 shadow-lg flex items-center gap-4">
          <div className="bg-orange-500/20 p-3 rounded-lg border border-orange-500/30 text-orange-400"><RotateCcw size={24} /></div>
          <div><p className="text-[10px] uppercase tracking-widest text-slate-400 font-bold">Recall</p><p className="text-2xl font-black text-white font-mono">{kpis.recall}%</p></div>
        </div>
        <div className="bg-gradient-to-br from-[#1e293b] to-[#0f172a] p-4 rounded-xl border border-slate-700/50 shadow-lg flex items-center gap-4">
          <div className="bg-purple-500/20 p-3 rounded-lg border border-purple-500/30 text-purple-400"><Award size={24} /></div>
          <div><p className="text-[10px] uppercase tracking-widest text-slate-400 font-bold">F1-Score</p><p className="text-2xl font-black text-white font-mono">{kpis.f1Score}</p></div>
        </div>
      </div>

      {/* ROW 1: DISTRIBUTION & LOSS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[#1e293b] p-5 rounded-xl border border-slate-700/50 shadow-lg">
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest mb-4 text-center">Dataset Distribution</h3>
          <div className="h-[200px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={metrics.distribution} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} vertical={false} />
                <XAxis dataKey="score" stroke="#64748b" fontSize={9} />
                <YAxis stroke="#64748b" fontSize={9} />
                <Tooltip cursor={{ fill: '#0f172a' }} contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155' }} />
                <Bar dataKey="count" radius={[2, 2, 0, 0]}>
                  {metrics.distribution.map((entry, index) => (<Cell key={`cell-${index}`} fill={entry.color} />))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-[#1e293b] p-5 rounded-xl border border-slate-700/50 shadow-lg">
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest mb-4 text-center">Training Loss Curve</h3>
          <div className="h-[200px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={metrics.trainingLoss} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
                <XAxis dataKey="epoch" stroke="#64748b" fontSize={9} />
                <YAxis stroke="#64748b" fontSize={9} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155' }} />
                <Legend wrapperStyle={{ fontSize: '10px' }} />
                <Line type="monotone" dataKey="loss" name="Training Loss" stroke="#3b82f6" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="val_loss" name="Validation Loss" stroke="#ef4444" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* ROW 2: CONFUSION MATRIX & ACCURACY */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[#1e293b] p-5 rounded-xl border border-slate-700/50 shadow-lg flex flex-col items-center justify-center">
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest mb-6 text-center">Confusion Matrix</h3>
          
          <div className="flex flex-col items-center">
            <div className="flex mb-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider ml-12">
              <div className="w-24 text-center">Predicted Safe</div>
              <div className="w-24 text-center">Predicted Risk</div>
            </div>
            
            <div className="flex items-center gap-2">
              <div className="flex flex-col gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider -rotate-180" style={{ writingMode: 'vertical-rl' }}>
                <span className="h-20 text-center flex items-center justify-center">Actual Risk</span>
                <span className="h-20 text-center flex items-center justify-center">Actual Safe</span>
              </div>
              
              <div className="grid grid-cols-2 gap-2">
                <div className="w-24 h-20 bg-blue-600 rounded flex flex-col items-center justify-center text-white font-bold shadow-lg">
                  <span className="text-2xl">{metrics.confusionMatrix.safe_safe}</span>
                  <span className="text-[8px] uppercase opacity-75">True Negative</span>
                </div>
                <div className="w-24 h-20 bg-slate-800 border border-slate-600 rounded flex flex-col items-center justify-center text-slate-300 font-bold">
                  <span className="text-xl">{metrics.confusionMatrix.safe_risk}</span>
                  <span className="text-[8px] uppercase opacity-50">False Positive</span>
                </div>
                <div className="w-24 h-20 bg-slate-800 border border-slate-600 rounded flex flex-col items-center justify-center text-slate-300 font-bold">
                  <span className="text-xl">{metrics.confusionMatrix.risk_safe}</span>
                  <span className="text-[8px] uppercase opacity-50">False Negative</span>
                </div>
                <div className="w-24 h-20 bg-blue-600 rounded flex flex-col items-center justify-center text-white font-bold shadow-lg">
                  <span className="text-2xl">{metrics.confusionMatrix.risk_risk}</span>
                  <span className="text-[8px] uppercase opacity-75">True Positive</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-[#1e293b] p-5 rounded-xl border border-slate-700/50 shadow-lg">
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest mb-4 text-center">ROC Curve</h3>
          <div className="h-[200px] w-full relative">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={metrics.rocCurve} margin={{ top: 10, right: 10, left: -20, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
                <XAxis dataKey="fpr" type="number" domain={[0, 1]} stroke="#64748b" fontSize={9} />
                <YAxis type="number" domain={[0, 1]} stroke="#64748b" fontSize={9} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155' }} />
                <Line type="monotone" dataKey="tpr" name="ROC" stroke="#a855f7" strokeWidth={3} dot={false} />
                <Line type="linear" dataKey="fpr" stroke="#64748b" strokeDasharray="4 4" dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* ROW 3: SHAP & LIME EXPLAINABILITY */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[#1e293b] p-5 rounded-xl border border-slate-700/50 shadow-lg">
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest mb-4 text-center flex justify-center items-center gap-2">
            <Activity size={14} className="text-blue-400" /> SHAP Feature Importance
          </h3>
          <div className="h-[200px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={metrics.shapValues} layout="vertical" margin={{ top: 0, right: 20, left: 40, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" horizontal={false} opacity={0.2} />
                <XAxis type="number" hide />
                <YAxis dataKey="feature" type="category" stroke="#94a3b8" fontSize={9} axisLine={false} tickLine={false} />
                <Tooltip cursor={{ fill: '#0f172a' }} contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', fontSize: '10px' }} />
                <Bar dataKey="importance" fill="#2563eb" radius={[0, 4, 4, 0]} barSize={14}>
                   {metrics.shapValues.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={index === 0 ? '#3b82f6' : '#1d4ed8'} />
                   ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-[#1e293b] p-5 rounded-xl border border-slate-700/50 shadow-lg">
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest mb-4 text-center flex justify-center items-center gap-2">
            <AlertOctagon size={14} className="text-red-400" /> LIME Local Explanation
          </h3>
          <div className="flex justify-between text-[9px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-700 pb-2 mb-2 px-4">
            <span className="text-emerald-400">Supports Safe</span>
            <span className="text-red-400">Drives Risk</span>
          </div>
          <div className="h-[170px] w-full flex flex-col justify-center gap-3 px-4">
            {metrics.limeValues.map((item, idx) => (
              <div key={idx} className="flex items-center text-[10px] font-mono">
                <span className="w-1/3 text-right pr-3 text-slate-300 truncate">{item.feature}</span>
                <div className="flex-1 flex items-center relative h-3 bg-slate-800 rounded-full">
                  <div className="absolute left-1/2 top-[-4px] bottom-[-4px] w-0.5 bg-slate-600 z-10"></div>
                  {item.type === 'support_risk' ? (
                    <div className="h-full bg-red-500 rounded-r-full absolute left-1/2" style={{ width: `${item.value * 100}%` }}></div>
                  ) : (
                    <div className="h-full bg-emerald-500 rounded-l-full absolute right-1/2" style={{ width: `${item.value * 100}%` }}></div>
                  )}
                </div>
                <span className={`w-12 text-left pl-3 font-bold ${item.type === 'support_risk' ? 'text-red-400' : 'text-emerald-400'}`}>
                  {item.type === 'support_risk' ? '+' : '-'}{item.value.toFixed(2)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Explainability;