import React, { useState, useEffect, useRef, useMemo } from 'react';
import mapboxgl from 'mapbox-gl';
import Map, { Marker, Source, Layer, Popup } from 'react-map-gl';
import { AlertTriangle, MapPin, Settings2, Activity, ChevronRight, Users, Bus, Percent, ShieldAlert, Crosshair } from 'lucide-react';
import 'mapbox-gl/dist/mapbox-gl.css';

const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_TOKEN;

// Dynamic Disaster Zones
const DANGER_ZONES = [
  { id: 'flood', name: "Pawana River (Flood)", lat: 18.6250, lng: 73.7850, type: "Flood" },
  { id: 'chem', name: "Bhosari MIDC (Spill)", lat: 18.6350, lng: 73.8200, type: "Hazard" },
  { id: 'crash', name: "Wakad Hwy (Crash)", lat: 18.5900, lng: 73.7550, type: "Accident" }
];

// 15 Realistic Shelters
const INITIAL_SHELTERS = [
  { id: 1, name: "PCMC School #4", lat: 18.6300, lng: 73.7800, total: 120, filled: 76 },
  { id: 2, name: "Kalewadi Comm Hall", lat: 18.6120, lng: 73.7800, total: 150, filled: 105 },
  { id: 3, name: "Thergaon Municipal", lat: 18.6150, lng: 73.7650, total: 200, filled: 140 },
  { id: 4, name: "PCMC Rahatani", lat: 18.6050, lng: 73.7850, total: 120, filled: 114 }, 
  { id: 5, name: "PCMC School #2", lat: 18.6200, lng: 73.7750, total: 100, filled: 75 },
  { id: 6, name: "PCMC School #3", lat: 18.6350, lng: 73.7900, total: 150, filled: 80 },
  { id: 7, name: "Pimpri Community", lat: 18.6250, lng: 73.8050, total: 300, filled: 210 },
  { id: 8, name: "Akurdi Relief", lat: 18.6450, lng: 73.7700, total: 100, filled: 76 },
  { id: 9, name: "Nigdi Pradhikaran", lat: 18.6500, lng: 73.7600, total: 200, filled: 110 },
  { id: 10, name: "Wakad Mun. School", lat: 18.5950, lng: 73.7650, total: 250, filled: 162 },
  { id: 11, name: "Pimple Saudagar", lat: 18.6000, lng: 73.7950, total: 200, filled: 84 },
  { id: 12, name: "Sangvi Tech Park", lat: 18.5850, lng: 73.8150, total: 500, filled: 60 },
  { id: 13, name: "Bhosari Ward", lat: 18.6200, lng: 73.8300, total: 150, filled: 75 },
  { id: 14, name: "Kasardi Village", lat: 18.6100, lng: 73.7500, total: 100, filled: 28 },
  { id: 15, name: "Dapodi River", lat: 18.5800, lng: 73.8250, total: 300, filled: 0 }
];

const getDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; 
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return parseFloat((R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)))).toFixed(1)); 
};

const MockDrill = () => {
  const mapRef = useRef(null);
  
  // NAYA: Dynamic Epicenter State
  const [activeZone, setActiveZone] = useState(DANGER_ZONES[0]);
  const [isRecalculating, setIsRecalculating] = useState(false);

  // States for overrides
  const [manualFullShelters, setManualFullShelters] = useState([]);
  const [blockedRoutes, setBlockedRoutes] = useState([]); 
  const [selectedPopup, setSelectedPopup] = useState(null);
  const [manualOverrideId, setManualOverrideId] = useState(null);
  const [realRoadRoutes, setRealRoadRoutes] = useState({});

  // NAYA: Fetch new roads whenever `activeZone` changes
  useEffect(() => {
    let isMounted = true;
    const fetchAllRoadNetworks = async () => {
      setIsRecalculating(true);
      const routesDict = {};
      const fetchPromises = INITIAL_SHELTERS.map(async (shelter) => {
        try {
          const url = `https://api.mapbox.com/directions/v5/mapbox/driving/${activeZone.lng},${activeZone.lat};${shelter.lng},${shelter.lat}?geometries=geojson&access_token=${MAPBOX_TOKEN}`;
          const res = await fetch(url);
          const data = await res.json();
          if (data.routes && data.routes.length > 0) routesDict[shelter.id] = data.routes[0].geometry;
        } catch (e) { console.error(e); }
      });
      
      await Promise.all(fetchPromises);
      
      if (isMounted) {
        setRealRoadRoutes(routesDict);
        setIsRecalculating(false);
        // Auto-fly to new disaster zone
        mapRef.current?.flyTo({ center: [activeZone.lng, activeZone.lat], zoom: 12.5, pitch: 45, duration: 2500, essential: true });
      }
    };
    
    fetchAllRoadNetworks();
    const timer = setTimeout(() => mapRef.current?.resize(), 300);
    
    return () => { isMounted = false; clearTimeout(timer); };
  }, [activeZone]);

  // Master AI Decision Engine (now depends on activeZone)
  const processedShelters = useMemo(() => {
    let shelters = INITIAL_SHELTERS.map(s => {
      const isManuallyFull = manualFullShelters.includes(s.id);
      const currentFilled = isManuallyFull ? s.total : s.filled;
      const occupancy = Math.round((currentFilled / s.total) * 100);
      const dist = getDistance(activeZone.lat, activeZone.lng, s.lat, s.lng);
      return { ...s, currentFilled, occupancy, dist, isFull: occupancy >= 100, isBlocked: blockedRoutes.includes(s.id) };
    });

    shelters.sort((a, b) => a.dist - b.dist);

    let validRank = 1;
    return shelters.map(s => {
      let recommendation = "";
      let status = s.isFull ? "FULL" : "Ready";
      let rank = null;

      if (s.isBlocked) {
        status = "ROAD BLOCKED";
        recommendation = "Path Compromised";
      } else if (s.isFull) {
        recommendation = "Capacity Exceeded";
      } else if (manualOverrideId === s.id) {
        recommendation = "MANUAL OVERRIDE";
        rank = 1; 
      } else {
        if (validRank === 1) { recommendation = "PRIMARY (Rank 1)"; rank = 1; validRank++; } 
        else if (validRank === 2) { recommendation = "BACKUP (Rank 2)"; rank = 2; validRank++; } 
        else if (validRank === 3) { recommendation = "LAST RESORT (Rank 3)"; rank = 3; validRank++; } 
        else { recommendation = "Standby Status"; }
      }
      return { ...s, status, recommendation, rank };
    });
  }, [manualFullShelters, blockedRoutes, manualOverrideId, activeZone]); // Added activeZone as dependency

  const handleZoneChange = (zone) => {
    if (activeZone.id === zone.id) return;
    setActiveZone(zone);
    setManualOverrideId(null); // Reset manual choice when disaster moves
  };

  const toggleShelterFull = (id) => {
    setManualFullShelters(prev => prev.includes(id) ? prev.filter(sid => sid !== id) : [...prev, id]);
    if (manualOverrideId === id) setManualOverrideId(null);
  };

  const toggleRouteBlock = (id) => {
    setBlockedRoutes(prev => prev.includes(id) ? prev.filter(sid => sid !== id) : [...prev, id]);
    if (manualOverrideId === id) setManualOverrideId(null);
  };

  const handleDivertManual = (shelter) => {
    if (shelter.isFull || shelter.isBlocked) return;
    setManualOverrideId(shelter.id);
    setSelectedPopup(shelter);
    mapRef.current?.flyTo({ center: [shelter.lng, shelter.lat], zoom: 14, pitch: 60, duration: 2000, essential: true });
  };

  const activePrimary = processedShelters.find(s => s.rank === 1);
  const activeCount = processedShelters.filter(s => s.rank !== null).length;

  return (
    <div className="bg-[#0b1120] h-screen w-full flex flex-col font-sans overflow-hidden p-4 gap-4 text-slate-200">
      
      {/* HEADER METRICS */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 flex-shrink-0">
        <div className="bg-[#1e293b] border border-slate-700/60 rounded-xl p-3 flex items-center gap-3">
          <Activity className="text-emerald-400" size={28} />
          <div>
            <p className="text-[10px] uppercase text-slate-400 tracking-wider">AI Strategy</p>
            <p className="text-xs font-bold text-white truncate max-w-[180px]">{isRecalculating ? "Recalculating..." : activeCount > 0 ? `${activeCount} Safe Corridors Open` : "CRITICAL: NO SAFE PATHS!"}</p>
          </div>
        </div>
        <div className="bg-[#1e293b] border border-slate-700/60 rounded-xl p-3 flex items-center gap-3">
          <Users className="text-blue-400" size={28} />
          <div>
            <p className="text-[10px] uppercase text-slate-400 tracking-wider">Evacuated Headcount</p>
            <p className="text-sm font-bold text-white">1,482 Residents</p>
          </div>
        </div>
        <div className="bg-[#1e293b] border border-slate-700/60 rounded-xl p-3 flex items-center gap-3">
          <ShieldAlert className="text-red-400" size={28} />
          <div>
            <p className="text-[10px] uppercase text-slate-400 tracking-wider">Compromised Paths</p>
            <p className="text-sm font-bold text-red-400">{blockedRoutes.length} Roads Blocked</p>
          </div>
        </div>
        <div className="bg-[#1e293b] border border-slate-700/60 rounded-xl p-3 flex items-center gap-3">
          <Percent className="text-amber-500" size={28} />
          <div>
            <p className="text-[10px] uppercase text-slate-400 tracking-wider">Network Capacity</p>
            <p className="text-sm font-bold text-amber-500">{15 - manualFullShelters.length} Shelters Ready</p>
          </div>
        </div>
      </div>

      {/* MID: MAP & MULTI-CONTROL PANEL */}
      <div className="flex-1 min-h-0 flex flex-col lg:flex-row gap-4 relative">
        
        {/* MULTI-BLOCK CHAOS CONTROLLER */}
        <div className="w-full lg:w-80 bg-[#1e293b]/95 border border-slate-700 rounded-xl flex flex-col shadow-xl z-10 overflow-hidden">
          
          {/* NAYA: Incident Selector */}
          <div className="p-3 border-b border-slate-700 bg-black/20">
             <h2 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2 mb-2">
              <Crosshair size={14} className="text-red-500" /> Trigger Incident Zone
            </h2>
            <div className="flex flex-col gap-1.5">
              {DANGER_ZONES.map(z => (
                <button 
                  key={z.id} 
                  onClick={() => handleZoneChange(z)}
                  className={`text-left px-3 py-1.5 text-xs font-bold rounded transition-colors ${activeZone.id === z.id ? 'bg-red-600 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}
                >
                  {z.name}
                </button>
              ))}
            </div>
          </div>

          <div className="p-3 border-b border-slate-700">
            <h2 className="text-xs font-bold text-slate-300 uppercase tracking-widest flex items-center gap-2">
              <Settings2 size={16} className="text-blue-400" /> Node Disruptor
            </h2>
          </div>
          
          <div className="flex-1 overflow-y-auto p-2 space-y-1 custom-scrollbar bg-[#0f172a]/50">
            {INITIAL_SHELTERS.map(s => {
              const isBlocked = blockedRoutes.includes(s.id);
              const isFull = manualFullShelters.includes(s.id);
              return (
                <div key={s.id} className="flex items-center justify-between bg-black/40 p-2 rounded border border-slate-800 hover:border-slate-600 transition-colors">
                  <span className="text-[10px] font-semibold text-slate-300 truncate w-28">{s.name}</span>
                  <div className="flex gap-2">
                    <button onClick={() => toggleRouteBlock(s.id)} className={`px-2 py-1 text-[9px] font-bold rounded flex items-center gap-1 transition-colors ${isBlocked ? 'bg-red-600 text-white' : 'bg-slate-700 text-slate-400 hover:bg-slate-600'}`}>
                      🚧 Block
                    </button>
                    <button onClick={() => toggleShelterFull(s.id)} className={`px-2 py-1 text-[9px] font-bold rounded flex items-center gap-1 transition-colors ${isFull ? 'bg-amber-600 text-white' : 'bg-slate-700 text-slate-400 hover:bg-slate-600'}`}>
                      👥 Full
                    </button>
                  </div>
                </div>
              )
            })}
          </div>

          {manualOverrideId && (
            <div className="p-3 border-t border-slate-700 bg-black/30">
              <button onClick={() => setManualOverrideId(null)} className="w-full text-center bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-bold py-1.5 rounded uppercase tracking-wider transition-colors">
                Clear Manual Override
              </button>
            </div>
          )}
        </div>

        {/* 3D MAP VIEW */}
        <div className="flex-1 h-full rounded-xl overflow-hidden border border-slate-700/80 bg-slate-900 relative">
          
          {/* NAYA: Loading Overlay during fetch */}
          {isRecalculating && (
             <div className="absolute inset-0 z-10 bg-slate-900/60 backdrop-blur-sm flex flex-col items-center justify-center">
                <span className="w-8 h-8 rounded-full border-4 border-emerald-500 border-t-transparent animate-spin mb-3"></span>
                <span className="text-xs font-bold text-emerald-400 tracking-widest animate-pulse">RECALCULATING 15 STREET NETWORKS...</span>
             </div>
          )}

          <Map
            ref={mapRef}
            mapboxAccessToken={MAPBOX_TOKEN}
            initialViewState={{ latitude: 18.6180, longitude: 73.7850, zoom: 12.3, pitch: 45 }}
            mapStyle="mapbox://styles/mapbox/dark-v11"
            style={{ width: "100%", height: "100%" }}
          >
            <Layer id="3d-buildings" type="fill-extrusion" source="composite" source-layer="building" paint={{ 'fill-extrusion-color': '#1e293b', 'fill-extrusion-height': ['get', 'height'], 'fill-extrusion-opacity': 0.7 }} />

            <Marker latitude={activeZone.lat} longitude={activeZone.lng}>
              <div className="relative flex items-center justify-center">
                <span className="animate-ping absolute h-12 w-12 rounded-full bg-red-600 opacity-40"></span>
                <AlertTriangle className="relative text-red-200 bg-red-600 p-2 rounded-full shadow-[0_0_20px_rgba(220,38,38,1)]" size={36} />
              </div>
            </Marker>

            {!isRecalculating && processedShelters.map((s) => {
              let routeColor = s.isBlocked ? "#ef4444" : s.rank === 1 ? "#10b981" : s.rank === 2 ? "#eab308" : s.rank === 3 ? "#0ea5e9" : "#2563eb";
              let thickness = s.rank !== null ? (6 - s.rank) : 2; 
              let opacity = s.rank !== null ? 1 : 0.2;
              let dash = s.isBlocked ? [2, 2] : [];

              const currentGeo = realRoadRoutes[s.id] || { type: "LineString", coordinates: [[activeZone.lng, activeZone.lat], [s.lng, s.lat]] };

              return (
                <React.Fragment key={`drill-map-${s.id}`}>
                  <Source id={`src-${s.id}`} type="geojson" data={{ type: "Feature", geometry: currentGeo }}>
                    <Layer id={`layer-${s.id}`} type="line" paint={{ "line-color": routeColor, "line-width": thickness, "line-opacity": opacity, "line-dasharray": dash }} />
                  </Source>

                  <Marker latitude={s.lat} longitude={s.lng} onClick={(e) => { e.originalEvent.stopPropagation(); setSelectedPopup(s); mapRef.current?.flyTo({ center: [s.lng, s.lat], zoom: 14.5, duration: 1500 }); }}>
                    <div className={`p-1.5 rounded-full cursor-pointer transition-all ${s.rank === 1 ? 'bg-emerald-500 ring-4 ring-emerald-950 scale-125 animate-bounce' : s.rank === 2 ? 'bg-yellow-500 scale-110' : s.rank === 3 ? 'bg-cyan-500 scale-110' : s.isFull || s.isBlocked ? 'bg-red-600 opacity-60' : 'bg-blue-800 opacity-40'}`}>
                      <MapPin size={s.rank === 1 ? 18 : 12} className="text-white" />
                    </div>
                  </Marker>
                </React.Fragment>
              );
            })}

            {selectedPopup && (
              <Popup latitude={selectedPopup.lat} longitude={selectedPopup.lng} closeOnClick={false} onClose={() => setSelectedPopup(null)} anchor="top">
                <div className="p-1 text-slate-900 text-xs min-w-[160px]">
                  <h4 className="font-bold text-slate-800">{selectedPopup.name}</h4>
                  <p className="text-slate-500 mt-0.5">Loads: {selectedPopup.currentFilled} / {selectedPopup.total}</p>
                  <span className={`inline-block mt-1 font-bold uppercase text-[9px] ${selectedPopup.rank === 1 ? 'text-emerald-600' : selectedPopup.rank === 2 ? 'text-yellow-600' : selectedPopup.rank === 3 ? 'text-cyan-600' : 'text-red-600'}`}>
                    {selectedPopup.recommendation}
                  </span>
                </div>
              </Popup>
            )}
          </Map>
        </div>
      </div>

      {/* BOTTOM: LIVE 15-SHELTER DECISION MATRIX */}
      <div className="h-64 flex-shrink-0 flex flex-col bg-[#1e293b] rounded-xl border border-slate-700/60 p-4 shadow-lg overflow-hidden">
        <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest mb-3">Live Fleet & Recommendation Matrix</h3>
        <div className="flex-1 overflow-auto rounded-lg border border-slate-800 bg-[#0f172a]">
          <table className="w-full text-left border-collapse">
            <thead className="bg-[#111827] text-slate-400 text-[10px] uppercase tracking-wider sticky top-0 z-20 border-b border-slate-800">
              <tr>
                <th className="p-2.5 pl-4 font-semibold">Shelter Site</th>
                <th className="p-2.5 font-semibold">Grid Dist</th>
                <th className="p-2.5 font-semibold">Occupancy Meter</th>
                <th className="p-2.5 font-semibold">Route Status</th>
                <th className="p-2.5 font-semibold">AI Decision Engine</th>
                <th className="p-2.5 pr-4 font-semibold text-right">Manual Action</th>
              </tr>
            </thead>
            <tbody className="text-xs text-slate-300 divide-y divide-slate-800/40">
              {processedShelters.map(s => {
                const isDisableAction = s.isFull || s.isBlocked;
                return (
                  <tr key={s.id} className={`transition-colors ${s.rank === 1 ? 'bg-emerald-950/30' : s.rank === 2 ? 'bg-yellow-950/20' : s.rank === 3 ? 'bg-cyan-950/20' : 'hover:bg-slate-800/40'}`}>
                    <td className="p-2.5 pl-4 font-medium text-white flex items-center gap-1.5">
                      {s.name} {s.rank === 1 && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>}
                    </td>
                    <td className="p-2.5 font-mono text-slate-400">{s.dist} km</td>
                    <td className="p-2.5 w-40">
                      <div className="flex items-center gap-2">
                        <span className="w-7 text-right text-[10px] font-mono text-slate-400">{s.occupancy}%</span>
                        <div className="flex-1 h-1.5 bg-slate-900 rounded-full overflow-hidden">
                          <div className={`h-full rounded-full ${s.occupancy >= 100 ? 'bg-red-500' : s.occupancy > 75 ? 'bg-amber-500' : 'bg-emerald-500'}`} style={{ width: `${Math.min(s.occupancy, 100)}%` }}></div>
                        </div>
                      </div>
                    </td>
                    <td className="p-2.5">
                      <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase ${s.isBlocked ? 'bg-red-900/40 text-red-400' : s.isFull ? 'bg-red-950 text-red-500' : 'bg-emerald-950 text-emerald-400'}`}>
                        {s.status}
                      </span>
                    </td>
                    <td className={`p-2.5 font-semibold text-[10px] uppercase ${s.rank === 1 ? 'text-emerald-400' : s.rank === 2 ? 'text-yellow-400' : s.rank === 3 ? 'text-cyan-400' : s.isBlocked || s.isFull ? 'text-red-400 opacity-60' : 'text-slate-500'}`}>
                      {s.recommendation}
                    </td>
                    <td className="p-2.5 pr-4 text-right">
                      <button onClick={() => handleDivertManual(s)} disabled={isDisableAction} className={`text-[10px] font-bold uppercase tracking-wider inline-flex items-center gap-0.5 transition-all ${isDisableAction ? 'text-slate-700 cursor-not-allowed' : 'text-blue-400 hover:text-blue-300 hover:translate-x-0.5'}`}>
                        Divert Here <ChevronRight size={14}/>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};

export default MockDrill;