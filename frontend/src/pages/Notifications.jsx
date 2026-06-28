import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import GlassCard from '../components/GlassCard';
import { 
  Bell, Check, Trash2, ArrowRight, RefreshCw, 
  Compass, ShieldCheck, AlertCircle, TrendingUp, Sparkles 
} from 'lucide-react';

const Notifications = ({ setActiveTab }) => {
  const { getAuthHeaders, API_BASE, user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState('All');

  const fetchNotifications = async () => {
    try {
      const res = await fetch(`${API_BASE}/notifications`, {
        headers: getAuthHeaders()
      });
      if (res.ok) {
        const data = await res.json();
        setNotifications(data);
      }
    } catch (err) {
      console.error('Error fetching notifications:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, [user]);

  const handleMarkAllRead = async () => {
    // Optimistic local state update
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));

    try {
      await fetch(`${API_BASE}/notifications/mark-read`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ notificationId: 'all' })
      });
    } catch (err) {
      console.error('Error marking all as read:', err);
      fetchNotifications();
    }
  };

  const handleMarkOneRead = async (id) => {
    setNotifications(prev => 
      prev.map(n => n._id === id ? { ...n, read: true } : n)
    );

    try {
      await fetch(`${API_BASE}/notifications/mark-read`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ notificationId: id })
      });
    } catch (err) {
      console.error('Error marking notification read:', err);
      fetchNotifications();
    }
  };

  const handleClearAll = async () => {
    setNotifications([]);

    try {
      await fetch(`${API_BASE}/notifications/clear-all`, {
        method: 'POST',
        headers: getAuthHeaders()
      });
    } catch (err) {
      console.error('Error clearing notifications:', err);
      fetchNotifications();
    }
  };

  // Helper to render type-specific icons
  const renderNotificationIcon = (type) => {
    switch (type) {
      case 'opportunity':
        return <Compass size={18} style={{ color: 'var(--secondary)' }} />;
      case 'compliance':
        return <ShieldCheck size={18} style={{ color: 'var(--success)' }} />;
      case 'score':
        return <TrendingUp size={18} style={{ color: 'var(--primary)' }} />;
      case 'action':
        return <Sparkles size={18} style={{ color: 'var(--warning)' }} />;
      default:
        return <Bell size={18} style={{ color: 'var(--text-muted)' }} />;
    }
  };

  // Helper to get action page and button text
  const getActionTarget = (type) => {
    switch (type) {
      case 'opportunity':
        return { tab: 'opportunities', label: 'View Opportunities' };
      case 'compliance':
        return { tab: 'compliance', label: 'Check Checklist' };
      case 'score':
        return { tab: 'dashboard', label: 'Go to Dashboard' };
      case 'action':
        return { tab: 'dashboard', label: 'View Action Steps' };
      default:
        return null;
    }
  };

  // Filter notifications based on tab
  const filteredNotifs = notifications.filter(n => {
    if (filterType === 'All') return true;
    return n.type.toLowerCase() === filterType.toLowerCase();
  });

  const filterTabs = [
    { id: 'All', name: 'All Feed' },
    { id: 'opportunity', name: 'Opportunities' },
    { id: 'compliance', name: 'Compliance' },
    { id: 'score', name: 'Ready Score' },
    { id: 'action', name: 'Recommended Actions' }
  ];

  return (
    <div>
      <div className="page-header">
        <div className="page-title">
          <h2>Notifications Center</h2>
          <p>Stay updated on new opportunities, compliance milestones, score changes, and critical actions.</p>
        </div>
        <button onClick={fetchNotifications} className="btn btn-secondary" style={{ padding: '0.5rem 0.75rem' }}>
          <RefreshCw size={16} className={loading ? 'spin-animation' : ''} />
        </button>
      </div>

      {/* Action Buttons Header */}
      {notifications.length > 0 && (
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginBottom: '1.5rem' }}>
          <button 
            onClick={handleMarkAllRead} 
            className="btn btn-secondary" 
            style={{ fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.25rem', padding: '0.5rem 0.75rem' }}
          >
            <Check size={14} />
            <span>Mark All as Read</span>
          </button>
          <button 
            onClick={handleClearAll} 
            className="btn btn-secondary" 
            style={{ fontSize: '0.8rem', color: 'var(--danger)', borderColor: 'rgba(220, 38, 38, 0.2)', display: 'flex', alignItems: 'center', gap: '0.25rem', padding: '0.5rem 0.75rem' }}
          >
            <Trash2 size={14} />
            <span>Clear All</span>
          </button>
        </div>
      )}

      {/* Filters Tab Bar */}
      <div className="compliance-tabs" style={{ marginBottom: '2rem', flexWrap: 'wrap', gap: '0.5rem' }}>
        {filterTabs.map((tab) => {
          const count = tab.id === 'All' 
            ? notifications.filter(n => !n.read).length
            : notifications.filter(n => n.type === tab.id && !n.read).length;

          return (
            <button
              key={tab.id}
              onClick={() => setFilterType(tab.id)}
              className={`btn ${filterType === tab.id ? 'btn-primary' : 'btn-secondary'}`}
              style={{ padding: '0.5rem 1rem', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}
            >
              <span>{tab.name}</span>
              {count > 0 && (
                <span style={{ 
                  background: 'var(--primary)', 
                  color: '#FFFFFF', 
                  fontSize: '0.65rem', 
                  padding: '0.05rem 0.35rem', 
                  borderRadius: '50px',
                  fontWeight: 'bold'
                }}>
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Notifications Listing */}
      {loading ? (
        <div style={{ display: 'grid', gap: '1rem' }}>
          {[1, 2, 3].map(i => (
            <GlassCard key={i} style={{ padding: '1rem 1.5rem', opacity: 0.6 }}>
              <div style={{ display: 'flex', gap: '1rem' }}>
                <div style={{ height: '30px', width: '30px', borderRadius: '50%', background: 'rgba(15, 23, 42, 0.05)', animation: 'pulse 1.5s infinite' }} />
                <div style={{ flex: 1 }}>
                  <div style={{ height: '15px', width: '150px', background: 'rgba(15, 23, 42, 0.05)', borderRadius: '4px', marginBottom: '0.5rem' }} />
                  <div style={{ height: '30px', width: '100%', background: 'rgba(15, 23, 42, 0.03)', borderRadius: '4px' }} />
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      ) : filteredNotifs.length === 0 ? (
        <GlassCard style={{ textAlign: 'center', padding: '4rem' }}>
          <Bell size={48} style={{ color: 'var(--text-muted)', marginBottom: '1.25rem', opacity: 0.5 }} />
          <h3>No notifications in this feed</h3>
          <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
            We'll notify you here when critical changes or matching milestones occur.
          </p>
        </GlassCard>
      ) : (
        <div style={{ display: 'grid', gap: '1rem', marginBottom: '3rem' }}>
          {filteredNotifs.map((notif) => {
            const action = getActionTarget(notif.type);
            
            return (
              <GlassCard 
                key={notif._id} 
                className={`notif-card-item ${notif.read ? 'read' : 'unread'}`}
                style={{ 
                  padding: '1.25rem 1.5rem', 
                  display: 'flex', 
                  gap: '1rem',
                  alignItems: 'flex-start',
                  borderLeft: notif.read ? '1px solid var(--card-border)' : '4px solid var(--primary)',
                  background: notif.read ? 'var(--card-bg)' : 'var(--background)',
                  transition: 'background 0.2s ease, border-left 0.2s ease'
                }}
              >
                {/* Type Icon indicator */}
                <div style={{ 
                  padding: '0.5rem', 
                  background: 'var(--background)', 
                  borderRadius: '8px', 
                  border: '1px solid var(--card-border)',
                  marginTop: '0.2rem'
                }}>
                  {renderNotificationIcon(notif.type)}
                </div>

                {/* Content body */}
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.25rem' }}>
                    <h4 style={{ margin: 0, fontSize: '1.05rem', fontWeight: notif.read ? 600 : 700 }}>
                      {notif.title}
                    </h4>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {new Date(notif.createdAt).toLocaleDateString()} &bull; {new Date(notif.createdAt).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>

                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', lineHeight: '1.4', margin: '0.25rem 0 0.75rem 0' }}>
                    {notif.message}
                  </p>

                  <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
                    {action && setActiveTab && (
                      <button 
                        onClick={() => {
                          handleMarkOneRead(notif._id);
                          setActiveTab(action.tab);
                        }}
                        className="btn btn-primary"
                        style={{ padding: '0.35rem 0.75rem', fontSize: '0.75rem', display: 'flex', gap: '0.25rem', alignItems: 'center' }}
                      >
                        <span>{action.label}</span>
                        <ArrowRight size={12} />
                      </button>
                    )}
                    
                    {!notif.read && (
                      <button 
                        onClick={() => handleMarkOneRead(notif._id)}
                        className="btn btn-secondary"
                        style={{ padding: '0.35rem 0.75rem', fontSize: '0.75rem', display: 'flex', gap: '0.25rem', alignItems: 'center' }}
                      >
                        <Check size={12} />
                        <span>Mark as Read</span>
                      </button>
                    )}
                  </div>
                </div>
              </GlassCard>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Notifications;
