import React from 'react';

const ConfusionMatrix = () => {
  return (
    <div className="w-full flex flex-col items-center justify-center py-4">
      <div className="flex">
        {/* Y-Axis Label */}
        <div className="flex flex-col justify-center items-center mr-4">
          <span className="-rotate-90 text-slate-300 font-bold tracking-widest whitespace-nowrap">ACTUAL CLASS</span>
        </div>

        {/* Matrix Grid */}
        <div>
          {/* Top Labels */}
          <div className="grid grid-cols-2 gap-1 mb-2 ml-12 text-center text-slate-300 font-medium w-64">
            <div>Safe</div>
            <div>Risk</div>
          </div>

          <div className="flex">
            {/* Side Labels */}
            <div className="flex flex-col justify-around mr-4 text-slate-300 font-medium text-right">
              <div className="h-32 flex items-center">Safe</div>
              <div className="h-32 flex items-center">Risk</div>
            </div>

            {/* 2x2 Heatmap */}
            <div className="grid grid-cols-2 gap-1 w-64 h-64">
              {/* True Negative */}
              <div className="bg-blue-800 flex items-center justify-center text-white text-2xl font-bold rounded-tl-md">
                450
              </div>
              {/* False Positive */}
              <div className="bg-slate-100 flex items-center justify-center text-slate-800 text-2xl font-bold rounded-tr-md">
                30
              </div>
              {/* False Negative */}
              <div className="bg-slate-100 flex items-center justify-center text-slate-800 text-2xl font-bold rounded-bl-md">
                20
              </div>
              {/* True Positive */}
              <div className="bg-blue-800 flex items-center justify-center text-white text-2xl font-bold rounded-br-md">
                500
              </div>
            </div>
          </div>

          {/* X-Axis Label */}
          <div className="text-center text-slate-300 font-bold tracking-widest mt-6 ml-12 w-64">
            PREDICTED CLASS
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConfusionMatrix;