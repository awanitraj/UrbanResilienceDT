import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const TrainingLoss = () => {
  // Mock data for decreasing loss over 50 epochs
  const data = [
    { epoch: 0, train_loss: 1.2, val_loss: 1.25 },
    { epoch: 5, train_loss: 0.8, val_loss: 0.85 },
    { epoch: 10, train_loss: 0.55, val_loss: 0.60 },
    { epoch: 20, train_loss: 0.30, val_loss: 0.38 },
    { epoch: 30, train_loss: 0.15, val_loss: 0.25 },
    { epoch: 40, train_loss: 0.08, val_loss: 0.18 },
    { epoch: 50, train_loss: 0.06, val_loss: 0.15 },
  ];

  return (
    <div className="w-full h-72">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 20, right: 30, left: 0, bottom: 20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
          <XAxis dataKey="epoch" stroke="#94a3b8" label={{ value: 'Epoch', position: 'bottom', fill: '#94a3b8' }} />
          <YAxis stroke="#94a3b8" label={{ value: 'Loss', angle: -90, position: 'insideLeft', fill: '#94a3b8' }} />
          <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: 'none', color: '#fff' }} />
          <Legend verticalAlign="top" height={36}/>
          <Line type="monotone" dataKey="train_loss" name="Training Loss" stroke="#3b82f6" strokeWidth={3} dot={false} />
          <Line type="monotone" dataKey="val_loss" name="Validation Loss" stroke="#ef4444" strokeWidth={3} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default TrainingLoss;