import React from 'react';
import { Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../../features/auth/authSlice';

const HomePage = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  const onLogout = () => {
    dispatch(logout());
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center pt-20">
      <h1 className="text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400 mb-6 drop-shadow-md">
        Welcome to FingerSprint
      </h1>
      <p className="text-xl text-slate-300 mb-10 max-w-2xl text-center">
        The adaptive touch-typing platform that tracks your weakest fingers and lets you race friends in real-time.
      </p>
      
      <div className="flex gap-4 mb-8">
        <Link 
          to="/practice" 
          className="px-8 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-semibold transition-all shadow-lg hover:shadow-blue-500/50"
        >
          Solo Practice
        </Link>
        <Link 
          to="/lobby" 
          className="px-8 py-3 bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white rounded-lg font-semibold transition-all shadow-lg"
        >
          Multiplayer Race
        </Link>
      </div>

      <div className="flex gap-4 mt-8 border-t border-slate-700 pt-8 w-full max-w-md justify-center">
        {user ? (
          <>
            <Link to="/analytics" className="px-6 py-2 bg-emerald-600/20 text-emerald-400 hover:bg-emerald-600/30 border border-emerald-500/50 rounded-lg font-medium transition-all">
              My Analytics
            </Link>
            <button onClick={onLogout} className="px-6 py-2 bg-red-600/20 text-red-400 hover:bg-red-600/30 border border-red-500/50 rounded-lg font-medium transition-all">
              Sign Out
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="px-6 py-2 bg-slate-800 hover:bg-slate-700 text-white border border-slate-600 rounded-lg font-medium transition-all">
              Sign In
            </Link>
            <Link to="/register" className="px-6 py-2 bg-purple-600/20 text-purple-400 hover:bg-purple-600/30 border border-purple-500/50 rounded-lg font-medium transition-all">
              Create Account
            </Link>
          </>
        )}
      </div>
    </div>
  );
};

export default HomePage;
