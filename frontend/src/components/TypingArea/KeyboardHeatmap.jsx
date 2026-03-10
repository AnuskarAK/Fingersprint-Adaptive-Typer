import React from 'react';

const row1 = ['q','w','e','r','t','y','u','i','o','p'];
const row2 = ['a','s','d','f','g','h','j','k','l'];
const row3 = ['z','x','c','v','b','n','m'];

const getKeyColor = (char, keyMissMap) => {
  const misses = keyMissMap[char] || 0;
  if (misses === 0) return 'bg-slate-700 text-slate-300 border-slate-600'; // No errors
  if (misses === 1) return 'bg-yellow-500/20 text-yellow-200 border-yellow-500/50';
  if (misses === 2) return 'bg-orange-500/30 text-orange-200 border-orange-500/60';
  if (misses >= 3) return 'bg-red-500/40 text-red-100 border-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]';
};

const KeyboardHeatmap = ({ keyMissMap }) => {
  const renderRow = (row, offsetClass = '') => (
    <div className={`flex justify-center gap-1.5 w-full ${offsetClass}`}>
      {row.map(char => {
        const colorClass = getKeyColor(char, keyMissMap);
        return (
          <div 
            key={char} 
            className={`w-10 h-10 flex items-center justify-center rounded-md border-b-2 font-mono text-sm font-bold uppercase transition-all duration-300 ${colorClass}`}
          >
            {char}
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="flex flex-col items-center w-full gap-4">
      <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-2">Error Heatmap</h3>
      <div className="flex flex-col gap-1.5 p-6 bg-slate-800/80 rounded-2xl border border-slate-700 shadow-xl backdrop-blur-md">
        {renderRow(row1)}
        {renderRow(row2, 'ml-4')}
        {renderRow(row3, 'ml-10')}
        <div className="flex justify-center w-full mt-1">
           <div className={`w-64 h-10 flex items-center justify-center rounded-md border-b-2 transition-all duration-300 ${getKeyColor(' ', keyMissMap)}`}>
             <span className="text-xs opacity-50 uppercase">Space</span>
           </div>
        </div>
      </div>
    </div>
  );
};

export default KeyboardHeatmap;
