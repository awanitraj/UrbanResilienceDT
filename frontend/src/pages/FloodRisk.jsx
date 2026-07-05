import React, { useState } from 'react';
import { Smartphone, BellRing, AlertTriangle, Droplets, Waves, Activity, ShieldCheck, ShieldAlert, X, Building, Wrench, AlertOctagon, CornerDownRight, MapPin, Sliders, RefreshCw } from 'lucide-react';
import axios from 'axios';
import FloodHeatmap from '../maps/FloodHeatmap';

// --- EXPANDED URBAN INTELLIGENCE DATASET (ALL 5 ZONES) ---
const ZONE_VULNERABILITY_DATA = [
  {
    id: 'Zone A', name: 'Sangvi & Dapodi Confluence Lowlands', baseRisk: 'EXTREME GEOGRAPHIC RISK',
    rootCauses: ["Natural Confluence: Located directly at the meeting basin of Mula and Pawana rivers.", "Blue Line Violations: Rampant illegal residential and commercial encroachments.", "Silt Aggregation: High sedimentation under the Sangvi bridge."],
    engineeringSolutions: ["Construct a 1.2km reinforced concrete retaining wall.", "Install automated mechanical outfall flap gates.", "Immediate municipal dredging drive to clear silt bottlenecks."]
  },
  {
    id: 'Zone B', name: 'Wakad / Hinjewadi IT Corridor Drainage', baseRisk: 'HIGH FLASH FLOOD VULNERABILITY',
    rootCauses: ["Uncontrolled Concretization: Over 82% surface soil paved over.", "Choked Nullah Networks: Historic natural stormwater streams illegally redirected.", "Topographical Depressions: Older housing societies in man-made low-elevation holes."],
    engineeringSolutions: ["Enforce mandatory micro-permeable pavement directives.", "Demolish illegal perimeter boundary walls blocking nullahs.", "Deploy deep-bore micro-tunneling rainwater networks."]
  },
  {
    id: 'Zone C', name: 'Chinchwad Sector Low-Capacity Grid', baseRisk: 'MODERATE WATERLOGGING COMPROMISE',
    rootCauses: ["Legacy Drainage: Underground sewer lines designed decades ago are heavily undersized.", "Solid Waste Blockages: Accumulation of plastic and market waste in open gutters.", "Poor Maintenance: Subpar execution of periodic desilting protocols."],
    engineeringSolutions: ["Upgrade historical 450mm sewer lines to 1200mm pre-cast concrete pipes.", "Install sensor-activated automated trash-interceptors.", "Implement real-time GIS logging for municipal desilting operations."]
  },
  {
    id: 'Zone D', name: 'Pimpri Industrial Belt', baseRisk: 'HIGH WATERLOGGING RISK',
    rootCauses: ["Industrial chemical runoff causing drainage blockages.", "Narrow drainage channels encroached by factory boundaries.", "Surface water stagnation due to flat terrain."],
    engineeringSolutions: ["Construct dedicated flood diversion canals.", "Mandatory industrial wastewater filtration before discharge.", "Channel reinforcement and widening."]
  },
  {
    id: 'Zone E', name: 'Bhosari Residential Grid', baseRisk: 'MODERATE GEOGRAPHIC RISK',
    rootCauses: ["Clogged secondary storm pipes.", "Total lack of soak pits in dense residential areas.", "Uneven road gradients pushing water into homes."],
    engineeringSolutions: ["City-wide soak pit installation drive.", "Strict pre-monsoon desilting cycles.", "Road surface topographical grading."]
  }
];

const FloodRisk = () => {
  const [selectedZone, setSelectedZone] = useState("Zone A");
  const [rainfall, setRainfall] = useState(50);
  const [riverLevel, setRiverLevel] = useState(1.5);
  const [riskData, setRiskData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [smsAlertTriggered, setSmsAlertTriggered] = useState(false);

  // PURE BACKEND DRIVEN INFERENCE
  const checkFloodRisk = async () => {
    setLoading(true);
    setSmsAlertTriggered(false); 

    const localStr = localStorage.getItem('urban_dt_settings');
    const sysConfig = localStr ? JSON.parse(localStr) : { backendUrl: 'http://localhost:8000', riskThreshold: 75, autoSms: true };

    try {
      const payload = {
        zone: selectedZone,
        rainfall_mm: parseFloat(rainfall),
        temperature_c: 28.0,
        humidity_percent: 78.0,
        river_water_level_m: parseFloat(riverLevel)
      };
      
      const response = await axios.post(`${sysConfig.backendUrl}/api/v1/flood/predict`, payload);
      
      const backendRiskScore = response.data.risk_score;
      const backendRiskLevel = response.data.risk_level;

      setRiskData({
        risk_score: backendRiskScore,
        risk_level: backendRiskLevel
      });

      const criticalTriggerPoint = sysConfig.riskThreshold / 100;

      if (sysConfig.autoSms && (backendRiskLevel === "EXTREME RISK" || backendRiskScore >= criticalTriggerPoint)) {
        setTimeout(() => setSmsAlertTriggered(true), 100);
        
        try {
          await axios.post(`${sysConfig.backendUrl}/api/v1/flood/alert`, {
            zone: selectedZone,
            risk_score: backendRiskScore
          });
          print("Twilio Emergency Pipeline activated via backend tunnel.");
        } catch (smsError) {
          console.error("Twilio handshake failed.", smsError);
        }
      }

    } catch (error) {
      console.error("Backend connection failed:", error);
      setRiskData({ risk_score: 0, risk_level: "ERROR: BACKEND OFFLINE" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#0b1120] min-h-[calc(100vh-5rem)] p-4 text-slate-200 font-sans flex flex-col gap-6 overflow-y-auto custom-scrollbar relative">
      
      {/* TWILIO SMS POPUP OVERLAY */}
      {smsAlertTriggered && (
        <div className="fixed top-24 right-6 z-[999] animate-in slide-in-from-right-10 duration-300">
          <div className="bg-[#450a0a]/90 backdrop-blur-xl border border-red-500/60 rounded-2xl p-5 shadow-[0_0_40px_rgba(239,68,68,0.5)] flex items-start gap-4 max-w-md relative">
            <button onClick={() => setSmsAlertTriggered(false)} className="absolute top-3 right-3 text-red-400 hover:text-white transition-colors bg-red-950 p-1 rounded-md">
              <X size={14} />
            </button>
            <div className="bg-red-500/20 p-3 rounded-full border border-red-500/50 animate-pulse flex-shrink-0 shadow-[0_0_15px_rgba(239,68,68,0.5)]">
              <Smartphone className="text-red-400" size={24} />
            </div>
            <div>
              <h3 className="text-red-400 font-black text-sm uppercase tracking-wider flex items-center gap-2 mb-1">
                <BellRing size={16} className="animate-bounce" /> Twilio Emergency Active
              </h3>
              <p className="text-red-200/90 text-xs mt-1 font-medium leading-relaxed border-t border-red-900/50 pt-2">
                Critical flood index reached at <span className="text-white font-black bg-red-900/50 px-1 rounded">{Math.round(riskData?.risk_score * 100)}%</span> in <span className="text-white font-bold">{selectedZone}</span>. Live Evacuation SMS dispatched via Twilio API.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* HEADER ROW */}
      <div className="flex-shrink-0 flex justify-between items-center bg-gradient-to-r from-[#1e293b]/80 to-[#0f172a]/80 backdrop-blur-md p-4 rounded-2xl border border-slate-700/50 shadow-lg">
        <div>
          <h2 className="text-xl font-black text-white flex items-center gap-2 uppercase tracking-wider drop-shadow-md">
            <Activity size={24} className="text-cyan-400" /> ML Flood Risk Predictor
          </h2>
          <p className="text-slate-400 text-xs mt-1 font-medium">Simulate spatial flood risk distribution using unified multi-node telemetry inputs.</p>
        </div>
      </div>

      {/* CORE WORKSPACE GRID - Increased height from 500px to 540px to give breathing room */}
      <div className="lg:h-[540px] flex-shrink-0 grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* HEATMAP CANVAS */}
        <div className="lg:col-span-2 h-full rounded-2xl overflow-hidden border border-slate-700/50 bg-[#0f172a] shadow-2xl relative group">
          <div className="absolute inset-0 ring-1 ring-inset ring-white/10 rounded-2xl pointer-events-none z-10"></div>
          <FloodHeatmap 
            liveRainfall={parseFloat(rainfall)} 
            liveRiverLevel={parseFloat(riverLevel)}
            currentRiskScore={riskData?.risk_score || 0}
            activeZone={selectedZone}
          />
        </div>
        
        {/* ANALYTICS CONTROL SIDEBAR */}
        <div className="flex flex-col gap-4 h-full min-h-0">
          
          {/* CONTROL CARD - Reduced inner spacing from p-6 to p-4, space-y-6 to space-y-4 */}
          <div className="bg-gradient-to-b from-[#1e293b] to-[#0f172a] border border-slate-700/60 p-4 rounded-2xl shadow-xl flex flex-col justify-center relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-400 to-cyan-500"></div>
            <h3 className="text-xs font-black text-slate-200 uppercase tracking-widest mb-3 border-b border-slate-700/80 pb-2 flex items-center gap-2">
              <Sliders size={16} className="text-slate-400" /> Zone Telemetry Simulator
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="flex items-center gap-1.5 text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">
                  <MapPin size={12} className="text-emerald-400"/> Select Target Zone
                </label>
                <div className="relative">
                  <select 
                    value={selectedZone} 
                    onChange={(e) => setSelectedZone(e.target.value)}
                    className="w-full bg-[#0b1120] border border-slate-600 rounded-lg p-2 text-xs text-slate-200 outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/50 transition-all appearance-none cursor-pointer"
                  >
                    {ZONE_VULNERABILITY_DATA.map((z) => (
                      <option key={z.id} value={z.id}>{z.id}: {z.name}</option>
                    ))}
                  </select>
                  <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-slate-400">▼</div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-300 font-bold flex items-center gap-1.5 uppercase tracking-wider text-[10px]">
                    <Droplets size={14} className="text-blue-400"/> Local Rainfall
                  </span>
                  <span className={`font-mono font-bold px-2 py-0.5 rounded border text-[10px] shadow-sm ${rainfall > 180 ? 'bg-red-950 text-red-400 border-red-900/50' : 'bg-blue-950 text-blue-400 border-blue-900/50'}`}>
                    {rainfall} mm
                  </span>
                </div>
                <input type="range" min="0" max="400" value={rainfall} onChange={(e) => setRainfall(e.target.value)} className="w-full accent-blue-500 h-1 bg-slate-800 rounded-lg cursor-pointer" />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-300 font-bold flex items-center gap-1.5 uppercase tracking-wider text-[10px]">
                    <Waves size={14} className="text-cyan-400"/> Local River Gauge
                  </span>
                  <span className={`font-mono font-bold px-2 py-0.5 rounded border text-[10px] shadow-sm ${riverLevel > 5 ? 'bg-red-950 text-red-400 border-red-900/50' : 'bg-cyan-950 text-cyan-400 border-cyan-900/50'}`}>
                    {riverLevel} m
                  </span>
                </div>
                <input type="range" min="0" max="10" step="0.1" value={riverLevel} onChange={(e) => setRiverLevel(e.target.value)} className="w-full accent-cyan-500 h-1 bg-slate-800 rounded-lg cursor-pointer" />
              </div>

              <button 
                onClick={checkFloodRisk}
                disabled={loading}
                className="w-full bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 disabled:from-slate-800 disabled:to-slate-800 text-white font-black py-2.5 rounded-xl transition-all flex justify-center items-center gap-2 shadow-[0_0_20px_rgba(8,145,178,0.3)] text-[10px] tracking-widest uppercase mt-1"
              >
                {loading ? <span className="flex items-center gap-2"><RefreshCw size={14} className="animate-spin" /> Processing Core...</span> : "Run Risk Prediction"}
              </button>
            </div>
          </div>

          {/* DYNAMIC METRIC DISPATCH RING - Optimized dimensions to prevent vertical hiding */}
          <div className="bg-gradient-to-b from-[#1e293b] to-[#0f172a] border border-slate-700/60 p-4 rounded-2xl shadow-xl flex flex-col justify-center items-center flex-1 min-h-0 relative overflow-hidden">
            {riskData ? (
              <div className="text-center animate-in zoom-in duration-500 w-full flex flex-col items-center justify-center">
                
                {/* ADVANCED RADAR RING - Perfectly scaled to w-20 h-20 */}
                <div className={`relative mx-auto w-20 h-20 rounded-full flex items-center justify-center mb-2 border border-white/10 ${
                  riskData.risk_score >= 0.75 ? 'shadow-[0_0_30px_rgba(239,68,68,0.4)]' : 
                  riskData.risk_score >= 0.50 ? 'shadow-[0_0_30px_rgba(249,115,22,0.3)]' : 'shadow-[0_0_30px_rgba(16,185,129,0.3)]'
                }`}>
                  <div className="absolute inset-0 rounded-full border border-dashed border-white/20 animate-[spin_10s_linear_infinite]"></div>
                  <div className={`absolute inset-2 rounded-full opacity-20 animate-pulse ${
                    riskData.risk_score >= 0.75 ? 'bg-red-500' : riskData.risk_score >= 0.50 ? 'bg-orange-500' : 'bg-emerald-500'
                  }`}></div>
                  
                  {riskData.risk_score >= 0.75 ? (
                    <ShieldAlert size={36} className="text-red-500 animate-pulse relative z-10" />
                  ) : (
                    <ShieldCheck size={36} className={`relative z-10 ${riskData.risk_score >= 0.50 ? 'text-orange-400' : 'text-emerald-400'}`} />
                  )}
                </div>

                {/* ✨ HIGH VISIBILITY ALERT BADGE - text-xl with precise padding so it never overflows */}
                <div className={`my-1 inline-block px-4 py-1.5 rounded-xl border backdrop-blur-sm transition-all duration-300 ${
                  riskData.risk_score >= 0.75 ? 'bg-red-950/80 border-red-500/60 shadow-[0_0_20px_rgba(239,68,68,0.4)]' : 
                  riskData.risk_score >= 0.50 ? 'bg-orange-950/80 border-orange-500/60 shadow-[0_0_20px_rgba(249,115,22,0.3)]' : 
                  'bg-emerald-950/80 border-emerald-500/60 shadow-[0_0_20px_rgba(16,185,129,0.3)]'
                }`}>
                  <h3 className={`text-xl font-black uppercase tracking-widest drop-shadow-lg flex items-center justify-center gap-1.5 ${
                    riskData.risk_score >= 0.75 ? 'text-red-400' : riskData.risk_score >= 0.50 ? 'text-orange-400' : 'text-emerald-400'
                  }`}>
                    {riskData.risk_score >= 0.75 && <AlertTriangle size={18} className="animate-pulse" />}
                    {riskData.risk_level}
                  </h3>
                </div>
                
                <div className="mt-1 bg-black/40 py-1 px-3 rounded-lg border border-slate-800/80 inline-block">
                  <p className="text-slate-400 text-[10px] uppercase tracking-widest flex items-center justify-center gap-2">
                    Probability <span className="font-mono text-white font-black text-xs">{Math.round(riskData.risk_score * 100)}%</span>
                  </p>
                </div>
              </div>
            ) : (
              <div className="text-center text-slate-500 text-[10px] uppercase tracking-widest font-bold flex flex-col items-center gap-2 opacity-50">
                <div className="w-14 h-16 rounded-full border-2 border-dashed border-slate-600 flex items-center justify-center animate-[spin_15s_linear_infinite]">
                  <AlertTriangle size={20} className="text-slate-600" />
                </div>
                <span>Awaiting Telemetry Input<br/>Run Prediction to initiate.</span>
              </div>
            )}
          </div>

        </div>
      </div>

      {/* ZONE VULNERABILITY ANALYSIS PANEL */}
      <div className="mt-2 bg-gradient-to-br from-[#0f172a] to-[#1e293b] border border-slate-700/60 p-6 rounded-2xl shadow-xl flex flex-col gap-5 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none"></div>
        
        <div className="flex items-center gap-2 border-b border-slate-700/80 pb-3 relative z-10">
          <Building size={20} className="text-cyan-400" />
          <h3 className="text-xs font-black text-white uppercase tracking-widest drop-shadow-md">
            Socio-Technical Vulnerability Matrices & Engineering Prescriptions
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 relative z-10">
          {ZONE_VULNERABILITY_DATA.map((zone) => {
            const isSelected = zone.id === selectedZone;
            let borderGlow = isSelected 
              ? "border-cyan-400 bg-gradient-to-b from-cyan-950/40 to-[#0b1120] shadow-[0_0_25px_rgba(6,182,212,0.2)] scale-[1.02] ring-1 ring-cyan-400/30" 
              : "border-slate-800 bg-[#1e293b]/30 opacity-60 hover:opacity-100 hover:border-slate-600 hover:bg-[#1e293b]/60 hover:shadow-lg";
            let statusBadge = isSelected ? "text-cyan-400 bg-cyan-950 border-cyan-800" : "text-slate-500 bg-slate-900 border-slate-800";
            
            return (
              <div 
                key={zone.id} 
                onClick={() => setSelectedZone(zone.id)} 
                className={`p-5 rounded-2xl border flex flex-col gap-4 transition-all cursor-pointer duration-300 ${borderGlow}`}
              >
                <div className="flex flex-col gap-2">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-mono font-black text-slate-400 uppercase tracking-widest">{zone.id}</span>
                    <span className={`text-[8px] font-mono font-bold px-1.5 py-0.5 rounded border flex-shrink-0 tracking-widest uppercase shadow-sm ${statusBadge}`}>
                      {isSelected ? 'ACTIVE TARGET' : 'STANDBY'}
                    </span>
                  </div>
                  <h4 className={`text-xs font-bold leading-snug ${isSelected ? 'text-white' : 'text-slate-300'}`}>{zone.name}</h4>
                  <span className={`text-[9px] font-bold uppercase tracking-wider ${zone.baseRisk.includes('EXTREME') ? 'text-red-400' : zone.baseRisk.includes('HIGH') ? 'text-orange-400' : 'text-yellow-400'}`}>
                    {zone.baseRisk}
                  </span>
                </div>

                <div className="flex-1 flex flex-col gap-2 border-t border-slate-700/50 pt-3">
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                    <AlertOctagon size={12} className="text-slate-500" /> Ground Realities
                  </span>
                  <div className="flex flex-col gap-2.5 mt-1">
                    {zone.rootCauses.map((cause, cIdx) => (
                      <p key={cIdx} className={`text-[10px] leading-relaxed pl-3 relative ${isSelected ? 'text-slate-300' : 'text-slate-400'}`}>
                        <span className={`absolute left-0 top-1.5 w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-orange-500 shadow-[0_0_5px_rgba(249,115,22,0.8)]' : 'bg-slate-600'}`}></span>
                        {cause}
                      </p>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-2 bg-[#0b1120]/50 p-3 rounded-xl border border-slate-800/50 mt-2">
                  <span className="text-[9px] font-black text-emerald-400 uppercase tracking-widest flex items-center gap-1.5">
                    <Wrench size={12} /> Prescriptions
                  </span>
                  <div className="flex flex-col gap-2 mt-1">
                    {zone.engineeringSolutions.map((sol, sIdx) => (
                      <div key={sIdx} className="flex items-start gap-1.5 text-[10px] text-slate-300 font-medium leading-relaxed">
                        <CornerDownRight size={10} className="text-emerald-500 mt-0.5 flex-shrink-0" />
                        <span>{sol}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
};

export default FloodRisk;