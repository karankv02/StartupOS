import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import GlassCard from '../components/GlassCard';
import { Check, ShieldCheck, AlertCircle, Clock, RefreshCw } from 'lucide-react';

const Compliance = () => {
  const { getAuthHeaders, API_BASE, user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('Idea'); // Stage tabs: Idea, MVP, Growth

  const fetchCompliance = async () => {
    try {
      const res = await fetch(`${API_BASE}/compliance`, {
        headers: getAuthHeaders()
      });
      const data = await res.json();
      if (res.ok) {
        setItems(data);
      }
    } catch (err) {
      console.error('Error fetching compliance list:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompliance();
  }, []);

  const handleToggle = async (itemId) => {
    // Optimistic toggle local state
    setItems(prevItems =>
      prevItems.map(item =>
        item._id === itemId
          ? { ...item, completed: !item.completed, completedAt: !item.completed ? new Date() : null }
          : item
      )
    );

    try {
      const res = await fetch(`${API_BASE}/compliance/toggle`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ itemId })
      });
      if (!res.ok) {
        // Rollback on error
        fetchCompliance();
      }
    } catch (err) {
      console.error('Error toggling compliance item:', err);
      fetchCompliance();
    }
  };

  // Calculate days since registration
  const getDaysSinceRegistration = () => {
    if (!user) return 12;
    const mockCreated = user.createdAt ? new Date(user.createdAt) : new Date(Date.now() - 1000 * 60 * 60 * 24 * 12);
    return Math.max(1, Math.floor((new Date() - mockCreated) / (1000 * 60 * 60 * 24)));
  };

  // Calculate stats
  const total = items.length;
  const completed = items.filter(i => i.completed).length;
  const overallPercentage = total > 0 ? Math.round((completed / total) * 100) : 0;

  // Filter items by stage category tab
  const stageItems = items.filter(i => i.stage.toLowerCase() === activeTab.toLowerCase());
  const stageCompleted = stageItems.filter(i => i.completed).length;
  const stagePercentage = stageItems.length > 0 ? Math.round((stageCompleted / stageItems.length) * 100) : 0;

  // Deadline calculator
  const getDeadlineStatus = (item) => {
    if (item.completed) return { text: 'Complied', type: 'success' };
    
    const daysActive = getDaysSinceRegistration();
    const daysLeft = item.deadlineDays - daysActive;
    
    if (daysLeft < 0) {
      return { text: `Overdue by ${Math.abs(daysLeft)} days`, type: 'danger' };
    } else if (daysLeft <= 7) {
      return { text: `${daysLeft} days remaining`, type: 'warning' };
    } else {
      return { text: `Due in ${daysLeft} days`, type: 'info' };
    }
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-title">
          <h2>Compliance & Regulations Tracker</h2>
          <p>Stay audit-ready by checking off structural, tax, and corporation milestones required in India.</p>
        </div>
        <button onClick={fetchCompliance} className="btn btn-secondary" style={{ padding: '0.5rem 0.75rem' }}>
          <RefreshCw size={16} className={loading ? 'spin-animation' : ''} />
        </button>
      </div>

      {/* Progress Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
        <GlassCard>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <h4 style={{ color: 'var(--text-secondary)' }}>Overall Indian Regulation Compliance</h4>
            <span style={{ fontSize: '1.15rem', color: 'var(--primary)', fontWeight: 700 }}>{overallPercentage}% Completed</span>
          </div>
          <div className="progress-bar-track">
            <div className="progress-bar-fill" style={{ width: `${overallPercentage}%` }}></div>
          </div>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
            Checks include DPIIT registration, MCA filings, and GST assessments.
          </p>
        </GlassCard>

        <GlassCard>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <h4 style={{ color: 'var(--text-secondary)' }}>Stage-Specific Progress: {activeTab} Stage</h4>
            <span style={{ fontSize: '1.15rem', color: 'var(--primary)', fontWeight: 700 }}>{stagePercentage}% Completed</span>
          </div>
          <div className="progress-bar-track">
            <div className="progress-bar-fill" style={{ width: `${stagePercentage}%` }}></div>
          </div>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
            Focused checkpoints for your current operational environment.
          </p>
        </GlassCard>
      </div>

      {/* Navigation tabs for stages */}
      <div className="compliance-tabs">
        {['Idea', 'MVP', 'Growth'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`btn ${activeTab === tab ? 'btn-primary' : 'btn-secondary'}`}
            style={{ padding: '0.5rem 1.25rem', fontSize: '0.875rem' }}
          >
            <span>{tab} Stage Checklist</span>
            {user?.startupStage === tab && (
              <span className="badge badge-eligible" style={{ fontSize: '0.55rem', marginLeft: '0.25rem', padding: '0.05rem 0.3rem' }}>Active</span>
            )}
          </button>
        ))}
      </div>

      {/* Compliance items checklist */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
          <RefreshCw size={24} className="spin-animation" style={{ marginBottom: '1rem' }} />
          <p>Configuring regulatory parameters...</p>
        </div>
      ) : stageItems.length === 0 ? (
        <GlassCard style={{ textAlign: 'center', padding: '3rem' }}>
          <ShieldCheck size={36} style={{ color: 'var(--success)', marginBottom: '1rem' }} />
          <h3>No compliance actions defined for this stage</h3>
        </GlassCard>
      ) : (
        <div>
          {stageItems.map((item) => {
            const dl = getDeadlineStatus(item);
            return (
              <div key={item._id} className={`comp-item ${item.completed ? 'completed' : ''}`}>
                <div 
                  className={`comp-checkbox ${item.completed ? 'checked' : ''}`}
                  onClick={() => handleToggle(item._id)}
                >
                  {item.completed && <Check size={14} strokeWidth={3} />}
                </div>

                <div className="comp-info">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.25rem' }}>
                    <h4 style={{ margin: 0 }}>{item.title}</h4>
                    
                    {/* Deadline Reminder Pills */}
                    <span 
                      className="badge" 
                      style={{ 
                        fontSize: '0.7rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.25rem',
                        backgroundColor: dl.type === 'success' ? 'var(--success-bg)' : dl.type === 'danger' ? 'var(--danger-bg)' : dl.type === 'warning' ? 'var(--warning-bg)' : 'rgba(255,255,255,0.03)',
                        color: dl.type === 'success' ? 'var(--success)' : dl.type === 'danger' ? 'var(--danger)' : dl.type === 'warning' ? 'var(--warning)' : 'var(--text-secondary)',
                        borderColor: dl.type === 'success' ? 'rgba(16, 185, 129, 0.2)' : dl.type === 'danger' ? 'rgba(239, 68, 68, 0.2)' : dl.type === 'warning' ? 'rgba(245, 158, 11, 0.2)' : 'var(--card-border)'
                      }}
                    >
                      {dl.type === 'danger' ? <AlertCircle size={10} /> : <Clock size={10} />}
                      <span>{dl.text}</span>
                    </span>
                  </div>
                  
                  <p>{item.description}</p>
                  
                  <div className="comp-meta">
                    <span>AUTHORITY: <strong>{item.authority || 'N/A'}</strong></span>
                    <span>TIMEFRAME: <strong>Within {item.deadlineDays} Days</strong></span>
                    {item.completed && item.completedAt && (
                      <span style={{ color: 'var(--success)' }}>
                        COMPLIED ON: {new Date(item.completedAt).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Compliance;
