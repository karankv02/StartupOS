import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Sidebar from './components/Sidebar';
import { AuthPages } from './pages/AuthPages';
import Dashboard from './pages/Dashboard';
import Roadmap from './pages/Roadmap';
import Schemes from './pages/Schemes';
import Compliance from './pages/Compliance';
import Resources from './pages/Resources';
import Copilot from './pages/Copilot';
import Settings from './pages/Settings';
import Admin from './pages/Admin';
import Opportunities from './pages/Opportunities';
import Notifications from './pages/Notifications';
import CRM from './pages/CRM';
import Benchmarks from './pages/Benchmarks';
import Review from './pages/Review';
import Timeline from './pages/Timeline';
import PublicProfile from './pages/PublicProfile';
import { Menu, RefreshCw } from 'lucide-react';

const DashboardLayout = () => {
  const { user, token } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Simple state router rendering pages based on selected tab
  const renderActiveView = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard setActiveTab={setActiveTab} />;
      case 'roadmap':
        return <Roadmap />;
      case 'opportunities':
        return <Opportunities />;
      case 'schemes':
        return <Schemes />;
      case 'compliance':
        return <Compliance />;
      case 'resources':
        return <Resources />;
      case 'notifications':
        return <Notifications setActiveTab={setActiveTab} />;
      case 'copilot':
        return <Copilot />;
      case 'settings':
        return <Settings />;
      case 'crm':
        return <CRM />;
      case 'benchmarks':
        return <Benchmarks />;
      case 'review':
        return <Review />;
      case 'timeline':
        return <Timeline />;
      case 'admin':
        return user?.role === 'admin' ? <Admin /> : <Dashboard setActiveTab={setActiveTab} />;
      default:
        return <Dashboard setActiveTab={setActiveTab} />;
    }
  };

  return (
    <div className="app-container">
      {/* Mobile Navbar */}
      <header className="mobile-navbar">
        <button className="hamburger" onClick={() => setSidebarOpen(true)}>
          <Menu size={24} />
        </button>
        <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, color: 'var(--text-primary)', fontSize: '1.2rem' }}>
          StartupOS AI
        </div>
        <div style={{ width: 24 }} /> {/* Spacer */}
      </header>

      {/* Sidebar Panel Navigation */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
      />

      {/* Main Workspace Frame */}
      <main className="main-content">
        {renderActiveView()}
      </main>
    </div>
  );
};

const AppContent = () => {
  const { token, loading } = useAuth();

  const path = window.location.pathname;
  if (path.startsWith('/profile/')) {
    const profileId = path.split('/')[2];
    return <PublicProfile profileId={profileId} />;
  }

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        backgroundColor: '#0F172A',
        color: '#F8FAFC'
      }}>
        <RefreshCw size={36} className="spin-animation" style={{ color: 'var(--primary)', marginBottom: '1rem' }} />
        <h3 style={{ fontFamily: 'var(--font-heading)' }}>StartupOS AI booting...</h3>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '0.25rem' }}>Loading secure DPIIT advisor node.</p>
        
        {/* Loader spin rules */}
        <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
          .spin-animation {
            animation: spin 1s linear infinite;
          }
        `}</style>
      </div>
    );
  }

  return token ? <DashboardLayout /> : <AuthPages />;
};

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
