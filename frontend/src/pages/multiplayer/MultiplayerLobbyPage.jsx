import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { socket } from '../../services/socket';
import { Users, Play, Copy, ArrowLeft } from 'lucide-react';

const MultiplayerLobbyPage = () => {
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  
  const [roomIdInput, setRoomIdInput] = useState('');
  const [currentRoom, setCurrentRoom] = useState(null);
  const [username, setUsername] = useState(user?.username || `Guest-${Math.floor(Math.random()*1000)}`);
  
  useEffect(() => {
    socket.connect();
    
    socket.on('room-update', (roomData) => {
      setCurrentRoom(roomData);
    });

    socket.on('game-started', (roomData) => {
      navigate(`/race/${roomData.id}`, { state: { roomData } });
    });

    return () => {
      socket.off('room-update');
      socket.off('game-started');
      // We don't disconnect here so the socket stays open for the race page
    };
  }, [navigate]);

  const handleCreateRoom = () => {
    const newRoomId = Math.random().toString(36).substring(2, 8).toUpperCase();
    socket.emit('join-room', { roomId: newRoomId, username });
  };

  const handleJoinRoom = (e) => {
    e.preventDefault();
    if (roomIdInput.trim()) {
      socket.emit('join-room', { roomId: roomIdInput.trim().toUpperCase(), username });
    }
  };

  const handleStartGame = () => {
    if (currentRoom) {
      socket.emit('start-game', currentRoom.id);
    }
  };

  const copyRoomId = () => {
    navigator.clipboard.writeText(currentRoom.id);
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 rounded-2xl p-8 shadow-2xl">
        
        <button 
          onClick={() => navigate('/')} 
          className="flex items-center text-slate-400 hover:text-white mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Home
        </button>

        {!currentRoom ? (
          <div className="text-center space-y-8">
            <Users className="w-16 h-16 text-blue-500 mx-auto" />
            <h1 className="text-4xl font-bold text-white">Multiplayer Racing</h1>
            <p className="text-slate-400">Challenge your friends in real-time.</p>

            {!user && (
              <div className="max-w-xs mx-auto text-left">
                <label className="block text-sm font-medium text-slate-300 mb-2">Display Name</label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full px-4 py-2 bg-slate-900/50 border border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-white"
                />
              </div>
            )}

            <div className="flex flex-col md:flex-row gap-6 justify-center items-center pt-4">
              <button
                onClick={handleCreateRoom}
                className="w-full md:w-auto px-8 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold shadow-lg transition-all"
              >
                Create New Room
              </button>
              
              <div className="text-slate-500 font-medium">OR</div>
              
              <form onSubmit={handleJoinRoom} className="w-full md:w-auto flex gap-2">
                <input
                  type="text"
                  placeholder="Enter Room Code"
                  value={roomIdInput}
                  onChange={(e) => setRoomIdInput(e.target.value.toUpperCase())}
                  className="w-full md:w-48 px-4 py-3 bg-slate-900/50 border border-slate-700 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none text-white text-center font-mono placeholder:font-sans uppercase"
                  maxLength={6}
                />
                <button
                  type="submit"
                  disabled={!roomIdInput.trim()}
                  className="px-6 py-3 bg-purple-600 hover:bg-purple-500 disabled:bg-slate-700 disabled:text-slate-500 text-white rounded-xl font-bold shadow-lg transition-all"
                >
                  Join
                </button>
              </form>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b border-slate-700 pb-4">
              <div>
                <h2 className="text-2xl font-bold text-white">Waiting Lobby</h2>
                <div className="flex items-center gap-2 mt-2">
                  <span className="text-slate-400">Room Code:</span>
                  <span className="font-mono text-xl text-blue-400 font-bold bg-slate-900/50 px-3 py-1 rounded-md">{currentRoom.id}</span>
                  <button onClick={copyRoomId} className="p-2 hover:bg-slate-700 rounded-md text-slate-400 hover:text-white transition-colors">
                    <Copy className="w-4 h-4" />
                  </button>
                </div>
              </div>
              
              <button
                onClick={handleStartGame}
                disabled={currentRoom.players.length < 1} // Can test solo if needed
                className="px-6 py-3 bg-green-600 hover:bg-green-500 text-white rounded-xl font-bold shadow-lg shadow-green-500/20 flex items-center gap-2 transition-all transform hover:scale-105 active:scale-95"
              >
                <Play className="w-5 h-5 fill-current" /> Start Race
              </button>
            </div>

            <div className="space-y-3">
              <h3 className="text-slate-400 font-medium mb-4">Players in Room ({currentRoom.players.length})</h3>
              {currentRoom.players.map((p, idx) => (
                <div key={p.id} className="flex justify-between items-center p-4 bg-slate-900/50 rounded-xl border border-slate-700/50">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-400 font-bold">
                      {p.username.charAt(0).toUpperCase()}
                    </div>
                    <span className="font-semibold text-white">{p.username} {p.id === socket.id ? '(You)' : ''}</span>
                  </div>
                  <span className="text-emerald-400 text-sm font-medium">Ready</span>
                </div>
              ))}
            </div>

          </div>
        )}
      </div>
    </div>
  );
};

export default MultiplayerLobbyPage;
