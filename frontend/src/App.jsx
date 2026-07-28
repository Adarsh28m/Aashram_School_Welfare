import React, { useState } from 'react';
import { useAuth } from './context/AuthContext';
import { useLanguage } from './context/LanguageContext';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';

// Dashboards
import AdminDashboard from './components/dashboards/AdminDashboard';
import TeacherDashboard from './components/dashboards/TeacherDashboard';
import WardenDashboard from './components/dashboards/WardenDashboard';
import ParentDashboard from './components/dashboards/ParentDashboard';

// Notice Board
import Notices from './components/Notices';
import HealthManager from './components/HealthManager';

const App = () => {
  const { user } = useAuth();
  const { t } = useLanguage();

  // Page Routing State
  const [authPage, setAuthPage] = useState('login'); // 'login' or 'register'
  const [activeTab, setActiveTab] = useState('dashboard');

  if (!user) {
    if (authPage === 'register') {
      return <Register onLoginRedirect={() => setAuthPage('login')} />;
    }
    return <Login onRegisterRedirect={() => setAuthPage('register')} />;
  }

  // Helper to map tabs to dashboard views or specific pages
  const renderContent = () => {
    // If notices is selected
    if (activeTab === 'notices') {
      return <Notices />;
    }
    // Shared Health Card Index (only for school staff / admin)
    if (activeTab === 'health' && user.role !== 'PARENT') {
      return <HealthManager />;
    }

    // Role-based Dashboards routing
    switch (user.role) {
      case 'ADMIN':
        return <AdminDashboard initialTab={activeTab} />;
      case 'TEACHER':
        return <TeacherDashboard initialTab={activeTab} />;
      case 'WARDEN':
        return <WardenDashboard initialTab={activeTab} />;
      case 'PARENT':
        return <ParentDashboard initialTab={activeTab} />;
      default:
        return (
          <div className="p-8 text-center bg-white rounded-2xl border">
            <h3 className="font-extrabold text-slate-800">Access Denied</h3>
            <p className="text-slate-400 text-xs mt-1">Unknown role configuration detected.</p>
          </div>
        );
    }
  };

  return (
    <div className="min-vh-100 bg-slate-50 d-flex flex-column">
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <main className="flex-grow-1 p-4 p-md-5 overflow-y-auto">
        <div className="container-xxl px-0">
          {renderContent()}
        </div>
      </main>
    </div>
  );
};

export default App;
