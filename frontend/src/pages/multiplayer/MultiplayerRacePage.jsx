import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { socket } from '../../services/socket';
import { useTypingEngine } from '../../hooks/useTypingEngine';
import Caret from '../../components/TypingArea/Caret';
import { Trophy, Home, RotateCcw } from 'lucide-react';
import html2canvas from 'html2canvas';

// Helper to determine word classes
const getWordClass = (index, activeIndex, userMistakes, targetWords) => {
  if (index < activeIndex) {
    return userMistakes[index] ? 'text-red-400 theme-error border-b border-red-500/50' : 'text-slate-500 theme-correct';
  }
  if (index === activeIndex) {
    return 'text-slate-200 theme-text relative';
  }
  return 'text-slate-600 theme-text-muted';
};

const MultiplayerRacePage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const initialRoomData = location.state?.roomData;
  const { user } = useSelector((state) => state.auth);

  const [roomId, setRoomId] = useState(initialRoomData?.id);
  const [targetText, setTargetText] = useState(initialRoomData?.text || '');
  const [players, setPlayers] = useState(initialRoomData?.players || []);
  const [gameStatus, setGameStatus] = useState(initialRoomData?.status || 'waiting'); // waiting, playing, finished
  const [finalLeaderboard, setFinalLeaderboard] = useState([]);

  useEffect(() => {
    if (!initialRoomData) {
      navigate('/lobby');
      return;
    }

    // Listen to real-time progress of opponents
    socket.on('progress-update', (data) => {
      setPlayers((prev) => 
        prev.map(p => 
          p.id === data.id ? { ...p, progress: data.progress, wpm: data.wpm } : p
        )
      );
    });

    // One player finishes
    socket.on('player-completed', (finishedPlayer) => {
      setPlayers((prev) => 
        prev.map(p => 
          p.id === finishedPlayer.id ? finishedPlayer : p
        )
      );
    });

    // Everyone is done
    socket.on('game-over', (roomData) => {
      setGameStatus('finished');
      // Sort players by WPM descending
      const sorted = [...roomData.players].sort((a, b) => (b.finalWpm || b.wpm) - (a.finalWpm || a.wpm));
      setFinalLeaderboard(sorted);
    });

    return () => {
      socket.off('progress-update');
      socket.off('player-completed');
      socket.off('game-over');
    };
  }, [navigate, initialRoomData]);

  const {
    userInput,
    timeRemaining,
    wpm,
    accuracy,
    activeIndex,
    activeCharIndex,
    isFinished,
    startTyping,
    keystrokeHistory,
    userMistakes,
    resetEngine
  } = useTypingEngine(targetText, 120); // Longer timer for multiplayer

  // Sync my local progress to others
  useEffect(() => {
    if (startTyping && !isFinished && roomId) {
      const progressPercent = (activeIndex / targetText.split(' ').length) * 100;
      socket.emit('player-progress', {
        roomId,
        progress: progressPercent,
        wpm: wpm
      });
    }
  }, [userInput, wpm, isFinished, startTyping, roomId, activeIndex, targetText]);

  // Finish exact emission
  useEffect(() => {
    if (isFinished && roomId && gameStatus !== 'finished') {
      socket.emit('player-finished', {
        roomId,
        wpm,
        accuracy
      });
    }
  }, [isFinished, roomId, wpm, accuracy, gameStatus]);

  const handleReturnLobby = () => {
    navigate('/lobby');
  };

  if (!targetText) return <div className="p-10 text-center theme-text">Loading Race...</div>;

  const targetWords = targetText.split(' ');
  const wordsTyped = userInput.trim().split(' ');

  return (
    <div className="flex-1 flex flex-col items-center pt-8 px-4 w-full max-w-5xl mx-auto">
      
      {/* Real-time Multiplayer Header Bars */}
      <div className="w-full mb-8 space-y-3">
        <h2 className="text-xl font-bold theme-text mb-2">Race Live Track</h2>
        {players.map((p) => (
          <div key={p.id} className="relative w-full h-8 bg-slate-800/50 rounded-lg overflow-hidden border border-slate-700/50 flex items-center">
            {/* The progress fill */}
            <div 
              className={`absolute top-0 left-0 h-full transition-all duration-300 ${p.id === socket.id ? 'bg-blue-600/50' : 'bg-purple-600/50'}`}
              style={{ width: `${p.progress || 0}%` }}
            />
            {/* Car/Avatar floating at the edge of progress */}
            <div 
              className="absolute z-10 transition-all duration-300 flex items-center justify-center shadow-lg"
              style={{ left: `max(0%, calc(${p.progress || 0}% - 30px))` }}
            >
              <div className="bg-slate-900 border border-slate-600 text-xs px-2 py-1 rounded-full text-white font-bold whitespace-nowrap">
                {p.username} ({Math.floor(p.wpm || 0)}WPM)
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="w-full flex justify-between items-center mb-6">
        <div className="flex gap-8 items-center bg-slate-800/50 border border-slate-700 px-6 py-3 rounded-2xl shadow-inner backdrop-blur-sm">
          <div className="flex flex-col">
            <span className="text-xs text-slate-400 uppercase tracking-wider font-bold">Your Speed</span>
            <span className="text-3xl font-black theme-text font-mono leading-none tracking-tighter">
              {wpm}
              <span className="text-sm text-blue-500 ml-1 tracking-normal font-sans">WPM</span>
            </span>
          </div>
          <div className="w-px h-10 bg-slate-700/50"></div>
          <div className="flex flex-col">
            <span className="text-xs text-slate-400 uppercase tracking-wider font-bold">Accuracy</span>
            <span className="text-3xl font-black theme-text font-mono leading-none tracking-tighter">
              {accuracy}
              <span className="text-sm text-emerald-500 ml-1 tracking-normal font-sans">%</span>
            </span>
          </div>
          <div className="w-px h-10 bg-slate-700/50"></div>
          <div className="flex flex-col">
            <span className="text-xs text-slate-400 uppercase tracking-wider font-bold">Time</span>
            <span className="text-3xl font-black text-white font-mono leading-none tracking-tighter w-12" style={{ color: timeRemaining <= 10 ? '#ef4444' : 'inherit'}}>
              {timeRemaining}
              <span className="text-sm text-slate-500 ml-1 tracking-normal font-sans">s</span>
            </span>
          </div>
        </div>
      </div>

      <div className="relative w-full text-2xl font-medium leading-relaxed font-mono select-none tracking-wide mt-4 p-8 bg-slate-800/30 border border-slate-700/50 rounded-3xl shadow-2xl backdrop-blur-sm overflow-hidden min-h-[250px] theme-surface">
        
        {/* Game Over Leaderboard Overlay */}
        {gameStatus === 'finished' && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-900/90 backdrop-blur-md z-30 flex-col py-8 rounded-3xl theme-bg">
            <Trophy className="w-16 h-16 text-yellow-400 mb-4" />
            <h2 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-amber-600 mb-8 font-sans">
              Race Finished!
            </h2>
            
            <div className="w-full max-w-md space-y-3 mb-8">
              {finalLeaderboard.map((p, index) => (
                <div key={p.id} className={`flex items-center justify-between p-4 rounded-xl border ${p.id === socket.id ? 'bg-blue-600/20 border-blue-500/50' : 'bg-slate-800/80 border-slate-700'}`}>
                  <div className="flex items-center gap-4">
                    <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center font-bold text-white shadow-inner">
                      {index + 1}
                    </div>
                    <span className="font-bold text-lg text-white font-sans">{p.username} {p.id === socket.id && '(You)'}</span>
                  </div>
                  <div className="text-right">
                    <div className="text-xl font-black text-emerald-400 font-mono">{Math.floor(p.finalWpm)} WPM</div>
                    <div className="text-xs text-slate-400">{p.finalAccuracy}% ACC</div>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex gap-4">
              <button 
                onClick={handleReturnLobby}
                className="px-6 py-3 bg-slate-700 hover:bg-slate-600 text-white font-bold rounded-xl flex items-center shadow-lg font-sans"
              >
                <Home className="w-5 h-5 mr-2" />
                Return to Lobby
              </button>
            </div>
          </div>
        )}

        {/* Typing Overlay for input interception */}
        {!isFinished && (
          <div className="absolute inset-0 z-20" onClick={() => document.getElementById('multiplayer-hidden-input')?.focus()} />
        )}
        
        <input
          id="multiplayer-hidden-input"
          type="text"
          value={userInput}
          onChange={(e) => {
             // Let the useTypingEngine handle state but we need a setter.
             // Wait, useTypingEngine doesn't export a setter for userInput directly.
             // It exports an `handleKeyDown` from the hook, so we don't use input.
             // Let's hook the document.
          }}
          className="absolute opacity-0 pointer-events-none"
          autoFocus
        />

        <div className="relative z-10 break-words pointer-events-none w-full max-w-[900px]">
          {targetWords.map((word, wordIdx) => {
            const isActive = wordIdx === activeIndex;
            const typedWord = wordsTyped[wordIdx] || '';
            const wordClass = getWordClass(wordIdx, activeIndex, userMistakes, targetWords);

            return (
              <span key={wordIdx} className={`inline-block mr-[0.5em] mb-3 transition-colors duration-150 ${wordClass}`}>
                {word.split('').map((char, charIdx) => {
                  let charColor = '';
                  
                  if (wordIdx < activeIndex) {
                    charColor = ''; 
                  } else if (isActive) {
                    if (charIdx < typedWord.length) {
                      charColor = typedWord[charIdx] === char 
                        ? 'text-slate-100 drop-shadow-[0_0_8px_rgba(255,255,255,0.5)] theme-text' 
                        : 'text-red-400 bg-red-500/20 rounded-sm theme-error theme-border';
                    } else {
                      charColor = 'text-slate-500 theme-text-muted';
                    }
                  } else {
                    charColor = 'text-slate-600 theme-text-muted opacity-50';
                  }

                  return (
                    <span key={charIdx} className={`relative ${charColor}`}>
                      {char}
                      {isActive && charIdx === activeCharIndex && (
                        <Caret />
                      )}
                    </span>
                  );
                })}
                {isActive && activeCharIndex >= word.length && (
                  <span className="absolute -right-2 top-0 bottom-0 w-2 flex items-center justify-center">
                    <div className="w-[3px] h-6 bg-blue-500 rounded-full animate-blink shadow-[0_0_8px_#3b82f6]"></div>
                  </span>
                )}
                {/* Render extra typed characters in red */}
                {isActive && typedWord.length > word.length && (
                  <span className="text-red-400 bg-red-500/20 rounded-sm italic opacity-80 decoration-wavy underline decoration-red-500/50">
                    {typedWord.substring(word.length)}
                  </span>
                )}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default MultiplayerRacePage;
