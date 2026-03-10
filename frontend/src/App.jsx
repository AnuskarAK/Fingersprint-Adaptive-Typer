import React, { useEffect } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { useSelector } from 'react-redux';
import AppRoutes from './routes/AppRoutes';
import ThemeToggle from './components/ThemeToggle';

function App() {
  const { user } = useSelector((state) => state.auth);
  
  useEffect(() => {
    if (user?.settings?.theme) {
      document.documentElement.setAttribute('data-theme', user.settings.theme);
    } else {
      document.documentElement.setAttribute('data-theme', 'glass-dark'); // default
    }
  }, [user]);

  return (
    <div className="min-h-screen theme-bg theme-text flex flex-col font-sans">
      <BrowserRouter>
        <ThemeToggle />
        <AppRoutes />
      </BrowserRouter>
    </div>
  );
}

export default App;
