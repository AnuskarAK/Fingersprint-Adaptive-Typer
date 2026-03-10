import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { updateTheme } from '../features/auth/authSlice';
import { Palette } from 'lucide-react';

const themes = [
  { id: 'glass-dark', name: 'Glass Dark', color: 'bg-slate-900' },
  { id: 'glass-light', name: 'Glass Light', color: 'bg-slate-100' },
  { id: 'neon-cyber', name: 'Neon Cyber', color: 'bg-fuchsia-900' }
];

const ThemeToggle = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  // If user is not logged in, we'll just use a local state or root data attribute 
  // without saving to backend. Since App.jsx listens to user.settings.theme,
  // we can just force the data-theme on document for guests, but save for users.
  const currentTheme = user?.settings?.theme || document.documentElement.getAttribute('data-theme') || 'glass-dark';

  const handleThemeChange = (themeId) => {
    document.documentElement.setAttribute('data-theme', themeId);
    if (user) {
      dispatch(updateTheme({ theme: themeId }));
    }
  };

  return (
    <div className="fixed top-6 right-6 z-50 group">
      <div className="flex items-center gap-2 bg-slate-900/80 backdrop-blur-md p-2 rounded-full border border-slate-700/50 shadow-lg cursor-pointer hover:border-blue-500/50 transition-all">
        <div className="w-8 h-8 rounded-full flex items-center justify-center bg-slate-800 text-blue-400">
          <Palette size={16} />
        </div>
        
        <div className="w-0 overflow-hidden group-hover:w-32 transition-all duration-300 ease-in-out flex gap-2">
          {themes.map((theme) => (
            <button
              key={theme.id}
              onClick={() => handleThemeChange(theme.id)}
              className={`w-8 h-8 rounded-full ${theme.color} border-2 flex-shrink-0 transition-transform hover:scale-110 ${currentTheme === theme.id ? 'border-blue-500' : 'border-slate-600'}`}
              title={theme.name}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default ThemeToggle;
