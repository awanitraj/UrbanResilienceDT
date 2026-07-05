import React, { useState, useEffect, useRef, useMemo } from 'react';
import Map, { Source, Layer, Marker } from 'react-map-gl';
import { ShieldPlus, Flame } from 'lucide-react';
import 'mapbox-gl/dist/mapbox-gl.css';

const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_TOKEN;
const CENTER = { lat: 18.6100, lng: 73.7900 }; // Perfect framing for Pimpri-Chinchwad

// --- 1. THE STORY ELEMENTS ---
// SAFE ZONES (Evacuation Shelters - Green)
const SHELTERS = [
  { id: 'S1', name: 'Wakad High-Ground', lat: 18.5950, lng: 73.7650 },
  { id: 'S2', name: 'Bhosari Safe Node', lat: 18.6250, lng: 73.8300 },
  { id: 'S3', name: 'Chinchwad Relief Camp', lat: 18.6350, lng: 73.7900 }
];

// DANGER ZONES (Flooded Areas - Red)
const DANGER_ZONES = [
  { id: 'D1', lat: 18.6050, lng: 73.7950 }, // Central flooding
  { id: 'D2', lat: 18.6150, lng: 73.7750 }  // Wakad edge flooding
];

const PopulationMap = ({ isSimulating = true, agentCount = 5000, panicIndex = 50 }) => {
  const mapRef = useRef(null);
  const requestRef = useRef();
  
  // Scale down dots for browser performance, but keep them visually impactful
  const visualAgentCount = useMemo(() => Math.min(1000, Math.floor(agentCount / 5)), [agentCount]);
  
  // Mutable ref for ultra-fast 60FPS animation
  const agentsRef = useRef([]);
  const [geoJsonData, setGeoJsonData] = useState({ type: 'FeatureCollection', features: [] });

  // Danger zones GeoJSON (Static background layer)
  const dangerZonesGeoJson = useMemo(() => {
    return {
      type: 'FeatureCollection',
      features: DANGER_ZONES.map(dz => ({
        type: 'Feature',
        geometry: { type: 'Point', coordinates: [dz.lng, dz.lat] }
      }))
    };
  }, []);

  // --- 2. INITIALIZE AGENTS (Spawning inside Danger Zones) ---
  useEffect(() => {
    const initialAgents = [];
    for (let i = 0; i < visualAgentCount; i++) {
      // Pick a random Danger Zone to spawn the agent in
      const originZone = DANGER_ZONES[Math.floor(Math.random() * DANGER_ZONES.length)];
      
      // Spawn within a specific radius of the danger zone
      const radius = Math.random() * 0.02; // Roughly 2km spread
      const theta = Math.random() * 2 * Math.PI;
      const lat = originZone.lat + radius * Math.cos(theta);
      const lng = originZone.lng + radius * Math.sin(theta);
      
      // Assign the closest or random shelter
      const targetShelter = SHELTERS[Math.floor(Math.random() * SHELTERS.length)];
      
      initialAgents.push({
        id: i,
        lat,
        lng,
        targetLat: targetShelter.lat,
        targetLng: targetShelter.lng,
        status: 'evacuating', 
        speed: 0.00008 + (Math.random() * 0.00015) // Faster base speed for visibility
      });
    }
    agentsRef.current = initialAgents;
  }, [visualAgentCount]);

  // --- 3. REAL-TIME ANIMATION LOOP ---
  useEffect(() => {
    const animate = () => {
      if (!isSimulating) {
        requestRef.current = requestAnimationFrame(animate);
        return;
      }

      const chaosMultiplier = (panicIndex / 50); 

      const updatedFeatures = agentsRef.current.map(agent => {
        if (agent.status === 'safe') {
          return {
            type: 'Feature',
            properties: { color: '#10b981', size: 3 }, // Green and slightly smaller when safe
            geometry: { type: 'Point', coordinates: [agent.lng, agent.lat] }
          };
        }

        // Calculate direction towards safe zone
        const dx = agent.targetLng - agent.lng;
        const dy = agent.targetLat - agent.lat;
        const distance = Math.sqrt(dx * dx + dy * dy);

        // Arrived at shelter
        if (distance < 0.002) {
          agent.status = 'safe';
        } else {
          // Move agent + random panic vibration
          const randomNoiseX = (Math.random() - 0.5) * 0.0003 * chaosMultiplier;
          const randomNoiseY = (Math.random() - 0.5) * 0.0003 * chaosMultiplier;

          agent.lng += (dx / distance) * agent.speed + randomNoiseX;
          agent.lat += (dy / distance) * agent.speed + randomNoiseY;
        }

        return {
          type: 'Feature',
          properties: { 
            // Bright Yellow/Orange for evacuating agents
            color: panicIndex > 60 ? '#ef4444' : '#eab308',
            size: 5 // Bigger dots for visibility
          },
          geometry: { type: 'Point', coordinates: [agent.lng, agent.lat] }
        };
      });

      setGeoJsonData({ type: 'FeatureCollection', features: updatedFeatures });
      requestRef.current = requestAnimationFrame(animate);
    };

    requestRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(requestRef.current);
  }, [isSimulating, panicIndex]);

  return (
    <div className="w-full h-full bg-[#1e293b] relative rounded-xl overflow-hidden shadow-[inset_0_0_50px_rgba(0,0,0,0.8)]">
      <Map
        ref={mapRef}
        mapboxAccessToken={MAPBOX_TOKEN}
        initialViewState={{ 
          latitude: CENTER.lat, 
          longitude: CENTER.lng, 
          zoom: 13.2, // Tighter zoom to see the action clearly
          pitch: 35 
        }}
        mapStyle="mapbox://styles/mapbox/dark-v11"
      >
        {/* DANGER ZONES (Red Glowing Circles in Background) */}
        <Source id="danger-zones-source" type="geojson" data={dangerZonesGeoJson}>
          <Layer
            id="danger-zones-layer"
            type="circle"
            paint={{
              'circle-radius': 90, // Huge circles
              'circle-color': '#ef4444',
              'circle-opacity': 0.15, // Subtle red glow
              'circle-blur': 0.8
            }}
          />
        </Source>
        
        {/* Danger Zone Icons */}
        {DANGER_ZONES.map((dz, idx) => (
          <Marker key={`dz-${idx}`} latitude={dz.lat} longitude={dz.lng}>
            <div className="text-red-500/50 flex flex-col items-center">
              <Flame size={32} className="animate-pulse" />
              <span className="text-[9px] font-bold uppercase tracking-widest mt-1">Flood Epicenter</span>
            </div>
          </Marker>
        ))}

        {/* SHELTER ZONES (Static Markers) */}
        {SHELTERS.map((shelter) => (
          <Marker key={shelter.id} latitude={shelter.lat} longitude={shelter.lng}>
            <div className="flex flex-col items-center z-10 drop-shadow-xl">
              <div className="bg-emerald-500/20 p-2.5 rounded-full border-2 border-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.5)] flex items-center justify-center">
                <ShieldPlus size={18} className="text-emerald-400" />
              </div>
              <span className="text-[10px] font-bold text-white bg-black/80 px-2 py-0.5 mt-1 rounded border border-slate-700 uppercase tracking-wider">
                {shelter.name}
              </span>
            </div>
          </Marker>
        ))}

        {/* LIVE MOVING AGENTS LAYER */}
        <Source id="agents-source" type="geojson" data={geoJsonData}>
          <Layer
            id="agents-layer"
            type="circle"
            paint={{
              // Use the size property we defined in the loop
              'circle-radius': ['get', 'size'], 
              'circle-color': ['get', 'color'],
              // Give them a glowing aura effect
              'circle-stroke-width': 2,
              'circle-stroke-color': 'rgba(0,0,0,0.5)',
              'circle-opacity': 0.9
            }}
          />
        </Source>
      </Map>
    </div>
  );
};

export default PopulationMap;