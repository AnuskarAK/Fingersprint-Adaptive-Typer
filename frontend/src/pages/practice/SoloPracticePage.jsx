import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import axios from 'axios';
import TypingArea from '../../components/TypingArea/TypingArea';
import LofiPlayer from '../../components/LofiPlayer';
import { Code, Bot, Target, FileText } from 'lucide-react';
import { generateRandomText, generateMeaningfulSentence } from '../../utils/wordList';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1/practice';

const SoloPracticePage = () => {
  const [mode, setMode] = useState('standard');
  const [targetText, setTargetText] = useState('');
  const [loading, setLoading] = useState(true);
  const [aiPrompt, setAiPrompt] = useState('Write me 50 words about space exploration');
  const [focusMode, setFocusMode] = useState(false);
  
  const { user } = useSelector((state) => state.auth);

  const fetchText = async (weakWords = []) => {
    setLoading(true);
    setTargetText('');
    try {
      if (mode === 'standard') {
        const sentence = generateMeaningfulSentence();
        const randWords = generateRandomText(15);
        setTargetText(`${sentence} ${randWords}`.trim());
      } else if (mode === 'code') {
        const res = await axios.get(`${API_URL}/code`);
        setTargetText(res.data.content);
      } else if (mode === 'adaptive') {
        const res = await axios.get(`${API_URL}/adaptive`, {
           headers: { Authorization: `Bearer ${user?.token}` },
           params: { weakWords: weakWords.join(',') }
        });
        setTargetText(res.data.content);
      } else if (mode === 'ai') {
        const res = await axios.post(`${API_URL}/ai`, { prompt: aiPrompt });
        setTargetText(res.data.content);
      }
    } catch (error) {
      console.error(error);
      const msg = error.response?.data?.message || 'Error fetching text.';
      setTargetText(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (mode !== 'ai') {
      fetchText();
    }
  }, [mode]);

  const handleAIGenerate = (e) => {
    e.preventDefault();
    fetchText();
  };

  return (
    <div className="flex-1 flex flex-col items-center pt-10 px-4 w-full max-w-5xl mx-auto mb-20">
      <div className="flex justify-between w-full items-end mb-6">
        <div>
          <h2 className="text-3xl font-bold text-slate-100 flex items-center gap-3">
            {mode === 'standard' && <><FileText className="text-blue-400"/> Standard Practice</>}
            {mode === 'code' && <><Code className="text-emerald-400"/> Developer Mode</>}
            {mode === 'adaptive' && <><Target className="text-red-400"/> Adaptive Targeting</>}
            {mode === 'ai' && <><Bot className="text-purple-400"/> AI Generated</>}
          </h2>
          <p className="text-slate-400 text-sm mt-1">Select a mode to hone your specific typing skills.</p>
        </div>

        <div className="flex bg-slate-800/50 p-1 rounded-xl border border-slate-700 backdrop-blur-sm">
          <button onClick={() => setFocusMode(!focusMode)} className={`px-4 py-2 mr-2 rounded-lg text-sm font-medium transition-all ${focusMode ? 'bg-amber-500/20 text-amber-400 border border-amber-500/50' : 'text-slate-400 hover:text-slate-200 border border-transparent'}`}>Focus</button>
          <div className="w-px h-8 bg-slate-700 self-center mx-2"></div>
          <button onClick={() => setMode('standard')} className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${mode === 'standard' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-400 hover:text-slate-200'}`}>Standard</button>
          <button onClick={() => setMode('code')} className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${mode === 'code' ? 'bg-emerald-600 text-white shadow-lg' : 'text-slate-400 hover:text-slate-200'}`}>Code</button>
          {user && <button onClick={() => setMode('adaptive')} className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${mode === 'adaptive' ? 'bg-red-600 text-white shadow-lg' : 'text-slate-400 hover:text-slate-200'}`}>Adaptive</button>}
          <button onClick={() => setMode('ai')} className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${mode === 'ai' ? 'bg-purple-600 text-white shadow-lg' : 'text-slate-400 hover:text-slate-200'}`}>AI Prompt</button>
        </div>
      </div>

      {mode === 'ai' && (
        <form onSubmit={handleAIGenerate} className="w-full max-w-4xl mb-6 flex gap-2">
          <input 
            type="text" 
            value={aiPrompt}
            onChange={(e) => setAiPrompt(e.target.value)}
            className="flex-1 bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-2 text-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-500"
            placeholder="What should the AI write about?"
          />
          <button type="submit" disabled={loading} className="px-6 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-xl font-medium transition-colors disabled:opacity-50">
            Generate
          </button>
        </form>
      )}
      
      {loading ? (
        <div className="w-full max-w-4xl p-12 flex justify-center items-center bg-slate-800/30 rounded-2xl border border-slate-800">
           <div className="w-8 h-8 border-4 border-slate-600 border-t-blue-500 rounded-full animate-spin"></div>
        </div>
      ) : (
        <TypingArea targetText={targetText} onRestart={fetchText} focusMode={focusMode} userToken={user?.token} />
      )}
      
      <LofiPlayer />
    </div>
  );
};

export default SoloPracticePage;
