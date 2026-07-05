import React from 'react';

const StatCard = ({ title, value, subtext, isAlert }) => (
  <div className={`p-4 rounded-lg border ${isAlert ? 'bg-red-900/20 border-red-500' : 'bg-slate-700 border-slate-600'}`}>
    <h3 className="text-sm text-slate-400 font-medium">{title}</h3>
    <p className={`text-2xl font-bold mt-1 ${isAlert ? 'text-red-400' : 'text-white'}`}>{value}</p>
    {subtext && <p className="text-xs text-slate-400 mt-1">{subtext}</p>}
  </div>
);

export default StatCard;