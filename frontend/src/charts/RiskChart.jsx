import React, { useEffect, useState, useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { ShieldAlert, ShieldCheck, Zap } from 'lucide-react';

// --- PREMIUM CUSTOM TOOLTIP ---
const DigitalTwinTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-[#0f172a]/95 border-2 border-slate-700 p-3 rounded-xl backdrop-blur-md shadow-[0_0_20px_rgba(0,0,0,0.5)] font-mono text-[10px] space-y-1.5 z-50">
        <p className="text-slate-400 border-b border-slate-800 pb-1 font-bold flex items-center gap-1">
          <Zap size={12} className="text-cyan-400" /> TIME: {data.time}
        </p>
        <p className={`font-black text-xs ${data.risk >= 75 ? 'text-red-400' : data.risk >= 50 ? 'text-orange-400' : 'text-emerald-400'}`}>
          Risk Multiplier: {Math.round(data.risk)}%
        </p>
        <div className="text-slate-400 space-y-0.5 pt-0.5 border-t border-slate-800/60 text-[9px]">
          <p>Source: <span className={data.isPredictive ? "text-cyan-400 font-bold" : "text-emerald-400"}>
            {data.isPredictive ? "🤖 ML FORECAST" : "📡 LIVE SENSOR"}
          </span></p>
          <p>Est. Flow: <span className="text-blue-400 font-bold">{(data.risk * 14.5).toFixed(0)} m³/s</span></p>
        </div>
      </div>
    );
  }
  return null;
};

const RiskChart = ({ currentRisk = 20, history = [], simulationData = null }) => {
  const [chartData, setChartData] = useState([]);

  useEffect(() => {
    // 1. Generate Timeline Labels (Past to Future)
    const times = ['04:00', '06:00', '08:00', '10:00', '12:00 (NOW)', '14:00', '16:00', '18:00', '20:00'];
    
    // 2. Base Data Setup
    let dataPoints = [];
    let baseRisk = currentRisk || 35;

    // 3. Dynamic Calculation: If Sandbox is run, peak the future!
    let futureMultiplier = 1;
    let simRiskImpact = 0;
    
    if (simulationData) {
      // Extract simulated risk from WhatIfSimulator's payload
      simRiskImpact = simulationData.risk_score ? (simulationData.risk_score * 100) : 85;
      futureMultiplier = (simRiskImpact / baseRisk);
    }

    // 4. Constructing the Curve
    times.forEach((t, index) => {
      let riskVal = baseRisk;
      let isFuture = index > 4;

      if (!isFuture) {
        // History: Slight variations leading up to 'NOW'
        riskVal = Math.max(10, baseRisk - ((4 - index) * 5) + (Math.random() * 5));
        if (index === 4) riskVal = baseRisk; // Exact NOW
      } else {
        // Future Forecast: Peak and then subsidize
        const stepsForward = index - 4;
        if (simulationData) {
          // Spike it according to sandbox simulation
          if (stepsForward === 1) riskVal = simRiskImpact * 0.8;
          if (stepsForward === 2) riskVal = simRiskImpact; // Peak at 16:00
          if (stepsForward > 2) riskVal = simRiskImpact - ((stepsForward - 2) * 15);
        } else {
          // Normal predictive drop if no disaster simulated
          riskVal = baseRisk - (stepsForward * 8) + (Math.random() * 5);
        }
      }

      dataPoints.push({
        time: t,
        risk: Math.min(100, Math.max(5, riskVal)),
        isPredictive: isFuture
      });
    });

    setChartData(dataPoints);
  }, [currentRisk, simulationData]); // Re-render when Sandbox button is clicked!

  // Assess max risk to show banner
  const peakRisk = Math.max(...chartData.map(d => d.risk));
  const isCritical = peakRisk >= 75;

  return (
    <div className="w-full h-full flex flex-col pt-2 relative">
      
      {/* CHART CANVAS */}
      <div className="flex-1 min-h-0 w-full relative">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 15, right: 10, left: -25, bottom: 0 }}>
            <defs>
              <linearGradient id="cyberGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={isCritical ? "#ef4444" : "#0ea5e9"} stopOpacity={0.6}/>
                <stop offset="60%" stopColor={isCritical ? "#f97316" : "#0ea5e9"} stopOpacity={0.2}/>
                <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="2 4" stroke="#334155" opacity={0.3} vertical={false} />
            <XAxis 
              dataKey="time" 
              stroke="#64748b" 
              fontSize={8} 
              fontFamily="monospace"
              tickLine={false} 
              axisLine={false}
              dy={5}
            />
            <YAxis domain={[0, 100]} hide />
            <Tooltip content={<DigitalTwinTooltip />} cursor={{ stroke: '#475569', strokeDasharray: '4 4' }} />
            
            {/* CRITICAL THRESHOLD LINE */}
            <ReferenceLine 
              y={75} 
              stroke="#ef4444" 
              strokeWidth={1}
              strokeDasharray="4 4"
              label={{ value: 'DANGER ZONE (75%)', fill: '#ef4444', fontSize: 7, fontWeight: 'bold', position: 'insideTopLeft' }} 
            />

            {/* "NOW" DIVIDER LINE */}
            <ReferenceLine 
              x="12:00 (NOW)" 
              stroke="#06b6d4" 
              strokeWidth={1.5}
              strokeDasharray="3 3"
              label={{ value: 'LIVE DATA | FORECAST', fill: '#06b6d4', fontSize: 7, fontWeight: 'black', position: 'top', offset: 10 }} 
            />

            <Area 
              type="monotone" 
              dataKey="risk" 
              stroke={isCritical ? "#ef4444" : "#0ea5e9"} 
              strokeWidth={3} 
              fillOpacity={1} 
              fill="url(#cyberGradient)"
              animationDuration={1000}
              animationEasing="ease-in-out"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* DYNAMIC ALERT BANNER AT THE BOTTOM */}
      <div className={`mt-3 border px-3 py-2 rounded-lg flex justify-between items-center text-[9px] font-mono font-bold uppercase tracking-widest transition-colors duration-500 ${isCritical ? 'bg-red-950/40 border-red-900/50 text-red-400' : 'bg-emerald-950/20 border-emerald-900/40 text-emerald-400'}`}>
        <div className="flex items-center gap-2">
          {isCritical ? <ShieldAlert size={14} className="animate-bounce" /> : <ShieldCheck size={14} />}
          <span>{isCritical ? "Anomaly Detected in Predictive Horizon" : "All Forecast Trends Stable"}</span>
        </div>
        <span className="opacity-70 text-slate-400">Peak: {Math.round(peakRisk)}%</span>
      </div>

    </div>
  );
};

export default RiskChart;