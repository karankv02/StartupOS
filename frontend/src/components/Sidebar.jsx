import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  Map,
  Award,
  ShieldCheck,
  BookOpen,
  Bot,
  Settings,
  Lock,
  LogOut,
  X,
  Compass,
  Bell,
  Users,
  BarChart3,
  Calendar,
  Activity
} from 'lucide-react';

const Sidebar = ({ activeTab, setActiveTab, sidebarOpen, setSidebarOpen }) => {
  const { user, logout, getAuthHeaders, API_BASE } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);

  const handleLinkClick = (tab) => {
    setActiveTab(tab);
    setSidebarOpen(false); // Close sidebar on mobile
  };

  const fetchUnreadCount = async () => {
    if (!user) return;
    try {
      const res = await fetch(`${API_BASE}/notifications`, { headers: getAuthHeaders() });
      if (res.ok) {
        const data = await res.json();
        setUnreadCount(data.filter(n => !n.read).length);
      }
    } catch (err) {
      console.error('Error fetching unread count:', err);
    }
  };

  useEffect(() => {
    fetchUnreadCount();
    // Poll every 15 seconds
    const interval = setInterval(fetchUnreadCount, 15000);
    return () => clearInterval(interval);
  }, [user, activeTab]);

  const navItems = [
    { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard },
    { id: 'roadmap', name: 'Roadmap', icon: Map },
    { id: 'opportunities', name: 'Opportunities', icon: Compass },
    { id: 'schemes', name: 'Government Schemes', icon: Award },
    { id: 'compliance', name: 'Compliance', icon: ShieldCheck },
    { id: 'crm', name: 'Founder CRM', icon: Users },
    { id: 'benchmarks', name: 'Benchmarking', icon: BarChart3 },
    { id: 'review', name: 'Weekly Review', icon: Calendar },
    { id: 'timeline', name: 'Strategic Timeline', icon: Activity },
    { id: 'resources', name: 'Resources', icon: BookOpen },
    { id: 'notifications', name: 'Notifications', icon: Bell },
    { id: 'copilot', name: 'AI Copilot', icon: Bot },
    { id: 'settings', name: 'Settings', icon: Settings },
  ];

  // If user is admin, add admin tab
  if (user && user.role === 'admin') {
    navItems.push({ id: 'admin', name: 'Admin Panel', icon: Lock });
  }

  // Get initial letters of user's name for avatar
  const getInitials = (name) => {
    if (!name) return 'S';
    return name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
  };

  return (
    <aside className={`sidebar-panel ${sidebarOpen ? 'open' : ''}`}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexShrink: 0 }}>
        <a href="#" className="sidebar-logo" onClick={() => handleLinkClick('dashboard')}>
          <span className="sidebar-logo-icon">🚀</span>
          <span className="sidebar-logo-text">StartupOS AI</span>
        </a>
        <button 
          className="hamburger" 
          onClick={() => setSidebarOpen(false)}
          style={{ display: window.innerWidth <= 992 ? 'block' : 'none' }}
        >
          <X size={20} />
        </button>
      </div>

      <nav className="sidebar-nav">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => handleLinkClick(item.id)}
              className={`sidebar-link ${activeTab === item.id ? 'active' : ''}`}
              style={{ 
                border: 'none', 
                background: 'none', 
                width: '100%', 
                textAlign: 'left', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'space-between',
                paddingRight: '1rem'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <Icon size={18} />
                <span>{item.name}</span>
              </div>
              {item.id === 'notifications' && unreadCount > 0 && (
                <span className="notification-badge-ui" style={{
                  background: 'var(--primary)',
                  color: 'white',
                  fontSize: '0.7rem',
                  fontWeight: 700,
                  padding: '0.15rem 0.45rem',
                  borderRadius: '50px'
                }}>
                  {unreadCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="sidebar-footer" style={{ flexShrink: 0 }}>
        {user && (
          <div className="user-widget">
            <div className="user-avatar">
              {getInitials(user.name)}
            </div>
            <div className="user-info">
              <h5>{user.name}</h5>
              <p>{user.startupName || 'No Startup Listed'}</p>
            </div>
          </div>
        )}
        <button
          onClick={logout}
          className="btn btn-secondary sidebar-logout"
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
        >
          <LogOut size={16} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
