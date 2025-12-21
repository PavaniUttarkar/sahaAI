import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Journal from './pages/Journal';
import SettingsPage from './pages/SettingsPage';
import RemindersPage from './pages/RemindersPage';
import CaregiversPage from './pages/CaregiversPage';

function Layout({ children }) {
  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#f8fafc' }}>
      <Sidebar />
      <main style={{ marginLeft: '260px', flex: 1, minWidth: 0 }}>
        <div style={{ padding: '40px', maxWidth: '1600px' }}>
          {children}
        </div>
      </main>
    </div>
  );
}

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" />} />
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={<Layout><Dashboard /></Layout>} />
        <Route path="/journal" element={<Layout><Journal /></Layout>} />
        <Route path="/settings" element={<Layout><SettingsPage /></Layout>} />
        <Route path="/reminders" element={<Layout><RemindersPage /></Layout>} />
        <Route path="/caregivers" element={<Layout><CaregiversPage /></Layout>} />
      </Routes>
    </Router>
  );
}

export default App;
