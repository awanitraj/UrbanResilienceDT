import React from 'react';

const AlertPanel = () => {
  const alerts = [
    { id: 1, type: 'danger', icon: '⚠️', title: 'Flood Warning - Zone A', desc: 'River level critically high. Evacuation recommended.' },
    { id: 2, type: 'warning', icon: '🚧', title: 'Route #3 Blocked', desc: 'Waterlogging reported on Main St.' },
    { id: 3, type: 'info', icon: 'ℹ️', title: 'Shelter S2 Near Capacity', desc: 'Only 300 beds remaining. Divert to S4.' }
  ];

  const getStyles = (type) => {
    switch(type) {
      case 'danger': return 'bg-red-900/30 border-red-500/50 text-red-400';
      case 'warning': return 'bg-orange-900/30 border-orange-500/50 text-orange-400';
      default: return 'bg-blue-900/30 border-blue-500/50 text-blue-400';
    }
  };

  return (
    <div className="space-y-3">
      {alerts.map(alert => (
        <div key={alert.id} className={`border p-3 rounded ${getStyles(alert.type)}`}>
          <span className="font-bold">{alert.icon} {alert.title}</span>
          <p className="text-sm text-slate-300 mt-1">{alert.desc}</p>
        </div>
      ))}
    </div>
  );
};

export default AlertPanel;