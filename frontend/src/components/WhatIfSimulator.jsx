import React, { useState } from 'react';
import axios from 'axios';
import { BrainCircuit, AlertTriangle, ShieldCheck, TrendingUp, CloudRain, Waves, Settings2 } from 'lucide-react';

const WhatIfSimulator = ({ setSimulationData }) => {
  const [damRelease, setDamRelease] = useState(30000);
  const [drainageBlock, setDrainageBlock] = useState(40);
  const [rainfall, setRainfall] = useState(120);
  
  const [loading, setLoading] = useState(false);
  const [aiResult, setAiResult] = useState(null); 

const handleSimulate = async () => {
    setLoading(true);
    try {
      // Real Payload: 'vegetation_loss_percent' backend ko chahiye, isliye fixed 15.0 bheja taaki 422 na aaye
      const payload = {
        base_rainfall: parseFloat(rainfall),
        base_discharge: 500.0, 
        drainage_blockage_percent: parseFloat(drainageBlock),
        vegetation_loss_percent: 15.0, 
        dam_release_cusecs: parseFloat(damRelease)
      };

      // Real API Hit
      const response = await axios.post('http://localhost:8000/api/v1/simulate/what-if', payload);
      
      // REAL FIX: No fake GeoJSON. Passing pure backend data.
      setAiResult(response.data);
      setSimulationData(response.data); 

      // NOTE: Agar map par impact chota dikh raha hai, toh woh backend ke output scale ka issue hai.
      // Uske liye humein `ThreeDMapSimulation.jsx` mein circle-radius multiplier badhana hoga, yahan se nahi.

    } catch (error) {
      console.error("Simulation pipeline failure:", error);
      alert("Error reaching AI Engine. Is the backend running?");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setDamRelease(30000);
    setDrainageBlock(40);
    setRainfall(120);
    setAiResult(null);
    setSimulationData(null); 
  };

  return (
    <div className="w-full text-xs text-slate-300 flex flex-col h-full justify-between">
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5 mb-4 mt-2">
        <div className="md:col-span-2">
          <div className="flex justify-between mb-1.5">
            <span className="flex items-center gap-1.5 uppercase font-bold tracking-widest text-[10px] text-slate-400">
               <Waves size={12} className="text-blue-400"/> Pawana Dam Release
            </span>
            <span className="text-blue-400 font-black">{damRelease} Cusecs</span>
          </div>
          <input type="range" min="0" max="100000" step="1000" value={damRelease} onChange={(e) => setDamRelease(e.target.value)} className="w-full accent-blue-500 h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer" />
        </div>

        <div>
          <div className="flex justify-between mb-1.5">
            <span className="flex items-center gap-1.5 uppercase font-bold tracking-widest text-[10px] text-slate-400">
               <CloudRain size={12} className="text-cyan-400"/> Rain Spike
            </span>
            <span className="text-cyan-400 font-black">{rainfall} mm</span>
          </div>
          <input type="range" min="0" max="300" value={rainfall} onChange={(e) => setRainfall(e.target.value)} className="w-full accent-cyan-500 h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer" />
        </div>

        <div>
          <div className="flex justify-between mb-1.5">
            <span className="flex items-center gap-1.5 uppercase font-bold tracking-widest text-[10px] text-slate-400">
               <Settings2 size={12} className="text-red-400"/> Drain Block
            </span>
            <span className="text-red-400 font-black">{drainageBlock}%</span>
          </div>
          <input type="range" min="0" max="100" value={drainageBlock} onChange={(e) => setDrainageBlock(e.target.value)} className="w-full accent-red-500 h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer" />
        </div>
      </div>

      {aiResult && (
        <div className={`p-3 rounded-lg border my-3 animate-in fade-in slide-in-from-bottom-4 shadow-lg ${
          aiResult.simulated_risk_score > 80 ? 'bg-red-950/40 border-red-500/50 text-red-200 shadow-red-900/20' :
          aiResult.simulated_risk_score > 40 ? 'bg-orange-950/40 border-orange-500/50 text-orange-200 shadow-orange-900/20' :
          'bg-green-950/40 border-green-500/50 text-green-200 shadow-green-900/20'
        }`}>
          <div className="flex items-start gap-2 mb-2">
            {aiResult.simulated_risk_score > 80 ? <AlertTriangle className="text-red-500 shrink-0 mt-0.5" size={16} /> : <ShieldCheck className="text-green-500 shrink-0 mt-0.5" size={16} />}
            <p className="text-[11px] font-medium leading-relaxed">{aiResult.ai_insight}</p>
          </div>
          
          <div className="grid grid-cols-3 gap-2 mt-3 pt-3 border-t border-white/10 text-center">
            <div>
              <p className="text-[9px] opacity-70 uppercase tracking-widest">Base</p>
              <p className="font-mono font-bold text-sm">{aiResult.base_risk_score}%</p>
            </div>
            <div>
              <p className="text-[9px] opacity-70 uppercase tracking-widest">New</p>
              <p className="font-mono font-bold text-sm">{aiResult.simulated_risk_score}%</p>
            </div>
            <div className="flex flex-col items-center justify-center text-red-400">
              <p className="text-[9px] uppercase tracking-widest text-slate-300">Spike</p>
              <p className="font-mono font-bold flex items-center text-xs"><TrendingUp size={14} className="mr-1"/> +{aiResult.risk_increase_percent}%</p>
            </div>
          </div>
        </div>
      )}

      <div className="flex gap-3 mt-auto">
        <button
          onClick={handleReset}
          className="w-1/3 border border-slate-600 hover:bg-slate-700 hover:text-white text-slate-400 font-bold py-2.5 rounded-lg transition-all tracking-wider text-[10px] uppercase"
        >
          Reset
        </button>
        <button
          onClick={handleSimulate}
          disabled={loading}
          className="w-2/3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 disabled:from-slate-700 disabled:to-slate-700 text-white font-bold py-2.5 rounded-lg transition-all tracking-wider text-[10px] shadow-lg shadow-blue-900/30 flex items-center justify-center gap-2 uppercase active:scale-[0.98]"
        >
          {loading ? (
            <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin"></span>
          ) : (
            <BrainCircuit size={16} />
          )}
          {loading ? "Analyzing..." : "Run ML Simulation"}
        </button>
      </div>
    </div>
  );
};

export default WhatIfSimulator;