import React from 'react';
import Map, { Source, Layer } from 'react-map-gl';
import 'mapbox-gl/dist/mapbox-gl.css';

// 1. Props mein `floodData` add kiya gaya hai
const RouteMap = ({ routePoints, floodData }) => { 
  const TOKEN = import.meta.env.VITE_MAPBOX_TOKEN;

  return (
    <Map
      // Initial zoom thoda kam (12) kiya hai taaki paani ka failna aasani se dikhe
      initialViewState={{ latitude: 18.6298, longitude: 73.7997, zoom: 12, pitch: 50 }}
      mapStyle="mapbox://styles/mapbox/dark-v11"
      mapboxAccessToken={TOKEN}
      dragRotate={true} // 3D rotate allow karne ke liye
      touchPitch={true}
    >
      {/* 2. 3D Buildings Layer (Thoda dark shade diya hai map theme ke liye) */}
      <Layer 
        id="3d-buildings"
        type="fill-extrusion" 
        source="composite" 
        source-layer="building" 
        paint={{
          'fill-extrusion-color': '#2a2a2a', 
          'fill-extrusion-height': ['get', 'height'],
          'fill-extrusion-opacity': 0.8
        }} 
      />

      {/* 3. Evacuation Route Layer (Tera existing cyan color path) */}
      {routePoints && routePoints.length > 0 && (
        <Source type="geojson" data={{ 
            type: 'Feature', 
            geometry: { 
                type: 'LineString', 
                coordinates: routePoints.map(p => [p.lng, p.lat]) 
            } 
        }}>
          <Layer id="route-line" type="line" paint={{ 'line-color': '#00ffff', 'line-width': 5 }} />
        </Source>
      )}

      {/* 4. NAYA: ML Flood Simulation Layer (Neon Blue Water) */}
      {/* Agar backend se floodData aayega, tabhi ye layer draw hogi */}
      {floodData && (
        <Source type="geojson" data={floodData}>
          <Layer 
            id="flood-water-layer" 
            type="fill" 
            paint={{
              'fill-color': '#00aaff',     // Neon Blue paani ka color
              'fill-opacity': 0.55,        // 55% transparent taaki neeche ki sadkein/buildings dikhein
              'fill-outline-color': '#00ffff' // Cyan border line
            }} 
          />
        </Source>
      )}
    </Map>
  );
};

export default RouteMap;