import React, { useMemo, useRef } from 'react';
import html2canvas from 'html2canvas';

import { useTypingEngine } from '../../hooks/useTypingEngine';
import Caret from './Caret';
import GhostRacer from './GhostRacer';
import KeyboardHeatmap from './KeyboardHeatmap';

const getWordBoundaries = (text, currentIndex) => {
  const start = text.lastIndexOf(' ', currentIndex - 1);
  const end = text.indexOf(' ', currentIndex);
  return [start === -1 ? 0 : start + 1, end === -1 ? text.length : end];
};

const TypingArea = ({ targetText, onRestart, focusMode, userToken }) => {
  const { typed, status, timeLeft, wpm, accuracy, ghostCharsTyped, keyMissMap, reset, triggerNextRound } = useTypingEngine(targetText, onRestart, userToken);
  const reportRef = useRef(null);

  // Trigger parent restart if necessary, but definitely reset engine
  const handleRestart = () => {
    reset();
    if (onRestart) onRestart();
  };

  // Memoize character rendering to optimize performance
  const characters = useMemo(() => {
    let currentWordStart = 0;
    let currentWordEnd = targetText.length;
    
    if (focusMode && status !== 'finished') {
       [currentWordStart, currentWordEnd] = getWordBoundaries(targetText, typed.length);
    }

    return targetText.split('').map((char, index) => {
      let state = 'untyped';
      if (index < typed.length) {
        state = typed[index] === char ? 'correct' : 'incorrect';
      }

      let colorClass = 'text-slate-500'; // Default untyped
      if (state === 'correct') colorClass = 'text-slate-200';
      if (state === 'incorrect') colorClass = 'text-red-500 bg-red-500/20 rounded-sm';

      let focusClass = '';
      if (focusMode && status !== 'finished') {
        if (index < currentWordStart || index >= currentWordEnd) {
          focusClass = 'opacity-20 blur-[1px]'; // Blur words that aren't the current active word
        }
      }

      let displayChar = char;
      if (char === '\n') {
        displayChar = '⏎\n';
      }

      return (
        <span key={index} className={`relative transition-all duration-300 ${colorClass} ${focusClass}`}>
          {/* Caret sits before the character if it's the current one to type */}
          {index === typed.length && status !== 'finished' && <Caret />}
          {displayChar}
        </span>
      );
    });
  }, [targetText, typed, status, focusMode]);

  const handleExportReport = async () => {
    if (!reportRef.current) return;
    try {
      const canvas = await html2canvas(reportRef.current, {
        backgroundColor: '#0f172a', // slate-900 to match theme
        scale: 2, // Higher resolution
      });
      const image = canvas.toDataURL('image/png', 1.0);
      const link = document.createElement('a');
      link.download = `FingerSprint-Report-${wpm}WPM.png`;
      link.href = image;
      link.click();
    } catch (err) {
      console.error('Failed to export report:', err);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col gap-6">
      
      {/* Stats Header */}
      <div className="flex justify-between items-center text-xl font-mono text-slate-300 bg-slate-800/50 p-4 rounded-xl shadow-inner border border-slate-700/50">
        <div className="flex gap-8">
          <div>
            <span className="text-slate-500">Timer:</span> 
            <span className={`ml-2 font-bold ${timeLeft <= 10 && status !== 'finished' ? 'text-red-400 animate-pulse' : 'text-slate-100'}`}>{timeLeft}s</span>
          </div>
          <div>
            <span className="text-slate-500">WPM:</span> 
            <span className={`ml-2 font-bold ${status==='finished' ? 'text-blue-400' : 'text-slate-100'}`}>{wpm}</span>
          </div>
          <div>
            <span className="text-slate-500">Accuracy:</span> 
            <span className="ml-2 font-bold text-slate-100">{accuracy}%</span>
          </div>
        </div>
        <button 
          onClick={handleRestart}
          className="text-sm px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg transition-colors focus:outline-none"
        >
          Restart
        </button>
      </div>
      
      {/* Pace Tracker */}
      {targetText && (
        <GhostRacer 
          userProgress={(typed.length / targetText.length) * 100} 
          ghostProgress={(ghostCharsTyped / targetText.length) * 100}
          targetWPM={60}
        />
      )}

      {/* Typing Text Container */}
      <div 
        className="text-3xl font-mono leading-relaxed select-none outline-none break-words whitespace-pre-wrap relative p-8 bg-slate-800/30 rounded-2xl border border-slate-800"
        tabIndex={0}
      >
        {status === 'idle' && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-900/60 backdrop-blur-[2px] rounded-2xl z-10 transition-opacity">
            <span className="text-xl animate-pulse text-slate-300 font-sans tracking-widest">Type to start...</span>
          </div>
        )}
        
        <div className="relative">
          {characters}
          {/* Caret at the end of the text if fully typed but not finished */}
          {typed.length === targetText.length && status !== 'finished' && (
            <span className="relative"><Caret /></span>
          )}
        </div>
        
        {/* Next Round Overlay */}
        {status === 'finished' && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-900/80 backdrop-blur-sm rounded-2xl z-20 flex-col gap-4">
            
             <div ref={reportRef} className="flex flex-col items-center bg-slate-900 border border-slate-700/50 p-6 rounded-2xl shadow-2xl">
               <h3 className="text-3xl font-bold text-slate-100 mb-6 flex items-center gap-2">
                 <span>🏁</span> Round Finished!
               </h3>
               <div className="flex gap-10 mb-6 bg-slate-800/50 px-8 py-4 rounded-xl">
                  <div className="text-center">
                     <div className="text-sm text-slate-400 uppercase tracking-wider font-bold">WPM</div>
                     <div className="text-5xl text-blue-400 font-black tracking-tight">{wpm}</div>
                  </div>
                  <div className="w-px bg-slate-700"></div>
                  <div className="text-center">
                     <div className="text-sm text-slate-400 uppercase tracking-wider font-bold">Accuracy</div>
                     <div className="text-5xl text-emerald-400 font-black tracking-tight">{accuracy}%</div>
                  </div>
               </div>
               
               {/* Render heatmap */}
               <div className="my-2 w-full">
                  <KeyboardHeatmap keyMissMap={keyMissMap} />
               </div>
             </div>

             <div className="flex gap-4 mt-4">
               <button 
                 onClick={handleExportReport}
                 className="px-6 py-3 bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 font-bold rounded-xl transition-all shadow-lg flex items-center gap-2"
               >
                 <span>📸</span> Save Scorecard
               </button>
               <button 
                 onClick={triggerNextRound}
                 className="px-8 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl transition-all shadow-lg shadow-blue-500/20 flex items-center gap-2"
               >
                 Next Round <span>➔</span>
               </button>
             </div>
             
          </div>
        )}
      </div>
      
    </div>
  );
};

export default TypingArea;
