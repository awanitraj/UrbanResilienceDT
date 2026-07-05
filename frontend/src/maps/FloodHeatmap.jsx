import React, { useState, useEffect, useRef } from 'react';
import mapboxgl from 'mapbox-gl';
import Map, { Source, Layer, Marker, NavigationControl, FullscreenControl } from 'react-map-gl';
import { Search, AlertTriangle, Droplets, ShieldAlert, Activity } from 'lucide-react'; 
import 'mapbox-gl/dist/mapbox-gl.css';

const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_TOKEN;
const CENTER = { lat: 18.6250, lng: 73.7850 }; 

// Base risk values added to calculate dynamic live risk later
const RISK_ZONES = [
  { id: 'A', lat: 18.6350, lng: 73.7950, baseRisk: 92, name: "Zone A" },
  { id: 'B', lat: 18.6150, lng: 73.7650, baseRisk: 85, name: "Zone B" },
  { id: 'C', lat: 18.6200, lng: 73.7850, baseRisk: 88, name: "Zone C" },
  { id: 'D', lat: 18.6100, lng: 73.8150, baseRisk: 76, name: "Zone D" },
  { id: 'E', lat: 18.5950, lng: 73.7900, baseRisk: 81, name: "Zone E" }
];

// PROPS ADDED: Now the map reacts to the sliders in FloodRisk.jsx!
const FloodHeatmap = ({ liveRainfall = 50, liveRiverLevel = 1.5, currentRiskScore = 0.3 }) => {
  const mapRef = useRef(null);
  const [heatmapData, setHeatmapData] = useState(null);
  const [dynamicZones, setDynamicZones] = useState(RISK_ZONES);
  
  const [searchQuery, setSearchQuery] = useState('');

  // --- THE NEW NATURAL CLOUD DATA GENERATOR ---
  useEffect(() => {
    const generateHeatmapData = () => {
      const features = [];
      // This multiplier scales the flood spread based on your sliders
      const severity = currentRiskScore > 0 ? Math.max(0.3, currentRiskScore * 1.5) : 0.4;

      // Define epicenter points (simulating river beds and low-lying zones)
      const epicenters = [
        { lat: 18.6350, lng: 73.7950 }, // Sangvi 
        { lat: 18.6150, lng: 73.7650 }, // Wakad
        { lat: 18.6250, lng: 73.7850 }  // Central Pimpri
      ];

      epicenters.forEach(center => {
        // RADIAL SPREAD: No more square blocks! Points spawn in a natural cloud cluster.
        for (let i = 0; i < 400; i++) {
          // 'r' generates distance from center. Math.pow pushes more points to the center.
          const r = Math.pow(Math.random(), 1.5) * 0.08 * severity;
          const theta = Math.random() * 2 * Math.PI; // Full circle 360 degrees
          
          const lat = center.lat + r * Math.cos(theta);
          const lng = center.lng + r * Math.sin(theta);
          
          const distance = Math.sqrt(Math.pow(lat - center.lat, 2) + Math.pow(lng - center.lng, 2));
          
          // Risk drops as we go further from the center
          let pointRisk = Math.max(0, 1 - (distance * 15)) * severity;
          pointRisk = Math.min(1, pointRisk); 
          
          if (pointRisk > 0.05) {
            features.push({ 
              type: 'Feature', 
              properties: { risk: pointRisk }, 
              geometry: { type: 'Point', coordinates: [lng, lat] } 
            });
          }
        }
      });
      return { type: 'FeatureCollection', features };
    };

    setHeatmapData(generateHeatmapData());

    // Also dynamically update the Zone Markers based on the slider input!
    setDynamicZones(RISK_ZONES.map(z => ({
      ...z,
      currentRisk: Math.min(100, Math.round(z.baseRisk * (0.3 + (currentRiskScore * 1.2))))
    })));

    // Resize map cleanly when data updates
    const timer = setTimeout(() => mapRef.current?.resize(), 300);
    return () => clearTimeout(timer);
    
  }, [currentRiskScore, liveRainfall, liveRiverLevel]); // Dependency array forces map to redraw on slider move

  // Functional Search Logic
  const handleSearch = (e) => {
    if (e.key === 'Enter' || e.type === 'click') {
      const q = searchQuery.toLowerCase().trim();
      
      const locations = {
        'zone a': { lat: 18.6350, lng: 73.7950 },
        'zone b': { lat: 18.6150, lng: 73.7650 },
        'zone c': { lat: 18.6200, lng: 73.7850 },
        'zone d': { lat: 18.6100, lng: 73.8150 },
        'pimpri': { lat: 18.6250, lng: 73.8050 },
        'chinchwad': { lat: 18.6350, lng: 73.7900 },
        'wakad': { lat: 18.5950, lng: 73.7650 },
        'bhosari': { lat: 18.6200, lng: 73.8300 },
        'dighi': { lat: 18.6220, lng: 73.8750 } 
      };

      const foundKey = Object.keys(locations).find(key => q.includes(key));
      
      if (foundKey && mapRef.current) {
        mapRef.current.flyTo({
          center: [locations[foundKey].lng, locations[foundKey].lat],
          zoom: 14.5,
          duration: 2500,
          essential: true
        });
      } else {
        alert("Location not found in simulated grid. Try: Pimpri, Wakad, Bhosari, or Zone A-D.");
      }
    }
  };

  return (
    <div className="w-full h-full bg-[#1e293b] flex flex-col relative overflow-hidden rounded-xl">
      
      {/* HEADER & FUNCTIONAL SEARCH */}
      <div className="absolute top-0 left-0 w-full z-10 p-4 pointer-events-none flex justify-between items-start">
        <h2 className="text-white font-bold tracking-wider text-[10px] uppercase bg-black/50 backdrop-blur-md px-3 py-1.5 rounded-lg border border-slate-700 pointer-events-auto">
          LIVE FLOOD RISK HEATMAP
        </h2>
        
        <div className="bg-[#0f172a]/90 backdrop-blur-md border border-slate-600 rounded-lg flex items-center px-3 py-1.5 pointer-events-auto shadow-lg transition-all focus-within:border-blue-500">
          <input 
            type="text" 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={handleSearch}
            placeholder="Search location (e.g., Wakad)..." 
            className="bg-transparent border-none outline-none text-slate-300 text-[10px] w-48 placeholder-slate-500"
          />
          <Search size={14} className="text-slate-400 ml-2 cursor-pointer hover:text-white" onClick={handleSearch} />
        </div>
      </div>

      <div className="flex-1 w-full relative">
        <Map
          ref={mapRef}
          mapboxAccessToken={MAPBOX_TOKEN}
          initialViewState={{ latitude: CENTER.lat, longitude: CENTER.lng, zoom: 12.5, pitch: 45 }}
          mapStyle="mapbox://styles/mapbox/dark-v11"
        >
          <NavigationControl position="top-right" />

          <Layer id="3d-buildings" type="fill-extrusion" source="composite" source-layer="building" paint={{ 'fill-extrusion-color': '#0f172a', 'fill-extrusion-height': ['get', 'height'], 'fill-extrusion-opacity': 0.8 }} />

          {heatmapData && (
            <Source id="flood-heat-source" type="geojson" data={heatmapData}>
              <Layer 
                id="flood-heat-layer" 
                type="heatmap" 
                paint={{
                  'heatmap-weight': ['interpolate', ['linear'], ['get', 'risk'], 0, 0, 1, 1],
                  // INCREASED INTENSITY AND RADIUS FOR CLOUD-LIKE EFFECT
                  'heatmap-intensity': ['interpolate', ['linear'], ['zoom'], 11, 1, 15, 3],
                  'heatmap-color': [
                    'interpolate', ['linear'], ['heatmap-density'],
                    0, 'rgba(0, 0, 0, 0)',
                    0.2, '#10b981', 
                    0.5, '#eab308', 
                    0.8, '#f97316', 
                    1.0, '#ef4444'  
                  ],
                  // Dots ab connect hokar ek organic cloud lagengi
                  'heatmap-radius': ['interpolate', ['linear'], ['zoom'], 11, 35, 16, 85],
                  'heatmap-opacity': 0.75
                }} 
              />
            </Source>
          )}

          {/* DYNAMIC ZONES (Reacting to sliders) */}
          {dynamicZones.map(zone => (
            <Marker key={zone.id} latitude={zone.lat} longitude={zone.lng}>
              <div className="flex flex-col items-center animate-bounce-slow cursor-pointer drop-shadow-[0_5px_5px_rgba(0,0,0,0.8)]">
                <div className={`text-[10px] font-bold text-white px-2 py-0.5 rounded border ${zone.currentRisk > 90 ? 'bg-red-600 border-red-400' : zone.currentRisk > 75 ? 'bg-orange-600 border-orange-400' : 'bg-emerald-600 border-emerald-400'}`}>
                  {zone.name}
                  <div className="text-[9px] font-normal opacity-90">Risk: {zone.currentRisk}%</div>
                </div>
                <div className={`w-1 h-4 ${zone.currentRisk > 90 ? 'bg-red-600' : zone.currentRisk > 75 ? 'bg-orange-600' : 'bg-emerald-600'}`}></div>
                <div className="bg-white p-1 rounded-full shadow-lg">
                  {zone.currentRisk > 90 ? <ShieldAlert size={12} className="text-red-600" /> : <AlertTriangle size={12} className={zone.currentRisk > 75 ? 'text-orange-600' : 'text-emerald-600'} />}
                </div>
              </div>
            </Marker>
          ))}
        </Map>

        {/* BOTTOM LEFT LEGEND */}
        <div className="absolute bottom-4 left-4 z-10 bg-[#0f172a]/90 backdrop-blur-md border border-slate-600 rounded-lg p-3 shadow-2xl pointer-events-none w-56">
          <h4 className="text-[10px] font-bold text-slate-300 uppercase tracking-widest mb-2 border-b border-slate-700 pb-1">
            Flood Risk Score
          </h4>
          <div className="w-full h-1.5 rounded-full mb-1 flex overflow-hidden">
            <div className="h-full bg-emerald-500 w-1/4"></div>
            <div className="h-full bg-yellow-400 w-1/4"></div>
            <div className="h-full bg-orange-500 w-1/4"></div>
            <div className="h-full bg-red-600 w-1/4"></div>
          </div>
          <div className="flex justify-between text-[8px] text-slate-400 font-mono mb-1">
            <span>0.00</span><span>0.25</span><span>0.50</span><span>0.75</span><span>1.00</span>
          </div>
          <div className="flex justify-between text-[8px] font-bold uppercase tracking-wider">
            <span className="text-emerald-500">Low</span>
            <span className="text-yellow-400">Mod</span>
            <span className="text-orange-500">High</span>
            <span className="text-red-500">Extreme</span>
          </div>
        </div>

        {/* BOTTOM RIGHT INFO */}
        <div className="absolute bottom-4 right-10 z-10 flex flex-col gap-1.5 pointer-events-none">
           <div className="bg-[#0f172a]/80 backdrop-blur px-2.5 py-1 rounded border border-slate-700 flex items-center gap-2">
              <Droplets size={10} className="text-blue-400" />
              <span className="text-[9px] uppercase tracking-wider text-slate-300 font-bold">IoT Rain Gauge: {liveRainfall}mm</span>
           </div>
           <div className="bg-[#0f172a]/80 backdrop-blur px-2.5 py-1 rounded border border-slate-700 flex items-center gap-2">
              <Activity size={10} className="text-cyan-400" />
              <span className="text-[9px] uppercase tracking-wider text-slate-300 font-bold">River Gauge: {liveRiverLevel}m</span>
           </div>
        </div>

      </div>
    </div>
  );
};

export default FloodHeatmap;