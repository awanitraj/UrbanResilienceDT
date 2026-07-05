import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const AccuracyChart = () => {
  const data = [
    { epoch: 1, training_acc: 0.60, val_acc: 0.58 },
    { epoch: 5, training_acc: 0.75, val_acc: 0.72 },
    { epoch: 10, training_acc: 0.85, val_acc: 0.81 },
    { epoch: 15, training_acc: 0.91, val_acc: 0.88 },
    { epoch: 20, training_acc: 0.94, val_acc: 0.92 },
  ];

  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
        <XAxis dataKey="epoch" stroke="#94a3b8" />
        <YAxis domain={[0.5, 1]} stroke="#94a3b8" />
        <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: 'none', color: '#fff' }} />
        <Legend />
        <Line type="monotone" dataKey="training_acc" name="Training Accuracy" stroke="#22c55e" strokeWidth={3} />
        <Line type="monotone" dataKey="val_acc" name="Validation Accuracy" stroke="#3b82f6" strokeWidth={3} />
      </LineChart>
    </ResponsiveContainer>
  );
};

export default AccuracyChart;