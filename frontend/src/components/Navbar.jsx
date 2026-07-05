import React from 'react';

const Navbar = () => {
  return (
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
      <div className="flex items-center space-x-4">
        <span className="text-slate-300 text-sm">Admin User</span>
        <div className="h-8 w-8 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold">
          A
        </div>
      </div>
    </header>
  );
};

export default Navbar;