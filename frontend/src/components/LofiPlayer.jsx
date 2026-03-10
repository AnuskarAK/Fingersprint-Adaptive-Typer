import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, Volume2, VolumeX, Radio } from 'lucide-react';

const LofiPlayer = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [isMuted, setIsMuted] = useState(false);
  const audioRef = useRef(null);

  // Default to a generic royalty-free lofi stream (Lofi Girl / ChilledCow typically uses youtube, 
  // but for a direct audio element we need an icecast/mp3 stream URL. 
  // This is a placeholder public stream URL)
  const streamUrl = 'https://lofi.stream.laut.fm/lofi';

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  const togglePlay = () => {
    if (!audioRef.current) return;
    
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play().catch(err => console.error("Audio play failed:", err));
    }
    setIsPlaying(!isPlaying);
  };

  const handleVolumeChange = (e) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    if (val > 0 && isMuted) {
      setIsMuted(false);
    }
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 bg-slate-900/90 backdrop-blur-md p-3 pr-4 rounded-full border border-slate-700/50 shadow-2xl transition-all duration-300 hover:border-blue-500/50 group">
      <audio ref={audioRef} src={streamUrl} loop preload="none" />
      
      {/* Play/Pause Button */}
      <button 
        onClick={togglePlay}
        className={`w-10 h-10 flex items-center justify-center rounded-full transition-all ${isPlaying ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-[0_0_15px_rgba(37,99,235,0.4)]' : 'bg-slate-800 hover:bg-slate-700 text-slate-300'}`}
      >
        {isPlaying ? <Pause size={18} className="fill-current" /> : <Play size={18} className="fill-current ml-0.5" />}
      </button>

      {/* Track Info */}
      <div className="flex flex-col w-24">
        <span className="text-xs font-bold text-slate-200 truncate flex items-center gap-1">
          <Radio size={12} className={isPlaying ? 'animate-pulse text-blue-400' : 'text-slate-500'} />
          Lofi Beats
        </span>
        <span className="text-[10px] text-slate-500 truncate">Live Stream</span>
      </div>

      <div className="w-px h-6 bg-slate-700 mx-1"></div>

      {/* Volume Control (slide appears on hover) */}
      <div className="flex items-center gap-2 overflow-hidden w-6 group-hover:w-28 transition-all duration-300 ease-in-out">
        <button onClick={toggleMute} className="text-slate-400 hover:text-slate-200 transition-colors shrink-0">
          {isMuted || volume === 0 ? <VolumeX size={16} /> : <Volume2 size={16} />}
        </button>
        <input 
          type="range" 
          min="0" max="1" step="0.01" 
          value={isMuted ? 0 : volume} 
          onChange={handleVolumeChange}
          className="w-20 h-1 bg-slate-700 rounded-full appearance-none [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:bg-blue-500 [&::-webkit-slider-thumb]:rounded-full cursor-pointer focus:outline-none"
        />
      </div>
    </div>
  );
};

export default LofiPlayer;
