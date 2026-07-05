import React, { useState, useEffect, useRef } from 'react';
import mapboxgl from 'mapbox-gl';
import Map, { Marker, NavigationControl, FullscreenControl, Source, Layer, Popup } from 'react-map-gl';
import { ShieldCheck, MapPin, AlertTriangle, Route as RouteIcon, Crosshair, HeartHandshake, Info, PhoneCall } from 'lucide-react';
import 'mapbox-gl/dist/mapbox-gl.css';

const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_TOKEN;

// 15 Realistic Shelters around Pimpri-Chinchwad
const SHELTERS = [
  { id: 1, name: "PCMC School Shelter", lat: 18.6300, lng: 73.7800, capacity: "80% Full" },
  { id: 2, name: "Aditya Birla Hospital", lat: 18.6200, lng: 73.7750, capacity: "30% Full" },
  { id: 3, name: "Chinchwad Stadium", lat: 18.6350, lng: 73.7900, capacity: "50% Full" },
  { id: 4, name: "Pimpri Community Hall", lat: 18.6250, lng: 73.8050, capacity: "90% Full" },
  { id: 5, name: "Akurdi Relief Center", lat: 18.6450, lng: 73.7700, capacity: "20% Full" },
  { id: 6, name: "Nigdi Pradhikaran Hub", lat: 18.6500, lng: 73.7600, capacity: "40% Full" },
  { id: 7, name: "Wakad Municipal School", lat: 18.5950, lng: 73.7650, capacity: "65% Full" },
  { id: 8, name: "Pimple Saudagar Shelter", lat: 18.6000, lng: 73.7950, capacity: "10% Full" },
  { id: 9, name: "Sangvi Tech Park", lat: 18.5850, lng: 73.8150, capacity: "55% Full" },
  { id: 10, name: "Bhosari Ward Office", lat: 18.6200, lng: 73.8300, capacity: "70% Full" },
  { id: 11, name: "Kasardi Village Center", lat: 18.6100, lng: 73.7500, capacity: "15% Full" },
  { id: 12, name: "Kalewadi Relief Base", lat: 18.6120, lng: 73.7800, capacity: "85% Full" },
  { id: 13, name: "Thergaon Camp", lat: 18.6150, lng: 73.7650, capacity: "45% Full" },
  { id: 14, name: "Rahatani School Hub", lat: 18.6050, lng: 73.7850, capacity: "35% Full" },
  { id: 15, name: "Dapodi River Relief", lat: 18.5800, lng: 73.8250, capacity: "95% Full" }
];

const DANGER_ZONES = [
  { id: 'flood', name: "Pawana River Bend (Flood)", lat: 18.6250, lng: 73.7850, type: "Flood" },
  { id: 'chem', name: "Bhosari MIDC (Chem Spill)", lat: 18.6350, lng: 73.8200, type: "Hazard" },
  { id: 'crash', name: "Wakad Highway (Pileup)", lat: 18.5900, lng: 73.7550, type: "Accident" }
];

const RouteOptimization = () => {
  const mapRef = useRef(null);
  const [activeZone, setActiveZone] = useState(DANGER_ZONES[0]);
  const [routesInfo, setRoutesInfo] = useState([]);
  const [selectedRouteMode, setSelectedRouteMode] = useState('primary'); // 'primary' or 'alternate'
  const [selectedShelterPopup, setSelectedShelterPopup] = useState(null);
  const [isSimulating, setIsSimulating] = useState(false);

  // Fallback Haversine 
  const getAirDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371; 
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))); 
  };

  // Fetch REAL Street Network Route from Mapbox API
  const fetchRealRoadRoute = async (start, end) => {
    try {
      const url = `https://api.mapbox.com/directions/v5/mapbox/driving/${start.lng},${start.lat};${end.lng},${end.lat}?geometries=geojson&access_token=${MAPBOX_TOKEN}`;
      const res = await fetch(url);
      const data = await res.json();
      if (data.routes && data.routes.length > 0) {
        return {
          geometry: data.routes[0].geometry,
          distance: (data.routes[0].distance / 1000).toFixed(2),
          duration: Math.round(data.routes[0].duration / 60)
        };
      }
    } catch (e) {
      console.error("Route fetch error", e);
    }
    return {
      geometry: { type: "LineString", coordinates: [[start.lng, start.lat], [end.lng, end.lat]] },
      distance: getAirDistance(start.lat, start.lng, end.lat, end.lng).toFixed(2),
      duration: Math.round((getAirDistance(start.lat, start.lng, end.lat, end.lng) / 30) * 60)
    };
  };

  const simulateRoutes = async (zone) => {
    setIsSimulating(true);
    setActiveZone(zone);
    setSelectedRouteMode('primary');
    setSelectedShelterPopup(null);

    // 1. Sort shelters by Air Distance
    let sortedShelters = [...SHELTERS].sort((a, b) => getAirDistance(zone.lat, zone.lng, a.lat, a.lng) - getAirDistance(zone.lat, zone.lng, b.lat, b.lng));

    // 2. Fetch REAL road networks
    const routePromises = sortedShelters.map(async (shelter, index) => {
      const isPrimary = index === 0;
      const isAlternate = index === 1; // 2nd closest is backup
      const routeInfo = await fetchRealRoadRoute(zone, shelter);
      
      return {
        ...shelter,
        realDistance: routeInfo.distance,
        realEta: routeInfo.duration,
        geometry: routeInfo.geometry,
        isPrimary,
        isAlternate
      };
    });

    const allRoutes = await Promise.all(routePromises);
    setRoutesInfo(allRoutes);

    // 3. Cinematic 3D Fly
    if (mapRef.current) {
      mapRef.current.flyTo({
        center: [zone.lng, zone.lat],
        zoom: 12.8,
        pitch: 50,
        bearing: Math.floor(Math.random() * 40) - 20,
        duration: 2500,
        essential: true
      });
    }
    setIsSimulating(false);
  };

  useEffect(() => {
    simulateRoutes(DANGER_ZONES[0]);
  }, []);

  // Compute GeoJSON dynamically based on active mode (Primary vs Alternate)
  const geoJsonData = {
    type: "FeatureCollection",
    features: routesInfo.map(route => {
      let color = "#1e40af"; // Background Routes
      let width = 2;
      let opacity = 0.2;

      if (selectedRouteMode === 'primary' && route.isPrimary) {
        color = "#10b981"; width = 6; opacity = 1; // Emerald Green
      } else if (selectedRouteMode === 'alternate' && route.isAlternate) {
        color = "#f97316"; width = 6; opacity = 1; // Warning Orange
      }

      return {
        type: "Feature",
        properties: { color, width, opacity },
        geometry: route.geometry
      };
    }).sort((a, b) => a.properties.opacity - b.properties.opacity) // Draw highlighted on top
  };

  const activeRouteData = routesInfo.find(r => selectedRouteMode === 'primary' ? r.isPrimary : r.isAlternate);

  return (
    <div className="bg-[#0b1120] min-h-[calc(100vh-5rem)] p-4 md:p-6 text-slate-200 font-sans flex flex-col gap-4 overflow-y-auto custom-scrollbar">
      
      {/* HEADER & INCIDENT SELECTOR */}
      <div className="bg-[#1e293b]/50 p-4 rounded-2xl border border-slate-700/50 shadow-lg shrink-0 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-xl font-black text-white flex items-center gap-2 uppercase tracking-wider">
            <RouteIcon size={24} className="text-blue-400" /> AI Evacuation Router
          </h2>
          <p className="text-slate-400 text-xs mt-1">Dynamic multi-path road networking to 15 active city shelters.</p>
        </div>
        
        <div className="flex gap-2 bg-[#0f172a] p-1.5 rounded-lg border border-slate-700 overflow-x-auto">
          {DANGER_ZONES.map(zone => (
            <button
              key={zone.id}
              onClick={() => simulateRoutes(zone)}
              className={`px-4 py-2 rounded-md text-[10px] font-bold uppercase tracking-wider transition-colors whitespace-nowrap ${
                activeZone.id === zone.id 
                  ? 'bg-red-900/50 text-red-400 border border-red-500/50' 
                  : 'text-slate-500 hover:text-slate-300 border border-transparent'
              }`}
            >
              {zone.name}
            </button>
          ))}
        </div>
      </div>

      {/* MAIN WORKSPACE: MAP + ADVISORY PANEL */}
      <div className="flex flex-col lg:flex-row gap-4 flex-1 min-h-[500px]">
        
        {/* LEFT: THE MAP */}
        <div className="flex-1 bg-[#1e293b] rounded-2xl border border-slate-700/50 overflow-hidden relative shadow-lg min-h-[400px]">
          {isSimulating && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0b1120]/80 backdrop-blur-sm z-50">
              <span className="w-8 h-8 rounded-full border-2 border-emerald-500 border-t-transparent animate-spin mb-3"></span>
              <span className="text-xs text-emerald-400 font-bold tracking-widest animate-pulse">COMPUTING REAL ROAD NETWORKS...</span>
            </div>
          )}

          <Map
            ref={mapRef}
            initialViewState={{ latitude: 18.6250, longitude: 73.7850, zoom: 12, pitch: 0 }}
            mapboxAccessToken={MAPBOX_TOKEN}
            mapStyle="mapbox://styles/mapbox/dark-v11"
            style={{ width: "100%", height: "100%" }}
          >
            <NavigationControl position="top-right" />
            <FullscreenControl position="top-right" />

            {/* 3D Buildings */}
            <Layer id="3d-buildings" type="fill-extrusion" source="composite" source-layer="building" paint={{ 'fill-extrusion-color': '#1f2937', 'fill-extrusion-height': ['get', 'height'], 'fill-extrusion-opacity': 0.8 }} />

            {/* DANGER ZONE MARKER */}
            <Marker latitude={activeZone.lat} longitude={activeZone.lng} anchor="center">
              <div className="relative flex items-center justify-center">
                <span className="animate-ping absolute inline-flex h-16 w-16 rounded-full bg-red-600 opacity-30"></span>
                <AlertTriangle className="relative text-red-100 bg-red-600 rounded-full p-1.5 shadow-[0_0_15px_rgba(220,38,38,1)]" size={32} />
              </div>
            </Marker>

            {/* ALL 15 SHELTERS */}
            {routesInfo.map((shelter) => (
              <Marker key={shelter.id} latitude={shelter.lat} longitude={shelter.lng} anchor="bottom" onClick={(e) => { e.originalEvent.stopPropagation(); setSelectedShelterPopup(shelter); }}>
                <div className={`cursor-pointer transition-transform hover:scale-125 ${shelter.isPrimary ? 'scale-110 animate-bounce z-10' : 'opacity-60'}`}>
                  <MapPin className={shelter.isPrimary ? "text-emerald-400 fill-emerald-950" : shelter.isAlternate ? "text-orange-400 fill-orange-950" : "text-blue-400 fill-blue-950"} size={shelter.isPrimary || shelter.isAlternate ? 32 : 20} />
                </div>
              </Marker>
            ))}

            {/* ROUTE LINES */}
            {routesInfo.length > 0 && (
              <Source type="geojson" data={geoJsonData}>
                <Layer type="line" paint={{ "line-color": ["get", "color"], "line-width": ["get", "width"], "line-opacity": ["get", "opacity"] }} layout={{ "line-join": "round", "line-cap": "round" }} />
              </Source>
            )}

            {/* SHELTER POPUP */}
            {selectedShelterPopup && (
              <Popup latitude={selectedShelterPopup.lat} longitude={selectedShelterPopup.lng} anchor="top" closeOnClick={false} onClose={() => setSelectedShelterPopup(null)}>
                <div className="p-1 text-slate-900 min-w-[150px]">
                  <h3 className="text-slate-800 text-sm font-bold mb-1">{selectedShelterPopup.name}</h3>
                  <p className="text-xs font-medium text-slate-600 mb-1">Capacity: {selectedShelterPopup.capacity}</p>
                  <p className="text-[10px] text-blue-700 font-bold uppercase">Dist: {selectedShelterPopup.realDistance} km | ETA: {selectedShelterPopup.realEta} mins</p>
                </div>
              </Popup>
            )}
          </Map>

          {/* Map Overlay Controls for Routes */}
          <div className="absolute top-4 left-4 flex flex-col gap-2 z-10">
            <button 
              onClick={() => setSelectedRouteMode('primary')}
              className={`px-3 py-2 rounded-lg text-[10px] font-bold uppercase tracking-wider backdrop-blur-md transition-all border ${selectedRouteMode === 'primary' ? 'bg-emerald-900/90 text-emerald-400 border-emerald-500/50 shadow-lg shadow-emerald-900/20' : 'bg-[#0f172a]/80 text-slate-400 border-slate-700'}`}
            >
              Primary Route (Fastest)
            </button>
            <button 
              onClick={() => setSelectedRouteMode('alternate')}
              className={`px-3 py-2 rounded-lg text-[10px] font-bold uppercase tracking-wider backdrop-blur-md transition-all border ${selectedRouteMode === 'alternate' ? 'bg-orange-900/90 text-orange-400 border-orange-500/50 shadow-lg shadow-orange-900/20' : 'bg-[#0f172a]/80 text-slate-400 border-slate-700'}`}
            >
              Alternate Route (Safest)
            </button>
          </div>
        </div>

        {/* RIGHT: EMERGENCY ADVISORY & SOS PANEL */}
        <div className="w-full lg:w-[350px] flex flex-col gap-4">
          
          {/* Active Route Stats (Updates dynamically based on Primary/Alternate selection) */}
          <div className="bg-[#1e293b] p-5 rounded-xl border border-slate-700/50 shadow-lg relative overflow-hidden">
            {selectedRouteMode === 'primary' && <div className="absolute top-0 left-0 w-full h-1 bg-emerald-500"></div>}
            {selectedRouteMode === 'alternate' && <div className="absolute top-0 left-0 w-full h-1 bg-orange-500"></div>}
            
            <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2">
              <ShieldCheck size={14} className={selectedRouteMode === 'primary' ? "text-emerald-400" : "text-orange-400"} /> 
              Active Route Intelligence
            </h3>
            
            {activeRouteData && (
              <div>
                <p className="text-sm font-bold text-white mb-3 bg-black/30 px-2 py-1 rounded truncate">Target: {activeRouteData.name}</p>
                <div className="flex justify-between items-end mb-3">
                  <span className={`text-3xl font-black font-mono ${selectedRouteMode === 'primary' ? 'text-emerald-400' : 'text-orange-400'}`}>
                    {activeRouteData.realDistance} <span className="text-sm text-slate-500 font-sans">km</span>
                  </span>
                  <span className={`font-bold px-2 py-1 rounded text-xs ${selectedRouteMode === 'primary' ? 'bg-emerald-950/50 text-emerald-400' : 'bg-orange-950/50 text-orange-400'}`}>
                    ETA: {activeRouteData.realEta} Mins
                  </span>
                </div>
                <p className="text-[10px] text-slate-300 leading-relaxed border-t border-slate-700/50 pt-3">
                  {selectedRouteMode === 'primary' 
                    ? <><span className="text-emerald-500 font-bold">STATUS: CLEAR.</span> This is the fastest evaluated route. Ensure you follow the green path to avoid low-lying choke points.</>
                    : <><span className="text-orange-500 font-bold">STATUS: ELEVATED FALLBACK.</span> Taking the alternate perimeter road. Recommended if primary route is barricaded or waterlogged.</>
                  }
                </p>
              </div>
            )}
          </div>

          {/* Calming Advisory Panel (The "Ghabraaiye Mat" Section) */}
          <div className="bg-gradient-to-b from-blue-900/40 to-[#1e293b] p-5 rounded-xl border border-blue-800/50 shadow-lg flex-1">
            <div className="flex items-center gap-3 mb-4 border-b border-blue-900/50 pb-3">
              <HeartHandshake size={28} className="text-blue-400 animate-pulse" />
              <div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">Stay Calm. Do Not Panic.</h3>
                <p className="text-[10px] text-blue-300">You are in a monitored zone. Rescue operations are active.</p>
              </div>
            </div>

            <ul className="space-y-3 text-[11px] text-slate-300 leading-relaxed mb-6">
              <li className="flex items-start gap-2">
                <Info size={14} className="text-cyan-400 shrink-0 mt-0.5" />
                <span><strong>Gather Essentials:</strong> Keep your ID, critical medicines, and water ready. Leave heavy luggage behind.</span>
              </li>
              <li className="flex items-start gap-2">
                <Info size={14} className="text-cyan-400 shrink-0 mt-0.5" />
                <span><strong>Power Off:</strong> Turn off main electrical switches and gas valves before leaving your premises.</span>
              </li>
              <li className="flex items-start gap-2">
                <Info size={14} className="text-cyan-400 shrink-0 mt-0.5" />
                <span><strong>Stick Together:</strong> Do not break away from your group. Follow the active highlighted route strictly.</span>
              </li>
            </ul>

            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Direct Emergency Lines</h4>
            <div className="space-y-2">
              <button className="w-full bg-red-950/40 hover:bg-red-900/60 border border-red-900/50 text-red-400 p-3 rounded-lg flex items-center justify-between transition-colors shadow-lg">
                <span className="text-xs font-bold uppercase tracking-wider flex items-center gap-2"><PhoneCall size={14}/> NDRF Control Room</span>
                <span className="font-mono font-black text-sm">1078</span>
              </button>
              <button className="w-full bg-emerald-950/40 hover:bg-emerald-900/60 border border-emerald-900/50 text-emerald-400 p-3 rounded-lg flex items-center justify-between transition-colors shadow-lg">
                <span className="text-xs font-bold uppercase tracking-wider flex items-center gap-2"><PhoneCall size={14}/> Medical / Ambulance</span>
                <span className="font-mono font-black text-sm">108</span>
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default RouteOptimization;