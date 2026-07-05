import React, { useEffect, useRef, useState, useCallback } from "react";
import mapboxgl from "mapbox-gl";
import Map, {
  Marker,
  Popup,
  NavigationControl,
  FullscreenControl,
  Source,
  Layer,
} from "react-map-gl";
import "mapbox-gl/dist/mapbox-gl.css";

const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_TOKEN;

const ThreeDMapSimulation = ({ simulationData, floodData }) => {
  const mapRef = useRef(null); 
  const [hazards, setHazards] = useState([]);
  const [selectedHazard, setSelectedHazard] = useState(null);

  // FIXED REFRESH BUG: Mount hote hi layout settle hone ka wait karega aur map resize karega
  useEffect(() => {
    const timer = setTimeout(() => {
      if (mapRef.current) {
        mapRef.current.resize(); // Forcefully stretch map to fill 100% space
      }
    }, 200); // 200ms ka delay Tailwind grid ko stable karne ke liye

    return () => clearTimeout(timer);
  }, []);

  // Smart Camera Trigger: Simulation pe 3D, Reset pe wapas FLAT
  useEffect(() => {
    if (floodData && mapRef.current) {
      mapRef.current.flyTo({
        center: [73.7850, 18.6250], 
        zoom: 14.5,                 
        pitch: 65,  
        bearing: -20,               
        duration: 3000,             
        essential: true
      });
    } else if (!floodData && mapRef.current) {
      mapRef.current.flyTo({
        center: [73.7850, 18.6250],
        zoom: 11.5,
        pitch: 0,   
        bearing: 0,
        duration: 1500,
        essential: true
      });
      setSelectedHazard(null);
    }
  }, [floodData]);


  useEffect(() => {
    const riverFloodHazards = [
      { latitude: 18.6330, longitude: 73.7720, type: "Route Blocked", description: "Walhekarwadi main road submerged under 4ft water." },
      { latitude: 18.6260, longitude: 73.7880, type: "Power Outage", description: "Transformer blast near the river bend." },
      { latitude: 18.6190, longitude: 73.7920, type: "Stranded Citizens", description: "5 families trapped on rooftops, require airlift." },
      { latitude: 18.6110, longitude: 73.7955, type: "Bridge Overflow", description: "Pimple Saudagar bridge is structurally compromised." }
    ];
    setHazards(riverFloodHazards);
  }, []);


  const onMapLoad = useCallback((e) => {
    const map = e.target;
    map.resize();
  
    if (map.setFog) {
      map.setFog(null);
    }
  }, []);

  return (

    <div className="absolute inset-0 w-full h-full rounded-xl overflow-hidden bg-[#1e293b]">
      <Map
        ref={mapRef} 
        mapLib={mapboxgl}

        initialViewState={{
          latitude: 18.6250,
          longitude: 73.7850,
          zoom: 11.5,  
          pitch: 0,   
          bearing: 0,
        }}
        mapboxAccessToken={MAPBOX_TOKEN}
        mapStyle="mapbox://styles/mapbox/dark-v11"
        style={{ width: "100%", height: "100%" }}
        onLoad={onMapLoad}
      >
        <NavigationControl position="top-right" />
        <FullscreenControl position="top-right" />

    
        <Layer 
          id="3d-buildings"
          type="fill-extrusion" 
          source="composite" 
          source-layer="building" 
          paint={{
            'fill-extrusion-color': '#1f2937', 
            'fill-extrusion-height': ['get', 'height'],
            'fill-extrusion-opacity': 0.7
          }} 
        />

        {floodData && hazards.map((hazard, index) => (
          <Marker
            key={index}
            latitude={Number(hazard.latitude)}
            longitude={Number(hazard.longitude)}
            anchor="bottom"
            onClick={(e) => {
              e.originalEvent.stopPropagation();
              setSelectedHazard(hazard);
            }}
          >
            <div className="text-3xl cursor-pointer drop-shadow-[0_0_8px_rgba(255,0,0,0.8)] animate-bounce">
              ⚠️
            </div>
          </Marker>
        ))}


        {selectedHazard && floodData && (
          <Popup
            latitude={Number(selectedHazard.latitude)}
            longitude={Number(selectedHazard.longitude)}
            anchor="top"
            closeOnClick={false}
            onClose={() => setSelectedHazard(null)}
          >
            <div className="p-1 text-slate-900 min-w-[160px]">
              <h3 className="text-red-600 text-sm font-bold mb-1">{selectedHazard.type}</h3>
              <p className="text-xs font-medium leading-tight">{selectedHazard.description}</p>
            </div>
          </Popup>
        )}

     
        {floodData && (
          <Source id="flood-area" type="geojson" data={floodData}>
            <Layer
              id="flood-layer"
              type="fill-extrusion" 
              paint={{
                "fill-extrusion-color": "#0088ff", 
                "fill-extrusion-opacity": 0.75,    
                "fill-extrusion-base": 0,

                "fill-extrusion-height": ["coalesce", ["get", "water_height"], 15],
                "fill-extrusion-height-transition": { duration: 2500, delay: 1000 }, 
                "fill-extrusion-color-transition": { duration: 1000, delay: 0 }
              }}
            />
          </Source>
        )}
      </Map>
    </div>
  );
};

export default ThreeDMapSimulation;