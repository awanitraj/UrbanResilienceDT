import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Shelter from './pages/Shelter';
import Explainability from './pages/Explainability';
import Population from './pages/Population';
import RouteOptimization from './pages/RouteOptimization';
import FloodRisk from './pages/FloodRisk';
import MockDrill from './pages/MockDrill';
import EmergencyChatbot from './components/EmergencyChatbot';
import Reports from './pages/Reports';

import Settings from './pages/Settings';

const Navbar = () => (
  <header className="h-16 bg-slate-900 border-b border-slate-700 flex items-center justify-between px-6">
    <div className="flex items-center space-x-4">
      <span className="text-green-400 text-sm font-semibold flex items-center">
        <span className="h-2 w-2 bg-green-400 rounded-full animate-pulse mr-2"></span>
        System Operational
      </span>
      <span className="text-slate-400 text-sm border-l border-slate-700 pl-4">
        Network: LoRa Mesh Backup
      </span>
    </div>
  </header>
);

function App() {

  return (

   
    <Router>
      <div className="flex h-screen bg-slate-900 text-slate-200 font-sans">
        <Sidebar />
        <div className="flex-1 flex flex-col overflow-hidden">
          <Navbar />
          <main className="flex-1 overflow-x-hidden overflow-y-auto p-6 bg-slate-800">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/flood-risk" element={<FloodRisk />} />
              <Route path="/population" element={<Population />} />
              <Route path="/shelters" element={<Shelter />} />
              <Route path="/routes" element={<RouteOptimization />} />
              <Route path="/explainability" element={<Explainability />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/mock-drill" element={<MockDrill />} />
              <Route path="/settings" element={<Settings />} />
            </Routes>
          </main>
        </div>
      </div>
      <EmergencyChatbot />
    </Router>
  );
}

export default App;