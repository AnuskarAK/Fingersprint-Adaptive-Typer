import React from 'react';
import { Routes, Route } from 'react-router-dom';
import HomePage from '../pages/home/HomePage';
import SoloPracticePage from '../pages/practice/SoloPracticePage';
import LoginPage from '../pages/auth/LoginPage';
import RegisterPage from '../pages/auth/RegisterPage';
import AnalyticsPage from '../pages/analytics/AnalyticsPage';
import MultiplayerLobbyPage from '../pages/multiplayer/MultiplayerLobbyPage';
import MultiplayerRacePage from '../pages/multiplayer/MultiplayerRacePage';

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/practice" element={<SoloPracticePage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/analytics" element={<AnalyticsPage />} />
      <Route path="/lobby" element={<MultiplayerLobbyPage />} />
      <Route path="/race/:roomId" element={<MultiplayerRacePage />} />
    </Routes>
  );
};

export default AppRoutes;
