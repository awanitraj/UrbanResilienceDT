import React, { useState, useEffect, useMemo } from 'react';
import { Camera, Eye, Crosshair, Activity, Cpu, ShieldAlert, Waves, Terminal, AlertTriangle, Scan, GripHorizontal } from 'lucide-react';

const CCTVFeed = () => {
  // --- 1. DYNAMIC TELEMETRY STATES ---
  const [waterDepth, setWaterDepth] = useState(2.35);
  const [flowRate, setFlowRate] = useState(440);
  const [carsDetected, setCarsDetected] = useState(3);
  
  // --- 2. LIVE TERMINAL LOGS & TIME ---
  const [logs, setLogs] = useState([]);
  const [currentTime, setCurrentTime] = useState("");
  const [scanPosition, setScanPosition] = useState(0);

  // --- 3. CUSTOM PIP DRAG LOGIC (No External Library) ---
  const [pipPos, setPipPos] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  const handleMouseDown = (e) => {
    setIsDragging(true);
    setDragStart({
      x: e.clientX - pipPos.x,
      y: e.clientY - pipPos.y,
    });
  };

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!isDragging) return;
      setPipPos({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y,
      });
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, dragStart]);

  // Update Clock
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date().toLocaleTimeString('en-US', { hour12: false }));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Natural Fluctuation Engine & Scanner
  useEffect(() => {
    const engineInterval = setInterval(() => {
      setWaterDepth(prev => {
        const drift = (Math.random() * 0.08) - 0.03; 
        let next = prev + drift;
        if (next > 3.2) next = 3.2; 
        if (next < 2.0) next = 2.0; 
        return +(next.toFixed(2));
      });

      setFlowRate(prev => Math.round(prev + (Math.random() * 12 - 6)));

      if (Math.random() > 0.7) {
        setCarsDetected(Math.floor(Math.random() * 4) + 1);
      }

      if (Math.random() > 0.4) {
        const conf = (0.75 + Math.random() * 0.24).toFixed(2);
        const obj = Math.random() > 0.8 ? "Person" : "Vehicle";
        const newLog = `[${new Date().toLocaleTimeString('en-US', { hour12: false })}] Det: ${obj} (conf:${conf})`;
        setLogs(prev => [newLog, ...prev].slice(0, 4)); 
      }
    }, 1500);

    const scanInterval = setInterval(() => {
      setScanPosition(prev => {
        const next = prev + 1;
        return next > 100 ? 0 : next;
      });
    }, 50);

    return () => {
      clearInterval(engineInterval);
      clearInterval(scanInterval);
    };
  }, []);

  // --- 4. REACTIVE AI INTELLIGENCE ---
  const currentInsight = useMemo(() => {
    if (waterDepth >= 2.7) {
      return { type: 'CRITICAL', text: `DANGER: Depth at ${waterDepth}m. Immediate evacuation of Aundh-Ravet BRTS required.`, color: 'text-red-500', icon: <ShieldAlert size={16} /> };
    } else if (waterDepth >= 2.5) {
      return { type: 'WARNING', text: `High flow rate (${flowRate} m³/s). Retaining walls under stress. YOLOv8 monitoring structural integrity.`, color: 'text-orange-400', icon: <AlertTriangle size={16} /> };
    } else if (carsDetected > 3) {
      return { type: 'ANALYSIS', text: `Detected ${carsDetected} vehicles in low-elevation zone. Risk of stranding if rainfall increases.`, color: 'text-yellow-400', icon: <Eye size={16} /> };
    } else {
      return { type: 'MONITORING', text: `Conditions stable. Current depth ${waterDepth}m is within normal monsoon limits (Max 2.6m).`, color: 'text-cyan-400', icon: <Activity size={16} /> };
    }
  }, [waterDepth, flowRate, carsDetected]);

  return (
    <div className="relative w-full h-full min-h-[400px] bg-black rounded-xl overflow-hidden font-mono group">
      
      {/* 1. BACKGROUND STATIC FRAME */}
      <img 
        src="https://images.unsplash.com/photo-1542083582-74f07a7e6ce3?q=80&w=1000&auto=format&fit=crop" 
        alt="CCTV Feed Background" 
        className="absolute inset-0 w-full h-full object-cover opacity-50 grayscale brightness-75 contrast-125 select-none pointer-events-none"
      />

      {/* 2. OVERLAY: AI SCANNING RETICLE */}
      <div className="absolute inset-0 pointer-events-none z-20 overflow-hidden">
        <div 
          className="absolute left-0 w-full h-[2px] bg-cyan-400/50 shadow-[0_0_15px_rgba(34,211,238,0.8)]"
          style={{ top: `${scanPosition}%` }}
        ></div>
        <div className="absolute top-4 left-4 w-6 h-6 border-t-2 border-l-2 border-cyan-500/50"></div>
        <div className="absolute top-4 right-4 w-6 h-6 border-t-2 border-r-2 border-cyan-500/50"></div>
        <div className="absolute bottom-[20%] left-4 w-6 h-6 border-b-2 border-l-2 border-cyan-500/50"></div>
        <div className="absolute bottom-[20%] right-4 w-6 h-6 border-b-2 border-r-2 border-cyan-500/50"></div>
        
        <div className="absolute bottom-[10%] left-[10%] w-[80%] h-[30%] border border-cyan-500/30 bg-cyan-500/5 border-dashed flex items-end justify-center pb-2">
          <span className="text-cyan-400/70 text-xs font-bold tracking-widest"><Crosshair size={14} className="inline mr-1 mb-0.5"/> ACTIVE ANALYSIS ZONE</span>
        </div>
      </div>

      {/* 3. TOP HUD BAR */}
      <div className="absolute top-0 left-0 w-full p-3 bg-gradient-to-b from-black/90 to-transparent flex justify-between items-start pointer-events-none z-30">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-red-600 animate-pulse shadow-[0_0_8px_rgba(220,38,38,0.8)]"></span>
            <span className="text-white text-xs font-bold tracking-widest">CAM-04: SANGVI BRIDGE, PUNE</span>
          </div>
          <span className="text-[10px] text-slate-400 ml-4 flex items-center gap-1">
             <Scan size={10} className="text-cyan-500"/> LAT: 18.5830 | LNG: 73.8164 | {currentTime}
          </span>
        </div>
        <div className="flex flex-col items-end gap-2">
          <div className="flex items-center gap-2 px-2 py-1 bg-blue-900/40 border border-blue-500/30 rounded text-blue-400 text-[10px] uppercase font-bold backdrop-blur-sm">
            <Cpu size={12} /> YOLOv8_Live
          </div>
          <div className="text-[8px] text-emerald-500/80 text-right font-mono flex flex-col gap-0.5 mt-1 backdrop-blur-sm bg-black/20 p-1 rounded">
            {logs.map((log, i) => <span key={i} className={i === 0 ? "text-emerald-400 font-bold" : "opacity-60"}>{log}</span>)}
          </div>
        </div>
      </div>

      {/* 4. MOVABLE RAW VIDEO PIP (DRAG TO MOVE) */}
      <div 
        className={`absolute top-16 right-3 w-36 md:w-48 bg-black/90 border border-slate-700/80 rounded-lg overflow-hidden shadow-[0_0_20px_rgba(0,0,0,0.9)] flex flex-col z-50 ${isDragging ? 'shadow-cyan-500/30 ring-1 ring-cyan-500/50' : ''}`}
        style={{ 
          transform: `translate(${pipPos.x}px, ${pipPos.y}px)`, 
        }}
      >
        {/* DRAG HANDLE */}
        <div 
          onMouseDown={handleMouseDown}
          className="flex justify-between items-center px-2 py-1.5 bg-slate-900 border-b border-slate-700/80 cursor-grab active:cursor-grabbing hover:bg-slate-800 transition-colors"
          title="Drag to move"
        >
          <span className="text-[8px] md:text-[9px] text-slate-400 font-bold tracking-widest uppercase flex items-center gap-1 select-none pointer-events-none">
            <GripHorizontal size={12} className="text-cyan-500" />
            <Camera size={10} /> Raw Feed
          </span>
          <span className="flex items-center gap-1 text-[8px] md:text-[9px] text-red-500 font-bold animate-pulse select-none pointer-events-none">
            <span className="w-1.5 h-1.5 bg-red-500 rounded-full"></span> LIVE
          </span>
        </div>
        <div className="relative h-24 md:h-32 w-full bg-slate-800 pointer-events-none">
          <video autoPlay loop muted playsInline className="w-full h-full object-cover opacity-90 contrast-125" src="/cctv_feed.mp4"></video>
          <div className="absolute inset-0 pointer-events-none mix-blend-overlay bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_4px,3px_100%] z-50 opacity-20"></div>
        </div>
      </div>

      {/* 5. LEFT TELEMETRY PANEL */}
      <div className="absolute left-3 top-1/2 -translate-y-1/2 flex flex-col gap-3 pointer-events-none z-30">
        <div className="bg-black/70 border border-slate-700/80 p-2 rounded backdrop-blur-sm w-32 transition-colors duration-500" style={{ borderColor: waterDepth >= 2.7 ? 'rgba(239, 68, 68, 0.5)' : '' }}>
          <p className="text-[9px] text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1"><Activity size={10}/> Est. Depth</p>
          <p className={`text-lg font-bold transition-colors ${waterDepth >= 2.7 ? 'text-red-500' : waterDepth >= 2.5 ? 'text-orange-400' : 'text-cyan-400'}`}>
            {waterDepth}<span className="text-xs text-slate-300 ml-1">m</span>
          </p>
        </div>
        <div className="bg-black/70 border border-slate-700/80 p-2 rounded backdrop-blur-sm w-32">
          <p className="text-[9px] text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1"><Eye size={10}/> Objects</p>
          <p className="text-lg font-bold text-emerald-400">{carsDetected} <span className="text-[9px] text-slate-300 ml-1 uppercase">Vehicles</span></p>
        </div>
        <div className="bg-black/70 border border-slate-700/80 p-2 rounded backdrop-blur-sm w-32">
          <p className="text-[9px] text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1"><Waves size={10}/> Flow Rate</p>
          <p className="text-lg font-bold text-blue-400">{flowRate} <span className="text-[9px] text-slate-300 ml-1">m³/s</span></p>
        </div>
      </div>

      {/* 6. BOTTOM REACTIVE AI TICKER */}
      <div className="absolute bottom-0 left-0 w-full z-30 pointer-events-none">
        <div className="h-12 w-full bg-gradient-to-t from-black/90 to-transparent"></div>
        <div className="bg-black/90 border-t border-slate-700/80 p-3 backdrop-blur-md flex items-center gap-3 transition-colors duration-500">
          <div className={`p-2 rounded-lg bg-slate-900 border ${currentInsight.type === 'CRITICAL' || currentInsight.type === 'WARNING' ? 'border-red-500/50 text-red-500 animate-pulse shadow-[0_0_10px_rgba(220,38,38,0.3)]' : 'border-blue-500/50 text-blue-400'}`}>
            {currentInsight.icon}
          </div>
          
          <div className="flex-1 overflow-hidden">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-0.5 flex items-center gap-1">
              <Terminal size={10} /> AI Vision: {currentInsight.type}
            </p>
            <p className={`text-xs md:text-sm font-bold tracking-wide animate-in fade-in slide-in-from-right-2 duration-300 ${currentInsight.color}`}>
              {currentInsight.text}
            </p>
          </div>
        </div>
      </div>

    </div>
  );
};

export default CCTVFeed;