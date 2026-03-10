import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { Activity, AlertTriangle, Trophy, Zap, Target } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

const mockFingerData = [
  { finger: 'Left Pinky', accuracy: 85, delay: 120 },
  { finger: 'Left Ring', accuracy: 92, delay: 105 },
  { finger: 'Left Middle', accuracy: 96, delay: 90 },
  { finger: 'Left Index', accuracy: 98, delay: 85 },
  { finger: 'Right Index', accuracy: 95, delay: 88 },
  { finger: 'Right Middle', accuracy: 97, delay: 92 },
  { finger: 'Right Ring', accuracy: 90, delay: 110 },
  { finger: 'Right Pinky', accuracy: 82, delay: 130 },
];

const AnalyticsPage = () => {
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate('/login');
    } else {
      const fetchStats = async () => {
        try {
          const res = await axios.get(`${API_URL}/analytics/stats`, {
             headers: { Authorization: `Bearer ${user.token}` }
          });
          setStats(res.data.stats);
        } catch (err) {
          console.error('Failed to fetch stats', err);
        } finally {
          setLoading(false);
        }
      };
      fetchStats();
    }
  }, [user, navigate]);

  if (!user) return null;

  if (loading) {
     return (
        <div className="w-full h-screen flex justify-center items-center">
           <div className="w-10 h-10 border-4 border-slate-700 border-t-blue-500 rounded-full animate-spin"></div>
        </div>
     );
  }

  return (
    <div className="max-w-6xl mx-auto p-6 mt-10">
      <div className="flex items-center gap-4 mb-8">
        <div className="p-3 bg-blue-500/20 rounded-xl border border-blue-500/30">
          <Activity className="w-8 h-8 text-blue-400" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-white">Your Dashboard</h1>
          <p className="text-slate-400">Detailed breakdown of your typing performance and weak points.</p>
        </div>
      </div>
      
      {/* Top Level Stats */}
      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
           <div className="bg-slate-800/40 p-4 rounded-xl border border-slate-700 flex items-center gap-4">
              <div className="p-3 bg-yellow-500/20 rounded-lg"><Trophy className="text-yellow-400 w-6 h-6"/></div>
              <div>
                 <div className="text-xs text-slate-400 uppercase font-bold">Best WPM</div>
                 <div className="text-2xl font-black text-slate-100">{stats.highestWpm}</div>
              </div>
           </div>
           <div className="bg-slate-800/40 p-4 rounded-xl border border-slate-700 flex items-center gap-4">
              <div className="p-3 bg-blue-500/20 rounded-lg"><Zap className="text-blue-400 w-6 h-6"/></div>
              <div>
                 <div className="text-xs text-slate-400 uppercase font-bold">Avg WPM</div>
                 <div className="text-2xl font-black text-slate-100">{stats.averageWpm || 0}</div>
              </div>
           </div>
           <div className="bg-slate-800/40 p-4 rounded-xl border border-slate-700 flex items-center gap-4">
              <div className="p-3 bg-emerald-500/20 rounded-lg"><Target className="text-emerald-400 w-6 h-6"/></div>
              <div>
                 <div className="text-xs text-slate-400 uppercase font-bold">Avg Accuracy</div>
                 <div className="text-2xl font-black text-slate-100">{stats.averageAccuracy || 0}%</div>
              </div>
           </div>
           <div className="bg-slate-800/40 p-4 rounded-xl border border-slate-700 flex items-center gap-4">
              <div className="p-3 bg-purple-500/20 rounded-lg"><Activity className="text-purple-400 w-6 h-6"/></div>
              <div>
                 <div className="text-xs text-slate-400 uppercase font-bold">Total Races</div>
                 <div className="text-2xl font-black text-slate-100">{stats.totalRaces}</div>
              </div>
           </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Accuracy Chart */}
        <div className="bg-slate-800/50 backdrop-blur-md border border-slate-700 p-6 rounded-2xl shadow-xl">
          <h2 className="text-xl font-semibold text-white mb-6">Finger Accuracy (%)</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={mockFingerData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="finger" stroke="#94a3b8" fontSize={12} tickMargin={10} />
                <YAxis stroke="#94a3b8" domain={[0, 100]} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', borderRadius: '8px' }}
                  itemStyle={{ color: '#38bdf8' }}
                />
                <Bar dataKey="accuracy" fill="#38bdf8" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Delay Chart */}
        <div className="bg-slate-800/50 backdrop-blur-md border border-slate-700 p-6 rounded-2xl shadow-xl">
          <h2 className="text-xl font-semibold text-white mb-6">Average Delay (ms)</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={mockFingerData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="finger" stroke="#94a3b8" fontSize={12} tickMargin={10} />
                <YAxis stroke="#94a3b8" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', borderRadius: '8px' }}
                  itemStyle={{ color: '#a78bfa' }}
                />
                <Bar dataKey="delay" fill="#a78bfa" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
      
      {/* Interactive Heatmap Placeholder */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-slate-800/50 backdrop-blur-md border border-slate-700 p-8 rounded-2xl shadow-xl flex flex-col items-center justify-center min-h-[300px]">
            <h2 className="text-xl font-semibold text-white mb-2">Interactive SVG Keyboard Heatmap</h2>
            <p className="text-slate-400 text-center mb-6">Visual representation mapping real-time data to physical keys will appear here.</p>
            <div className="w-full max-w-2xl h-48 border-2 border-dashed border-slate-600 rounded-xl flex items-center justify-center bg-slate-900/50">
               <span className="text-slate-500 font-mono">[SVG Keyboard Component Generation Pending]</span>
            </div>
          </div>
          
          {/* Weak Words Dictionary */}
          <div className="bg-slate-800/50 backdrop-blur-md border border-slate-700 p-6 rounded-2xl shadow-xl flex flex-col h-full">
            <h2 className="text-xl font-semibold text-white flex items-center gap-2 mb-4">
               <AlertTriangle className="text-red-400 w-5 h-5"/> Trouble Words
            </h2>
            <p className="text-sm text-slate-400 mb-4">Words you consistently mistype will periodically appear in your adaptive practice rounds.</p>
            
            <div className="flex-1 overflow-y-auto pr-2 space-y-2 max-h-[300px] custom-scrollbar">
               {stats && stats.weakWords && stats.weakWords.length > 0 ? (
                  stats.weakWords.map((item, i) => (
                     <div key={i} className="flex justify-between items-center p-3 bg-slate-900/50 rounded-lg border border-slate-700/50">
                        <span className="font-mono text-slate-200 font-medium">{item.word}</span>
                        <span className="text-xs font-bold text-red-400 bg-red-400/10 px-2 py-1 rounded-md">{item.count} errors</span>
                     </div>
                  ))
               ) : (
                  <div className="flex flex-col items-center justify-center h-full text-slate-500 py-10">
                     <span className="text-3xl mb-2">🎉</span>
                     <p className="text-sm font-medium">No trouble words yet!</p>
                  </div>
               )}
            </div>
          </div>
      </div>
    </div>
  );
};

export default AnalyticsPage;
