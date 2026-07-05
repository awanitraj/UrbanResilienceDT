import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  Home, 
  LayoutGrid, 
  Activity, 
  MessageSquare, 
  Settings, 
  Flame,
  FileText, // Added proper comma here
  Waves, 
  Users, 
  Route as RouteIcon 
} from 'lucide-react';

const Sidebar = () => {
  const location = useLocation();
  
  const NavIcon = ({ to, icon: Icon, title }) => {
    const isActive = location.pathname === to;
    return (
      // Added 'group' class to parent for hover targeting
      <div className="relative group flex items-center justify-center w-full">
        <Link 
          to={to} 
          className={`p-3 rounded-xl transition-all duration-200 relative z-10 ${
            isActive 
              ? 'bg-blue-500/20 text-cyan-400 border border-blue-500/30 shadow-[0_0_15px_rgba(6,182,212,0.2)]' 
              : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800'
          }`}
        >
          <Icon size={22} strokeWidth={1.5} />
        </Link>
        
        {/* 🔥 CUSTOM POPUP TOOLTIP 🔥 */}
        <div className="absolute left-[70px] bg-slate-800 text-slate-200 text-xs px-3 py-2 rounded-lg opacity-0 pointer-events-none group-hover:opacity-100 transition-all duration-300 transform translate-x-2 group-hover:translate-x-0 whitespace-nowrap border border-slate-700 shadow-xl z-50 font-bold tracking-wide">
          {title}
          {/* Small triangle pointing to the icon */}
          <div className="absolute top-1/2 -left-1.5 -translate-y-1/2 border-y-[6px] border-y-transparent border-r-[6px] border-r-slate-800"></div>
        </div>
      </div>
    );
  };

  return (
    <div className="w-20 bg-[#0f172a] border-r border-slate-800 h-full flex flex-col items-center py-6 flex-shrink-0 z-50 relative">
      
      {/* Top Logo Icon */}
      <div className="mb-10 text-cyan-400 drop-shadow-[0_0_15px_rgba(34,211,238,0.4)]">
        <Flame size={32} strokeWidth={2} />
      </div>
      
      {/* Navigation Icons */}
      <nav className="flex flex-col space-y-6 flex-1 w-full px-3">
        <NavIcon to="/" icon={Home} title="Dashboard" />
        <NavIcon to="/flood-risk" icon={Waves} title="AI Flood Engine" />
        <NavIcon to="/population" icon={Users} title="Population Heatmap" />
        <NavIcon to="/routes" icon={RouteIcon} title="Route Optimization" />
        <NavIcon to="/shelters" icon={LayoutGrid} title="Shelters" />
        <NavIcon to="/mock-drill" icon={Activity} title="Mock Drill" />
        <NavIcon to="/explainability" icon={MessageSquare} title="AI Explainability" />
        
        {/* 🔥 NEW REPORT ROUTE ADDED HERE 🔥 */}
        <NavIcon to="/reports" icon={FileText} title="Audit Reports" />
      </nav>

      {/* Bottom Settings Icon */}
      <div className="mt-auto w-full px-3 pt-6 border-t border-slate-800/50">
        <NavIcon to="/settings" icon={Settings} title="Settings" />
      </div>
      
    </div>
  );
};

export default Sidebar;