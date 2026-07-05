import React, { useState, useEffect } from 'react';
import axios from 'axios';

const LiveWeatherWidget = () => {
  const [weather, setWeather] = useState({
    temp: "--",
    windSpeed: "--",
    condition: "Fetching Radar...",
    isDay: 1
  });

  useEffect(() => {
    // 100% Free Open-Meteo API (No Key Required) for Pimpri-Chinchwad Coordinates
    const fetchWeather = async () => {
      try {
        const url = "https://api.open-meteo.com/v1/forecast?latitude=18.6298&longitude=73.7997&current_weather=true";
        const res = await axios.get(url);
        const data = res.data.current_weather;
        
        setWeather({
          temp: data.temperature,
          windSpeed: data.windspeed,
          condition: data.windspeed > 20 ? "High Winds" : "Clear / Normal",
          isDay: data.is_day
        });
      } catch (error) {
        console.error("Weather API failed", error);
      }
    };

    fetchWeather();
    const interval = setInterval(fetchWeather, 300000); // Refresh every 5 mins
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col h-full justify-center">
      <div className="flex justify-between items-center mb-2">
        <h2 className="text-sm font-bold text-slate-300 tracking-wide">Live Atmospheric Radar</h2>
        <span className="text-xs text-blue-400 font-bold bg-blue-500/10 px-2 py-1 rounded">Pimpri-Chinchwad</span>
      </div>
      
      <div className="flex items-center justify-between mt-2">
        <div>
          <p className="text-4xl font-black text-white">
            {weather.temp}<span className="text-xl text-slate-400">°C</span>
          </p>
          <p className={`text-xs font-bold mt-1 ${weather.windSpeed > 20 ? 'text-red-400' : 'text-green-400'}`}>
            {weather.condition}
          </p>
        </div>
        
        <div className="text-right">
          <p className="text-2xl font-bold text-cyan-400">{weather.windSpeed} <span className="text-sm text-slate-400">km/h</span></p>
          <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mt-1">Wind Speed</p>
        </div>
      </div>
    </div>
  );
};

export default LiveWeatherWidget;