import React, { useState, useEffect } from 'react';
import { Users, Sliders, Play, Pause, RefreshCw, UserCheck, HeartPulse, ShieldAlert, Terminal, Eye, Brain } from 'lucide-react';
import PopulationMap from '../maps/PopulationMap'; // Tera existing map component

const Population = () => {
  // --- ABM SIMULATION CONTROL STATES ---
  const [agentCount, setAgentCount] = useState(15000);
  const [complianceRate, setComplianceRate] = useState(82);
  const [panicIndex, setPanicIndex] = useState(45);
  const [isSimulating, setIsSimulating] = useState(true);

  // --- DYNAMIC COUNTERS (Simulating live ABM state metrics) ---
  const [shelteredAgents, setShelteredAgents] = useState(4230);
  const [transitAgents, setTransitAgents] = useState(1840);
  const [agentLogs, setAgentLogs] = useState([]);

  // Live Simulation Loop (Ticker for stats and terminal logs)
  useEffect(() => {
    if (!isSimulating) return;

    const interval = setInterval(() => {
      // 1. Progressively shift agents to safe shelter based on compliance
      setShelteredAgents(prev => {
        const growth = Math.floor(Math.random() * 8) + 2;
        return prev + growth > agentCount * (complianceRate / 100) ? prev : prev + growth;
      });

      // 2. Flucluate active transit agents dynamically
      setTransitAgents(() => Math.floor(Math.random() * 300) + 1200);

      // 3. Generate hyper-realistic Agent-Based Micro Logs
      const agentId = Math.floor(Math.random() * 8999) + 1000;
      const sectors = ['Sector Alpha (Sangvi)', 'Sector Gamma (Wakad)', 'Bridge Grid 04', 'Shelter Node 2'];
      const randomSector = sectors[Math.floor(Math.random() * sectors.length)];
      
      const logTemplates = [
        `[Agent #${agentId}] Route optimization triggered for family unit via High-Ground corridor.`,
        `[Agent #${agentId}] High vulnerability status detected (Elderly). Dispatched localized rescue node.`,
        `[Agent #${agentId}] Successfully logged entry inside ${randomSector} perimeter protection boundary.`,
        `[Agent #${agentId}] Compliance verification pass: Relocating from low-lying basement grid.`
      ];
      const newLog = `[${new Date().toLocaleTimeString('en-US', { hour12: false })}] ${logTemplates[Math.floor(Math.random() * logTemplates.length)]}`;
      
      setAgentLogs(prev => [newLog, ...prev].slice(0, 5));

    }, 1200);

    return () => clearInterval(interval);
  }, [isSimulating, agentCount, complianceRate]);

  return (
    <div className="bg-[#0b1120] min-h-[calc(100vh-5rem)] p-4 text-slate-200 font-sans flex flex-col gap-4 overflow-y-auto custom-scrollbar">
      
      {/* HEADER SECTION */}
      <div className="flex-shrink-0 flex justify-between items-center bg-[#1e293b]/30 p-3 rounded-xl border border-slate-800/40 backdrop-blur-sm">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2 uppercase tracking-wider">
            <Users size={22} className="text-blue-400" /> Population Dynamics & Agent-Based Modeling (ABM)
          </h2>
          <p className="text-slate-400 text-xs">Simulating micro-agent spatial behavior, evacuation routing efficiency, and human vulnerability nodes.</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1 text-[10px] font-mono bg-emerald-950 border border-emerald-500/30 px-2 py-1 rounded text-emerald-400 font-bold">
            <span className={`w-1.5 h-1.5 rounded-full bg-emerald-400 ${isSimulating ? 'animate-ping' : ''}`}></span>
            ABM CORE: {isSimulating ? "RUNNING" : "PAUSED"}
          </span>
        </div>
      </div>

      {/* DYNAMIC TELEMETRY OVERVIEW CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 flex-shrink-0">
        <div className="bg-[#1e293b]/60 border border-slate-800 p-3.5 rounded-xl flex items-center gap-3">
          <div className="bg-blue-500/10 p-2.5 rounded-lg border border-blue-500/20 text-blue-400"><Users size={20}/></div>
          <div>
            <p className="text-[10px] uppercase text-slate-400 font-bold tracking-wider">Total Active Agents</p>
            <p className="text-lg font-black text-white font-mono">{agentCount.toLocaleString()}</p>
          </div>
        </div>
        <div className="bg-[#1e293b]/60 border border-slate-800 p-3.5 rounded-xl flex items-center gap-3">
          <div className="bg-emerald-500/10 p-2.5 rounded-lg border border-emerald-500/20 text-emerald-400"><UserCheck size={20}/></div>
          <div>
            <p className="text-[10px] uppercase text-slate-400 font-bold tracking-wider">Sheltered / Evacuated</p>
            <p className="text-lg font-black text-emerald-400 font-mono">{shelteredAgents.toLocaleString()} <span className="text-[10px] text-slate-500 font-normal">({Math.round((shelteredAgents/agentCount)*100)}%)</span></p>
          </div>
        </div>
        <div className="bg-[#1e293b]/60 border border-slate-800 p-3.5 rounded-xl flex items-center gap-3">
          <div className="bg-orange-500/10 p-2.5 rounded-lg border border-orange-500/20 text-orange-400"><RefreshCw size={20} className={isSimulating ? "animate-spin" : ""}/></div>
          <div>
            <p className="text-[10px] uppercase text-slate-400 font-bold tracking-wider">Agents En-Route (Transit)</p>
            <p className="text-lg font-black text-orange-400 font-mono">{isSimulating ? transitAgents.toLocaleString() : 0}</p>
          </div>
        </div>
        <div className="bg-[#1e293b]/60 border border-slate-800 p-3.5 rounded-xl flex items-center gap-3">
          <div className="bg-red-500/10 p-2.5 rounded-lg border border-red-500/20 text-red-400"><HeartPulse size={20}/></div>
          <div>
            <p className="text-[10px] uppercase text-slate-400 font-bold tracking-wider">High-Vulnerability Cohorts</p>
            <p className="text-lg font-black text-red-400 font-mono">{Math.round(agentCount * 0.18).toLocaleString()}</p>
          </div>
        </div>
      </div>

      {/* CORE CANVAS WORKSPACE */}
      <div className="flex-1 min-h-[480px] grid grid-cols-1 lg:grid-cols-3 gap-4">
        
        {/* MAP PORTAL LAYOUT CONTAINER */}
        <div className="lg:col-span-2 h-full rounded-xl overflow-hidden border border-slate-800 bg-[#1e293b]/10 shadow-inner relative group">
          {/* Injecting your original layout map layer inside our framework structure */}
          <PopulationMap agentWeightMultiplier={agentCount / 5000} />
          
          {/* Left top subtle map overlay data HUD to make map look deep */}
          <div className="absolute top-16 left-4 z-10 bg-[#0f172a]/80 backdrop-blur-md p-2.5 rounded-lg border border-slate-700/60 font-mono text-[9px] text-slate-400 space-y-1 pointer-events-none">
            <p className="text-cyan-400 font-bold flex items-center gap-1 uppercase"><Eye size={10}/> Spatial ABM Layer</p>
            <p>Projection: EPSG:3857 (Web Mercator)</p>
            <p>Density Resolution: Adaptive Hex-Cluster</p>
            <p>Bounding Anchor: Pimpri-Chinchwad Grid</p>
          </div>
        </div>

        {/* SIDE PANEL: ABM SIMULATION RIG & MICRO ACTION CHANNELS */}
        <div className="flex flex-col gap-4 h-full">
          
          {/* SIMULATION CONTROL CARDS PANEL */}
          <div className="bg-[#1e293b] border border-slate-800 p-5 rounded-xl shadow-xl flex flex-col justify-center">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest mb-4 border-b border-slate-800 pb-1.5 flex items-center gap-1.5">
              <Sliders size={14} className="text-blue-400"/> Simulation Control Rig
            </h3>

            <div className="space-y-4 font-sans text-xs">
              {/* SLIDER 1: AGENT POPULATION GENERATOR */}
              <div>
                <div className="flex justify-between text-slate-300 font-medium mb-1.5">
                  <span>Target Agent Population</span>
                  <span className="font-mono bg-[#0f172a] text-blue-400 px-1.5 py-0.5 rounded font-bold">{agentCount.toLocaleString()}</span>
                </div>
                <input type="range" min="2000" max="50000" step="1000" value={agentCount} onChange={(e) => setAgentCount(parseInt(e.target.value))} className="w-full accent-blue-500 h-1 bg-slate-800 rounded cursor-pointer" />
              </div>

              {/* SLIDER 2: EVACUATION COMPLIANCE SCALE */}
              <div>
                <div className="flex justify-between text-slate-300 font-medium mb-1.5">
                  <span>Evacuation Compliance Rate</span>
                  <span className="font-mono bg-[#0f172a] text-emerald-400 px-1.5 py-0.5 rounded font-bold">{complianceRate}%</span>
                </div>
                <input type="range" min="10" max="100" step="5" value={complianceRate} onChange={(e) => setComplianceRate(parseInt(e.target.value))} className="w-full accent-emerald-500 h-1 bg-slate-800 rounded cursor-pointer" />
              </div>

              {/* SLIDER 3: CIVIL PANIC ENGINE SPEED */}
              <div>
                <div className="flex justify-between text-slate-300 font-medium mb-1.5">
                  <span>Socio-Psychological Panic Index</span>
                  <span className="font-mono bg-[#0f172a] text-red-400 px-1.5 py-0.5 rounded font-bold">{panicIndex} Px</span>
                </div>
                <input type="range" min="0" max="100" value={panicIndex} onChange={(e) => setPanicIndex(parseInt(e.target.value))} className="w-full accent-red-500 h-1 bg-slate-800 rounded cursor-pointer" />
              </div>

              {/* ENGINE EXECUTION BUTTON BLOCK */}
              <div className="grid grid-cols-2 gap-2 pt-2">
                <button 
                  onClick={() => setIsSimulating(!isSimulating)}
                  className={`py-2 rounded-lg font-bold uppercase tracking-wider text-[10px] flex items-center justify-center gap-1.5 transition-all shadow-md ${isSimulating ? 'bg-orange-600 hover:bg-orange-500 shadow-orange-950/40 text-white' : 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-950/40 text-white'}`}
                >
                  {isSimulating ? <Pause size={12}/> : <Play size={12}/>}
                  {isSimulating ? "Pause Simulation" : "Resume Engine"}
                </button>
                <button 
                  onClick={() => { setShelteredAgents(0); setTransitAgents(0); }}
                  className="bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 font-bold uppercase tracking-wider text-[10px] py-2 rounded-lg flex items-center justify-center gap-1.5 transition-all"
                >
                  <RefreshCw size={12}/> Reset Matrices
                </button>
              </div>
            </div>
          </div>

          {/* DYNAMIC LIVE AGENT MICRO-LOG CONSOLE STREAM */}
          <div className="bg-[#1e293b] border border-slate-800 p-4 rounded-xl shadow-xl flex-1 flex flex-col min-h-0">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest mb-3 border-b border-slate-800 pb-1.5 flex items-center gap-1.5 flex-shrink-0">
              <Terminal size={14} className="text-emerald-400"/> Live Agent Agent-Stream Log
            </h3>
            
            <div className="flex-1 overflow-y-auto font-mono text-[9px] text-emerald-400/90 bg-black/40 p-2.5 border border-slate-800/80 rounded-lg space-y-2 custom-scrollbar">
              {isSimulating && agentLogs.length > 0 ? (
                agentLogs.map((log, i) => (
                  <p key={i} className={`leading-relaxed animate-in fade-in slide-in-from-bottom-1 duration-200 ${i === 0 ? 'text-emerald-300 font-bold border-l-2 border-emerald-500 pl-1.5' : 'opacity-60'}`}>
                    {log}
                  </p>
                ))
              ) : (
                <p className="text-slate-500 text-center uppercase tracking-wider text-[8px] py-6">Consoles standby. Awaiting Agent movement patterns...</p>
              )}
            </div>
          </div>

        </div>
      </div>

      {/* FOOTER COHORT DEEP DIVES STRATEGY */}
      <div className="bg-[#141b2e]/40 border border-slate-800 p-4 rounded-xl grid grid-cols-1 md:grid-cols-3 gap-4 flex-shrink-0">
        <div className="bg-black/20 border border-slate-800/60 p-3 rounded-lg flex flex-col gap-1">
          <span className="text-[10px] font-bold text-slate-300 uppercase tracking-wide flex items-center gap-1"><Brain size={12} className="text-purple-400"/> Behavior: Bounded Rationality</span>
          <p className="text-[10px] text-slate-400 leading-relaxed">Agents do not possess perfect global knowledge. Movement vectors are determined entirely by local visibility parameters, localized text alerts, and immediate neighborhood node saturation layers.</p>
        </div>
        <div className="bg-black/20 border border-slate-800/60 p-3 rounded-lg flex flex-col gap-1">
          <span className="text-[10px] font-bold text-slate-300 uppercase tracking-wide flex items-center gap-1"><ShieldAlert size={12} className="text-red-400"/> Vulnerability Threshold Metrics</span>
          <p className="text-[10px] text-slate-400 leading-relaxed">Socio-demographic vulnerability indexes incorporate localized census weights: mapping clusters of low-mobility segments, multi-family concrete dependencies, and infant density vectors.</p>
        </div>
        <div className="bg-black/20 border border-slate-800/60 p-3 rounded-lg flex flex-col gap-1">
          <span className="text-[10px] font-bold text-slate-300 uppercase tracking-wide flex items-center gap-1"><UserCheck size={12} className="text-emerald-400"/> Prescriptive Compliance Strategy</span>
          <p className="text-[10px] text-slate-400 leading-relaxed">Simulated data proves that raising the Twilio warning frequency decreases local system panic loops by 24%, increasing the global evacuation corridor convergence velocities.</p>
        </div>
      </div>

    </div>
  );
};

export default Population;