import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Waves, Home, AlertTriangle, Thermometer, Droplets, Wind, CloudRain, Activity, Sliders, Radio, Route as RouteIcon, BrainCircuit, FileText, Settings as SettingsIcon, ChevronRight } from 'lucide-react';
import ThreeDMapSimulation from '../maps/ThreeDMapSimulation';
import CCTVFeed from '../components/CCTVFeed';
import RiskChart from '../charts/RiskChart';
import WhatIfSimulator from '../components/WhatIfSimulator';
import LoRaNetwork from '../components/LoRaNetwork';

// --- ENGINE: GET LOCAL SETTINGS ---
const getSettings = () => {
  const local = localStorage.getItem('urban_dt_settings');
  return local ? JSON.parse(local) : { backendUrl: 'http://localhost:8000', riskThreshold: 75 };
};

const Dashboard = () => {
  const navigate = useNavigate();
  
  // SYSTEM CONFIG STATE (Linked to Settings Page)
  const [sysConfig, setSysConfig] = useState(getSettings());
  const [simulationData, setSimulationData] = useState(null);

  // --- 1. DYNAMIC REAL-TIME STATES ---
  const [riverLevel, setRiverLevel] = useState(8.4);
  const [trend, setTrend] = useState('Rising');
  const [activeShelters, setActiveShelters] = useState(0); 
  const [totalShelters, setTotalShelters] = useState(0);
  const [riskHistory, setRiskHistory] = useState(Array(12).fill(45)); 
  const [climate, setClimate] = useState({ temp: 28.0, humidity: 78, wind: 35.0, rain: 15.0 });

  // --- ENGINE: LISTEN FOR SETTINGS CHANGES LIVE ---
  useEffect(() => {
    const handleSettingsUpdate = () => {
      setSysConfig(getSettings());
    };
    window.addEventListener('settingsUpdated', handleSettingsUpdate);
    return () => window.removeEventListener('settingsUpdated', handleSettingsUpdate);
  }, []);

  // --- DERIVED AI RISK MATRICES (Using Settings Threshold) ---
  const aiRisk = Math.min(100, Math.max(0, Math.round((riverLevel / 9.6) * 100)));
  const criticalThresh = sysConfig.riskThreshold; 
  const highThresh = criticalThresh - 15;
  const modThresh = criticalThresh - 40;

  // Dynamic UI Conditional Classes
  let riskLevelLabel = "LOW RISK";
  let riskStripClass = "bg-emerald-500/20 border-emerald-500/50 text-emerald-400";
  let riskText = "text-emerald-500";
  let riskGlow = "hover:border-emerald-500/50 hover:shadow-[0_0_15px_rgba(16,185,129,0.15)]";
  
  if (aiRisk >= criticalThresh) {
    riskLevelLabel = "CRITICAL EMERGENCY";
    riskStripClass = "bg-red-500/20 border-red-500/50 text-red-400 animate-pulse";
    riskText = "text-red-500";
    riskGlow = "hover:border-red-500/80 hover:shadow-[0_0_15px_rgba(239,68,68,0.2)]";
  } else if (aiRisk >= highThresh) {
    riskLevelLabel = "HIGH RISK WARNING";
    riskStripClass = "bg-orange-500/20 border-orange-500/50 text-orange-400";
    riskText = "text-orange-500";
    riskGlow = "hover:border-orange-500/80 hover:shadow-[0_0_15px_rgba(249,115,22,0.2)]";
  } else if (aiRisk >= modThresh) {
    riskLevelLabel = "MODERATE RISK";
    riskStripClass = "bg-yellow-500/20 border-yellow-500/50 text-yellow-400";
    riskText = "text-yellow-500";
    riskGlow = "hover:border-yellow-500/50 hover:shadow-[0_0_15px_rgba(234,179,8,0.15)]";
  }

  // --- LIVE WEATHER FETCH ---
  useEffect(() => {
    const fetchLiveWeather = async () => {
      try {
        const response = await fetch('https://api.open-meteo.com/v1/forecast?latitude=18.6298&longitude=73.7997&current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m');
        const data = await response.json();
        if (data?.current) {
          setClimate({
            temp: data.current.temperature_2m,
            humidity: data.current.relative_humidity_2m,
            wind: data.current.wind_speed_10m,
            rain: data.current.precipitation
          });
        }
      } catch (error) {
        console.error("Live weather fetch failed", error);
      }
    };
    fetchLiveWeather();
    const weatherInterval = setInterval(fetchLiveWeather, 300000);
    return () => clearInterval(weatherInterval);
  }, []);

  // --- REAL-TIME DB SHELTER SYNC ---
  useEffect(() => {
    let isMounted = true;
    const fetchRealShelters = async () => {
      try {
        const response = await fetch(`${sysConfig.backendUrl}/api/v1/shelter/`);
        if (response.ok && isMounted) {
          const data = await response.json();
          if (Array.isArray(data)) {
            setTotalShelters(data.length);
            const availableShelters = data.filter(s => {
              const occupancy = s.capacity > 0 ? (s.occupied / s.capacity) : 0;
              return occupancy < 1; 
            }).length;
            setActiveShelters(availableShelters);
          }
        }
      } catch (error) {
        // Silent fail
      }
    };

    fetchRealShelters();
    const shelterSyncInterval = setInterval(fetchRealShelters, 5000);
    return () => {
      isMounted = false;
      clearInterval(shelterSyncInterval);
    };
  }, [sysConfig.backendUrl]);

  // --- SENSOR TICK (River Fluctuation) ---
  useEffect(() => {
    const sensorInterval = setInterval(() => {
      setRiverLevel(prev => {
        const change = (Math.random() * 0.4 - 0.2);
        const newLevel = Math.max(0, prev + change);
        
        if (change > 0.08) setTrend('Rising');
        else if (change < -0.08) setTrend('Falling');
        else setTrend('Stable');
        
        return parseFloat(newLevel.toFixed(1));
      });

      setRiskHistory(prev => {
        const newRisk = Math.min(100, Math.max(0, Math.round((riverLevel / 9.6) * 100)));
        return [...prev.slice(1), newRisk]; 
      });
    }, 3000); 

    return () => clearInterval(sensorInterval);
  }, [riverLevel]);

  return (
    <div className="bg-[#0b1120] min-h-screen p-4 md:p-6 text-slate-200 font-sans flex flex-col gap-6 overflow-y-auto custom-scrollbar">
      
      {/* ROW 1: TOP METRICS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 shrink-0">
        <div className="bg-[#1e293b] border border-slate-700/50 rounded-2xl p-5 flex items-center shadow-lg transition-colors">
          <Waves className="text-blue-400 mr-4" size={42} strokeWidth={1.5} />
          <div>
            <p className="text-slate-400 text-xs font-semibold mb-1 uppercase tracking-wider">River Level (Pawana)</p>
            <div className="flex items-baseline space-x-2">
              <h2 className="text-3xl font-bold text-white">{riverLevel}m</h2>
              <span className={`text-xs font-bold flex items-center ${trend === 'Rising' ? 'text-red-400' : trend === 'Falling' ? 'text-emerald-400' : 'text-blue-400'}`}>
                {trend === 'Rising' ? '↑ Rising' : trend === 'Falling' ? '↓ Falling' : '→ Stable'}
              </span>
            </div>
          </div>
        </div>

        {/* CLICKABLE SHELTER ROUTE */}
        <div 
          onClick={() => navigate('/shelters')}
          className="bg-[#1e293b] border border-slate-700/50 rounded-2xl p-5 flex items-center shadow-lg cursor-pointer hover:bg-slate-800 hover:scale-[1.02] hover:border-cyan-500/50 transition-all group"
        >
          <Home className="text-cyan-400 mr-4 group-hover:scale-110 transition-transform" size={42} strokeWidth={1.5} />
          <div className="flex-1">
            <p className="text-slate-400 text-xs font-semibold mb-1 uppercase tracking-wider group-hover:text-cyan-300">Active Shelters</p>
            <div className="flex items-baseline space-x-2">
              <h2 className="text-3xl font-bold text-cyan-400">{activeShelters}<span className="text-xl text-slate-500">/{totalShelters}</span></h2>
            </div>
          </div>
          <div className="text-slate-600 group-hover:text-cyan-400 transition-colors">
            <ChevronRight size={24} />
          </div>
        </div>

        {/* CLICKABLE AI FLOOD RISK */}
        <div 
          onClick={() => navigate('/flood-risk')}
          className={`bg-[#1e293b] border border-slate-700/50 rounded-2xl p-5 flex items-center shadow-lg cursor-pointer hover:scale-[1.02] transition-all group ${riskGlow}`}
        >
          <AlertTriangle className={`${riskText} mr-4 transition-colors group-hover:animate-pulse`} size={42} strokeWidth={1.5} />
          <div className="flex-1">
            <p className="text-slate-400 text-xs font-semibold mb-1 uppercase tracking-wider group-hover:text-white transition-colors">AI Flood Risk</p>
            <h2 className={`text-3xl font-bold ${riskText} transition-colors`}>{aiRisk}%</h2>
          </div>
          <div className={`${riskText} opacity-50 group-hover:opacity-100 transition-opacity`}>
            <ChevronRight size={24} />
          </div>
        </div>
      </div>

      {/* ROW 2: LIVE URBAN CLIMATE STRIP */}
      <div className="bg-[#1e293b] border border-slate-700/50 rounded-2xl p-4 flex flex-wrap gap-4 justify-between items-center shadow-lg shrink-0">
        <div className="flex flex-wrap gap-6 items-center">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Live Pimpri Climate</p>
          </div>
          <div className="flex items-center space-x-2">
            <Thermometer className="text-blue-400" size={20} />
            <div><p className="text-[10px] text-slate-400 uppercase">Temp</p><p className="font-bold text-sm">{climate.temp}°C</p></div>
          </div>
          <div className="flex items-center space-x-2">
            <Droplets className="text-cyan-400" size={20} />
            <div><p className="text-[10px] text-slate-400 uppercase">Humidity</p><p className="font-bold text-sm">{climate.humidity}%</p></div>
          </div>
          <div className="flex items-center space-x-2">
            <Wind className="text-teal-400" size={20} />
            <div><p className="text-[10px] text-slate-400 uppercase">Wind</p><p className="font-bold text-sm">{climate.wind}km/h</p></div>
          </div>
          <div className="flex items-center space-x-2">
            <CloudRain className="text-blue-500" size={20} />
            <div><p className="text-[10px] text-slate-400 uppercase">Rainfall</p><p className="font-bold text-sm">{climate.rain}mm</p></div>
          </div>
        </div>
        <div className={`border px-4 py-1.5 rounded-full text-xs font-bold tracking-wide transition-colors ${riskStripClass}`}>
          WARNING: {riskLevelLabel}
        </div>
      </div>

      {/* 🚀 ROW 2.5: SYSTEM MODULES QUICK ACCESS 🚀 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 shrink-0">
        <div onClick={() => navigate('/routes')} className="bg-gradient-to-br from-[#1e293b] to-[#0f172a] p-4 rounded-xl border border-slate-700/50 shadow-lg flex items-center gap-3 cursor-pointer hover:border-blue-500/50 hover:shadow-[0_0_15px_rgba(59,130,246,0.2)] hover:-translate-y-1 transition-all group">
          <div className="bg-blue-500/20 p-2.5 rounded-lg border border-blue-500/30 text-blue-400 group-hover:bg-blue-500 group-hover:text-white transition-colors"><RouteIcon size={20} /></div>
          <div>
            <p className="text-[11px] uppercase tracking-widest text-slate-200 font-bold group-hover:text-blue-400 transition-colors">Evacuation</p>
            <p className="text-[9px] text-slate-500 font-medium mt-0.5">Dynamic Safe Routes</p>
          </div>
        </div>
        
        <div onClick={() => navigate('/explainability')} className="bg-gradient-to-br from-[#1e293b] to-[#0f172a] p-4 rounded-xl border border-slate-700/50 shadow-lg flex items-center gap-3 cursor-pointer hover:border-purple-500/50 hover:shadow-[0_0_15px_rgba(168,85,247,0.2)] hover:-translate-y-1 transition-all group">
          <div className="bg-purple-500/20 p-2.5 rounded-lg border border-purple-500/30 text-purple-400 group-hover:bg-purple-500 group-hover:text-white transition-colors"><BrainCircuit size={20} /></div>
          <div>
            <p className="text-[11px] uppercase tracking-widest text-slate-200 font-bold group-hover:text-purple-400 transition-colors">Explainability</p>
            <p className="text-[9px] text-slate-500 font-medium mt-0.5">XAI & Model Metrics</p>
          </div>
        </div>

        <div onClick={() => navigate('/reports')} className="bg-gradient-to-br from-[#1e293b] to-[#0f172a] p-4 rounded-xl border border-slate-700/50 shadow-lg flex items-center gap-3 cursor-pointer hover:border-emerald-500/50 hover:shadow-[0_0_15px_rgba(16,185,129,0.2)] hover:-translate-y-1 transition-all group">
          <div className="bg-emerald-500/20 p-2.5 rounded-lg border border-emerald-500/30 text-emerald-400 group-hover:bg-emerald-500 group-hover:text-white transition-colors"><FileText size={20} /></div>
          <div>
            <p className="text-[11px] uppercase tracking-widest text-slate-200 font-bold group-hover:text-emerald-400 transition-colors">Audit Reports</p>
            <p className="text-[9px] text-slate-500 font-medium mt-0.5">Historical Infrastructure</p>
          </div>
        </div>

        <div onClick={() => navigate('/settings')} className="bg-gradient-to-br from-[#1e293b] to-[#0f172a] p-4 rounded-xl border border-slate-700/50 shadow-lg flex items-center gap-3 cursor-pointer hover:border-slate-400/50 hover:shadow-[0_0_15px_rgba(148,163,184,0.15)] hover:-translate-y-1 transition-all group">
          <div className="bg-slate-600/20 p-2.5 rounded-lg border border-slate-600/30 text-slate-400 group-hover:bg-slate-500 group-hover:text-white transition-colors"><SettingsIcon size={20} /></div>
          <div>
            <p className="text-[11px] uppercase tracking-widest text-slate-200 font-bold group-hover:text-white transition-colors">Configuration</p>
            <p className="text-[9px] text-slate-500 font-medium mt-0.5">APIs & Global Thresholds</p>
          </div>
        </div>
      </div>

      {/* ROW 3: MAP & CCTV */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 shrink-0 min-h-[450px]">
        <div className="lg:col-span-2 bg-[#1e293b] border border-slate-700/50 rounded-2xl p-4 flex flex-col shadow-lg">
           <div className="flex justify-between items-center mb-3">
             <h3 className="text-slate-300 text-sm font-semibold uppercase tracking-wider">Pawana River Basin Crowdsourcing</h3>
           </div>
           <div className="relative flex-1 w-full rounded-xl overflow-hidden border border-slate-800">
             <ThreeDMapSimulation 
               simulationData={simulationData} 
               floodData={simulationData?.flood_geojson} 
             />
           </div>
        </div>
        
        <div className="bg-[#1e293b] border border-slate-700/50 rounded-2xl p-4 flex flex-col shadow-lg">
           <div className="flex justify-between items-center mb-3">
             <h3 className="text-slate-300 text-sm font-semibold uppercase tracking-wider">YOLOv8 Processed CCTV</h3>
           </div>
           <div className="relative flex-1 w-full rounded-xl overflow-hidden border border-slate-800 bg-black">
             <CCTVFeed />
           </div>
        </div>
      </div>

      {/* ROW 4: CHARTS & SIMULATOR (FIXED LAYOUT GRID) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 shrink-0 min-h-[400px]">
        
        {/* DYNAMIC RISK CHART */}
        <div className="bg-gradient-to-br from-[#1e293b] to-[#0f172a] border border-slate-700/50 rounded-2xl p-6 shadow-lg flex flex-col relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-indigo-500"></div>
          <div className="flex items-center gap-2 mb-4">
            <Activity className="text-blue-400" size={20} />
            <h3 className="text-slate-200 text-sm font-semibold uppercase tracking-wider">Real-Time Risk Trend Analysis</h3>
          </div>
          <div className="relative flex-1 w-full h-full min-h-[250px] flex items-center justify-center">
             <RiskChart 
               currentRisk={aiRisk} 
               history={riskHistory} 
               simulationData={simulationData} 
             />
          </div>
        </div>
        
        {/* WHAT-IF SIMULATOR */}
        <div className="bg-gradient-to-br from-[#162032] to-[#1e293b] border border-slate-700/50 rounded-2xl p-6 shadow-2xl relative flex flex-col">
          <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-cyan-400 to-teal-400 shadow-[0_0_10px_rgba(34,211,238,0.6)]"></div>
          <div className="flex items-center gap-2 mb-6">
            <Sliders className="text-cyan-400" size={20} />
            <h3 className="text-slate-200 text-sm font-semibold uppercase tracking-wider drop-shadow-md">Policy & Dam Simulator Sandbox</h3>
          </div>
          <div className="flex-1 w-full">
            <WhatIfSimulator setSimulationData={setSimulationData} />
          </div>
        </div>
      </div> 
      {/* --- END OF ROW 4 GRID --- */}

      {/* ROW 5: MESH NETWORK & ARCHITECTURE (NOW SAFELY OUTSIDE THE GRID) */}
      <div className="bg-gradient-to-br from-[#1e293b] to-[#0f172a] border border-slate-700/50 rounded-2xl p-6 shadow-xl shrink-0 min-h-[300px] mt-2">
        <div className="flex items-center gap-2 mb-4">
          <Radio className="text-purple-400" size={20} />
          <h3 className="text-slate-200 text-sm font-semibold uppercase tracking-wider">Communication Backbone: LoRa IoT Mesh</h3>
        </div>
        
        <div className="w-full h-full">
          <LoRaNetwork />
        </div>
      </div>

    </div>
  );
};

export default Dashboard;