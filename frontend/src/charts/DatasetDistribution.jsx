import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const DatasetDistribution = () => {
  // Mock data mimicking the bell curve distribution in Fig 7.1
  const data = [
    { score: '0.0', count: 5, color: '#22c55e' },   // Green (Low)
    { score: '0.1', count: 25, color: '#22c55e' },
    { score: '0.2', count: 60, color: '#22c55e' },
    { score: '0.3', count: 105, color: '#eab308' }, // Yellow (Moderate)
    { score: '0.4', count: 170, color: '#eab308' },
    { score: '0.5', count: 215, color: '#f97316' }, // Orange (High)
    { score: '0.6', count: 165, color: '#f97316' },
    { score: '0.7', count: 110, color: '#f97316' },
    { score: '0.8', count: 70, color: '#ef4444' },  // Red (Very High)
    { score: '0.9', count: 30, color: '#ef4444' },
    { score: '1.0', count: 10, color: '#ef4444' },
  ];

  return (
    <div className="w-full h-72">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 20, right: 30, left: 0, bottom: 20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#475569" vertical={false} />
          <XAxis dataKey="score" stroke="#94a3b8" label={{ value: 'Risk Score', position: 'bottom', fill: '#94a3b8' }} />
          <YAxis stroke="#94a3b8" label={{ value: 'Frequency', angle: -90, position: 'insideLeft', fill: '#94a3b8' }} />
          <Tooltip cursor={{fill: '#334155'}} contentStyle={{ backgroundColor: '#1e293b', border: 'none', color: '#fff' }} />
          <Bar dataKey="count">
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default DatasetDistribution;