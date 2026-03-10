import React from 'react';

const GhostRacer = ({ userProgress, ghostProgress, targetWPM }) => {
  // Cap progress at 100%
  const userPct = Math.min(Math.max(userProgress, 0), 100);
  const ghostPct = Math.min(Math.max(ghostProgress, 0), 100);

  return (
    <div className="w-full bg-slate-800/50 p-6 rounded-2xl border border-slate-700 shadow-inner flex flex-col gap-4">
      <div className="flex justify-between items-end mb-1">
        <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Pace Tracker</h3>
        <span className="text-xs text-slate-500">Target: {targetWPM} WPM</span>
      </div>

      <div className="relative w-full h-8 flex flex-col justify-center">
        {/* Track Line */}
        <div className="absolute top-1/2 left-0 right-0 h-1 bg-slate-700/50 rounded-full -translate-y-1/2"></div>
        
        {/* Finish Line */}
        <div className="absolute right-0 top-0 bottom-0 w-[2px] bg-slate-600 rounded-full"></div>

        {/* Ghost Avatar */}
        <div 
          className="absolute flex flex-col items-center justify-center transition-all duration-300 ease-linear"
          style={{ left: `calc(${ghostPct}% - 12px)`, top: '0', zIndex: 10 }}
        >
          <div className="w-6 h-6 bg-slate-700 border-2 border-slate-500 rounded-full flex items-center justify-center shadow-lg">
             <span className="text-[10px]">👻</span>
          </div>
        </div>

        {/* User Avatar */}
        <div 
          className="absolute flex flex-col items-center justify-center transition-all duration-100 ease-out"
          style={{ left: `calc(${userPct}% - 12px)`, bottom: '0', zIndex: 20 }}
        >
          <div className="w-6 h-6 bg-blue-600 border-2 border-blue-400 rounded-full flex items-center justify-center shadow-[0_0_10px_rgba(37,99,235,0.5)]">
             <span className="text-[8px] text-white font-bold">You</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GhostRacer;
