import React, { useState, useEffect } from 'react';
import { Settings as SettingsIcon, Bell, Shield, Database, Save, Server, Key, Smartphone, Radio, Zap, Loader2, CheckCircle } from 'lucide-react';

const Settings = () => {
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // 1. DEFAULT FALLBACK STATE
  const defaultConfig = {
    mapboxToken: '',
    twilioSid: '',
    backendUrl: 'http://localhost:8000',
    autoSms: true,
    riskThreshold: 75,
    loraFrequency: '865-867 MHz (India)',
    nodePing: 'Every 5 Seconds'
  };

  const [config, setConfig] = useState(defaultConfig);

  // 2. ENGINE: LOAD SAVED SETTINGS ON PAGE LOAD
  useEffect(() => {
    const savedSettings = localStorage.getItem('urban_dt_settings');
    if (savedSettings) {
      try {
        setConfig(JSON.parse(savedSettings));
      } catch (error) {
        console.error("Error loading settings from local storage:", error);
      }
    }
  }, []);

  // 3. ENGINE: SAVE SETTINGS TO LOCAL STORAGE
  const handleSave = () => {
    setIsSaving(true);
    setSaveSuccess(false);

    // Simulate API/Network delay for premium feel
    setTimeout(() => {
      // Save data locally so it survives page refreshes
      localStorage.setItem('urban_dt_settings', JSON.stringify(config));
      
      // Dispatch event in case other components are listening for settings change
      window.dispatchEvent(new Event('settingsUpdated'));

      setIsSaving(false);
      setSaveSuccess(true);
      
      // Remove success message after 3 seconds
      setTimeout(() => setSaveSuccess(false), 3000);
    }, 1200);
  };

  return (
    <div className="bg-[#0b1120] min-h-[calc(100vh-5rem)] p-4 md:p-6 text-slate-200 font-sans flex flex-col gap-6 overflow-y-auto custom-scrollbar">
      
      {/* HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-[#1e293b]/50 p-5 rounded-2xl border border-slate-700/50 shadow-lg gap-4 shrink-0">
        <div>
          <h2 className="text-xl font-black text-white flex items-center gap-2 uppercase tracking-wider">
            <SettingsIcon size={24} className="text-cyan-400" /> System Configuration
          </h2>
          <p className="text-slate-400 text-xs mt-1">Manage API keys, notification thresholds, and core ML engine parameters.</p>
        </div>
        <button 
          onClick={handleSave}
          disabled={isSaving}
          className={`text-[10px] font-bold uppercase tracking-widest py-2.5 px-6 rounded-lg flex items-center gap-2 transition-all shadow-lg ${
            saveSuccess 
              ? 'bg-emerald-600 text-white shadow-emerald-900/20' 
              : 'bg-cyan-600 hover:bg-cyan-500 text-white shadow-cyan-900/20'
          }`}
        >
          {isSaving ? <Loader2 size={16} className="animate-spin" /> : saveSuccess ? <CheckCircle size={16} /> : <Save size={16} />}
          {isSaving ? 'Saving Configurations...' : saveSuccess ? 'Settings Applied' : 'Save Changes'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* API & INTEGRATIONS */}
        <div className="bg-[#1e293b] rounded-xl border border-slate-700/50 shadow-lg p-5">
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest mb-4 flex items-center gap-2 border-b border-slate-700 pb-2">
            <Key size={16} className="text-purple-400" /> External APIs & Integrations
          </h3>
          
          <div className="space-y-4">
            <div>
              <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1.5 block">Mapbox Access Token (GIS Routing)</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Database size={14} className="text-slate-500" />
                </div>
                <input 
                  type="password" 
                  value={config.mapboxToken}
                  onChange={(e) => setConfig({...config, mapboxToken: e.target.value})}
                  placeholder="pk.eyJ1Ijoi..."
                  className="w-full bg-[#0f172a] border border-slate-600 rounded-lg pl-9 pr-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 transition-colors placeholder-slate-600"
                />
              </div>
            </div>

            <div>
              <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1.5 block">Twilio Account SID (Emergency SMS)</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Smartphone size={14} className="text-slate-500" />
                </div>
                <input 
                  type="password" 
                  value={config.twilioSid}
                  onChange={(e) => setConfig({...config, twilioSid: e.target.value})}
                  placeholder="ACb192837465..."
                  className="w-full bg-[#0f172a] border border-slate-600 rounded-lg pl-9 pr-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 transition-colors placeholder-slate-600"
                />
              </div>
            </div>

            <div>
              <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1.5 block">FastAPI Backend Target URL</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Server size={14} className="text-slate-500" />
                </div>
                <input 
                  type="text" 
                  value={config.backendUrl}
                  onChange={(e) => setConfig({...config, backendUrl: e.target.value})}
                  className="w-full bg-[#0f172a] border border-slate-600 rounded-lg pl-9 pr-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 transition-colors"
                />
              </div>
            </div>
          </div>
        </div>

        {/* NOTIFICATION & AUTOMATION RULES */}
        <div className="bg-[#1e293b] rounded-xl border border-slate-700/50 shadow-lg p-5">
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest mb-4 flex items-center gap-2 border-b border-slate-700 pb-2">
            <Shield size={16} className="text-orange-400" /> Operational Rules & Thresholds
          </h3>
          
          <div className="space-y-6">
            {/* Auto SMS Toggle */}
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                  <Bell size={14} className="text-orange-400" /> Automated Emergency Broadcasts
                </p>
                <p className="text-[9px] text-slate-500 mt-1">Automatically dispatch Twilio SMS to residents when AI risk exceeds threshold.</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" checked={config.autoSms} onChange={() => setConfig({...config, autoSms: !config.autoSms})} className="sr-only peer" />
                <div className="w-11 h-6 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-500"></div>
              </label>
            </div>

            {/* Risk Threshold Slider */}
            <div>
              <div className="flex justify-between text-slate-300 font-medium mb-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider">Critical Action Trigger Threshold</span>
                <span className="font-mono bg-[#0f172a] text-orange-400 px-1.5 py-0.5 rounded font-bold text-xs">{config.riskThreshold}%</span>
              </div>
              <input 
                type="range" min="50" max="95" step="5" 
                value={config.riskThreshold} 
                onChange={(e) => setConfig({...config, riskThreshold: parseInt(e.target.value)})} 
                className="w-full accent-orange-500 h-1 bg-slate-800 rounded cursor-pointer mt-2" 
              />
              <p className="text-[9px] text-slate-500 mt-2">Any ML prediction above this percentage will bypass manual approval and initiate protocol.</p>
            </div>
          </div>
        </div>

        {/* HARDWARE TELEMETRY */}
        <div className="bg-[#1e293b] rounded-xl border border-slate-700/50 shadow-lg p-5 lg:col-span-2">
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest mb-4 flex items-center gap-2 border-b border-slate-700 pb-2">
            <Radio size={16} className="text-emerald-400" /> Hardware & LoRa Mesh Settings
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-[#0f172a] p-4 rounded-lg border border-slate-700">
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-1">Gateway Frequency</p>
              {/* FIXED: Bound select to state */}
              <select 
                value={config.loraFrequency}
                onChange={(e) => setConfig({...config, loraFrequency: e.target.value})}
                className="w-full bg-transparent text-emerald-400 font-bold text-sm outline-none border-b border-slate-600 pb-1 cursor-pointer"
              >
                <option value="865-867 MHz (India)">865-867 MHz (India)</option>
                <option value="915 MHz (US)">915 MHz (US)</option>
                <option value="433 MHz (Asia)">433 MHz (Asia)</option>
              </select>
            </div>
            
            <div className="bg-[#0f172a] p-4 rounded-lg border border-slate-700">
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-1">Node Heartbeat Ping</p>
              {/* FIXED: Bound select to state */}
              <select 
                value={config.nodePing}
                onChange={(e) => setConfig({...config, nodePing: e.target.value})}
                className="w-full bg-transparent text-emerald-400 font-bold text-sm outline-none border-b border-slate-600 pb-1 cursor-pointer"
              >
                <option value="Every 5 Seconds">Every 5 Seconds</option>
                <option value="Every 15 Seconds">Every 15 Seconds</option>
                <option value="Every 1 Minute">Every 1 Minute</option>
              </select>
            </div>

            <div className="bg-[#0f172a] p-4 rounded-lg border border-slate-700 flex items-center justify-between">
               <div>
                 <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-1">Mesh Self-Healing</p>
                 <p className="text-[9px] text-slate-400">Auto-reroute packets</p>
               </div>
               <Zap size={24} className="text-emerald-400 animate-pulse" />
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Settings;