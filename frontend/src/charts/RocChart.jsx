import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';

const RocChart = () => {
  // Mock ROC Curve data (True Positive Rate vs False Positive Rate)
  const data = [
    { fpr: 0.0, tpr: 0.0 },
    { fpr: 0.1, tpr: 0.65 },
    { fpr: 0.2, tpr: 0.82 },
    { fpr: 0.3, tpr: 0.90 },
    { fpr: 0.5, tpr: 0.95 },
    { fpr: 1.0, tpr: 1.0 },
  ];

  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={data} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
        <XAxis dataKey="fpr" type="number" stroke="#94a3b8" label={{ value: 'False Positive Rate', position: 'insideBottom', fill: '#94a3b8' }} />
        <YAxis dataKey="tpr" type="number" stroke="#94a3b8" label={{ value: 'True Positive Rate', angle: -90, position: 'insideLeft', fill: '#94a3b8' }} />
        <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: 'none', color: '#fff' }} />
        {/* The Random Guess Line */}
        <ReferenceLine segment={[{ x: 0, y: 0 }, { x: 1, y: 1 }]} stroke="#94a3b8" strokeDasharray="3 3" />
        {/* The Model's ROC Curve */}
        <Line type="monotone" dataKey="tpr" stroke="#8b5cf6" strokeWidth={3} dot={false} />
      </LineChart>
    </ResponsiveContainer>
  );
};

export default RocChart;