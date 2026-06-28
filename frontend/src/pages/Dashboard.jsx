import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import GlassCard from '../components/GlassCard';
import { 
  Award, ShieldCheck, Map, Zap, ArrowRight, TrendingUp, 
  Activity, Calendar, CircleDollarSign, Users, Globe, Clock, CheckCircle,
  Compass
} from 'lucide-react';

const Dashboard = ({ setActiveTab }) => {
  const { user, getAuthHeaders, API_BASE } = useAuth();
  
  const [analytics, setAnalytics] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [reminders, setReminders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      // Fetch analytics
      const analyticsRes = await fetch(`${API_BASE}/dashboard/analytics`, { headers: getAuthHeaders() });
      const analyticsData = await analyticsRes.json();
      
      // Fetch engine recommendations
      const recsRes = await fetch(`${API_BASE}/recommendations`, { headers: getAuthHeaders() });
      const recsData = await recsRes.json();

      // Fetch CRM contacts
      const crmRes = await fetch(`${API_BASE}/crm`, { headers: getAuthHeaders() });
      const crmData = crmRes.ok ? await crmRes.json() : [];

      if (analyticsRes.ok && recsRes.ok) {
        setAnalytics(analyticsData);
        setRecommendations(recsData);

        // Aggregate active reminders
        const allReminders = [];
        crmData.forEach(contact => {
          if (contact.reminders) {
            contact.reminders.forEach(rem => {
              if (!rem.completed) {
                allReminders.push({
                  ...rem,
                  contactName: contact.name
                });
              }
            });
          }
        });
        setReminders(allReminders.slice(0, 3)); // show top 3
      }
    } catch (err) {
      console.error('Error fetching dashboard analytics:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [user]);

  // Helper to color codes for category scores
  const getCategoryColor = (score) => {
    if (score >= 16) return 'var(--success)';
    if (score >= 10) return 'var(--warning)';
    return '#F87171'; // Red-400
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'High': return '#EF4444'; // Red
      case 'Medium': return '#F59E0B'; // Amber
      default: return '#10B981'; // Green
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'grid', gap: '2rem', padding: '1rem' }}>
        <div style={{ height: '40px', width: '200px', background: 'rgba(15, 23, 42, 0.05)', borderRadius: '4px', animation: 'pulse 1.5s infinite' }} />
        
        {/* Metric Cards Skeleton */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.5rem' }}>
          {[1, 2, 3, 4].map(i => (
            <GlassCard key={i} style={{ height: '80px', opacity: 0.6, animation: 'pulse 1.5s infinite' }} />
          ))}
        </div>

        {/* Dashboard Grid Skeleton */}
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
          <GlassCard style={{ height: '400px', opacity: 0.6 }} />
          <GlassCard style={{ height: '400px', opacity: 0.6 }} />
        </div>
      </div>
    );
  }

  // Fallbacks if data is missing
  const activeAnalytics = analytics || {
    readinessScore: 35,
    categoryBreakdown: {
      legalCompliance: { score: 10, max: 20 },
      productDev: { score: 8, max: 20 },
      customerValidation: { score: 6, max: 20 },
      fundingReadiness: { score: 5, max: 20 },
      growthMarketing: { score: 6, max: 20 }
    },
    complianceCompletion: 33,
    roadmapProgress: 0,
    opportunitiesSaved: 0,
    opportunitiesApplied: 0,
    scoreTrend: [
      { week: 'Week 1', score: 15 },
      { week: 'Week 2', score: 25 },
      { week: 'Week 3', score: 30 },
      { week: 'Week 4', score: 35 }
    ],
    recommendations: ['Update profile to calculate score']
  };

  // Readiness Gauge calculations
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (activeAnalytics.readinessScore / 100) * circumference;

  return (
    <div>
      <div className="page-header">
        <div className="page-title">
          <h2>Dashboard</h2>
          <p>Welcome back, founder. Here is your startup operating command center.</p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button onClick={() => setActiveTab('copilot')} className="btn btn-primary" style={{ display: 'flex', gap: '0.35rem', alignItems: 'center' }}>
            <Zap size={16} />
            <span>Consult AI Copilot</span>
          </button>
        </div>
      </div>

      {/* KPI Metrics Strip */}
      <div className="stats-strip" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        <GlassCard className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(99, 102, 241, 0.1)', color: 'var(--primary)' }}>
            <Award size={22} />
          </div>
          <div className="stat-info">
            <h4>Ready Score</h4>
            <p>{activeAnalytics.readinessScore}/100</p>
          </div>
        </GlassCard>

        <GlassCard className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(16, 185, 129, 0.1)', color: 'var(--success)' }}>
            <ShieldCheck size={22} />
          </div>
          <div className="stat-info">
            <h4>Compliance Done</h4>
            <p>{activeAnalytics.complianceCompletion}%</p>
          </div>
        </GlassCard>

        <GlassCard className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(139, 92, 246, 0.1)', color: 'var(--secondary)' }}>
            <Map size={22} />
          </div>
          <div className="stat-info">
            <h4>Roadmap Done</h4>
            <p>{activeAnalytics.roadmapProgress}%</p>
          </div>
        </GlassCard>

        <GlassCard className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(245, 158, 11, 0.1)', color: 'var(--warning)' }}>
            <Compass size={22} />
          </div>
          <div className="stat-info">
            <h4>Grants Saved</h4>
            <p>{activeAnalytics.opportunitiesSaved} Bookmarked</p>
          </div>
        </GlassCard>
      </div>

      {/* Dashboard Primary Grid Layout */}
      <div className="dashboard-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '2rem' }}>
        
        {/* Left Side: Score Widget & Action Engine */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          {/* Startup Readiness score Breakdown Widget */}
          <GlassCard style={{ position: 'relative', overflow: 'hidden' }}>
            
            <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <TrendingUp size={20} style={{ color: 'var(--primary)' }} />
              <span>Startup Readiness Index</span>
            </h3>

            <div style={{ display: 'flex', alignItems: 'center', gap: '2rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
              {/* Circular score gauge */}
              <div style={{ position: 'relative', width: '120px', height: '120px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                <svg width="120" height="120" viewBox="0 0 120 120" style={{ transform: 'rotate(-90deg)' }}>
                  <circle cx="60" cy="60" r="50" fill="transparent" stroke="var(--bg-darker)" strokeWidth="8" />
                  <circle 
                    cx="60" cy="60" r="50" 
                    fill="transparent" 
                    stroke="var(--primary)" 
                    strokeWidth="8" 
                    strokeDasharray={circumference} 
                    strokeDashoffset={strokeDashoffset}
                    strokeLinecap="round"
                    style={{ transition: 'stroke-dashoffset 1s ease-out' }}
                  />
                </svg>
                <div style={{ position: 'absolute', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <span style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)' }}>{activeAnalytics.readinessScore}</span>
                  <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Index Rating</span>
                </div>
              </div>

              {/* Venture Briefing */}
              <div style={{ flex: 1 }}>
                <h4 style={{ margin: 0, fontSize: '1.2rem' }}>{user?.startupName || 'Your Venture'}</h4>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', margin: '0.25rem 0' }}>{user?.industry} &bull; {user?.state} Region</p>
                <div style={{ marginTop: '0.5rem' }}>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase' }}>Operational Stage</span>
                  <span style={{ fontSize: '0.95rem', color: 'var(--secondary)', fontWeight: 700 }}>{user?.startupStage} Stage</span>
                </div>
              </div>
            </div>

            {/* Score Categories Board */}
            <div style={{ display: 'grid', gap: '0.75rem', borderTop: '1px solid var(--card-border)', paddingTop: '1.25rem' }}>
              <h4 style={{ margin: '0 0 0.5rem 0', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Category Breakdown (Max 20 each)</h4>
              
              {/* Category Rows */}
              {[
                { label: 'Legal & Compliance', key: 'legalCompliance' },
                { label: 'Product Development', key: 'productDev' },
                { label: 'Customer Validation', key: 'customerValidation' },
                { label: 'Funding Readiness', key: 'fundingReadiness' },
                { label: 'Growth & Marketing', key: 'growthMarketing' }
              ].map(cat => {
                const breakdown = activeAnalytics.categoryBreakdown?.[cat.key] || { score: 0, max: 20 };
                const pct = (breakdown.score / breakdown.max) * 100;
                
                return (
                  <div key={cat.key} style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
                      <span style={{ color: 'var(--text-secondary)' }}>{cat.label}</span>
                      <span style={{ fontWeight: 600, color: getCategoryColor(breakdown.score) }}>{breakdown.score}/{breakdown.max}</span>
                    </div>
                    <div className="progress-bar-track" style={{ height: '6px' }}>
                      <div 
                        className="progress-bar-fill" 
                        style={{ 
                          width: `${pct}%`, 
                          height: '100%', 
                          background: getCategoryColor(breakdown.score),
                          borderRadius: '10px'
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Micro-Recommendations */}
            {activeAnalytics.recommendations && activeAnalytics.recommendations.length > 0 && (
              <div style={{ marginTop: '1.5rem', background: 'var(--background)', border: '1px solid var(--card-border)', padding: '0.75rem 1rem', borderRadius: '8px' }}>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase', marginBottom: '0.25rem' }}>Suggested score optimizations</span>
                <ul style={{ margin: 0, paddingLeft: '1rem', fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                  {activeAnalytics.recommendations.map((rec, idx) => (
                    <li key={idx}>{rec}</li>
                  ))}
                </ul>
              </div>
            )}
          </GlassCard>

          {/* Personalized Action Engine */}
          <GlassCard>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
              <Activity size={20} style={{ color: 'var(--primary)' }} />
              <h3 style={{ fontSize: '1.2rem', margin: 0 }}>Personalized Action Engine</h3>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {recommendations.slice(0, 3).map((rec) => (
                <GlassCard 
                  key={rec.id} 
                  style={{ 
                    padding: '1rem', 
                    background: 'var(--background)',
                    border: '1px solid var(--card-border)',
                    borderLeft: `3px solid ${getPriorityColor(rec.priority)}`,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.75rem'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
                    <div>
                      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginBottom: '0.25rem' }}>
                        <span 
                          style={{ 
                            fontSize: '0.65rem', 
                            padding: '0.1rem 0.35rem', 
                            borderRadius: '4px',
                            background: `${getPriorityColor(rec.priority)}22`,
                            color: getPriorityColor(rec.priority),
                            fontWeight: 700
                          }}
                        >
                          {rec.priority} Priority
                        </span>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.15rem' }}>
                          <Clock size={12} />
                          <span>{rec.estimatedTime}</span>
                        </span>
                      </div>
                      <h4 style={{ margin: 0, fontSize: '0.98rem' }}>{rec.title}</h4>
                    </div>
                  </div>

                  <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
                    {rec.description}
                  </p>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.25rem', borderTop: '1px dashed var(--card-border)', paddingTop: '0.5rem' }}>
                    <div style={{ display: 'flex', gap: '0.25rem', flexWrap: 'wrap' }}>
                      {rec.benefits?.slice(0, 2).map((b, i) => (
                        <span key={i} style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.15rem' }}>
                          <CheckCircle size={10} style={{ color: 'var(--success)' }} />
                          <span>{b}</span>
                        </span>
                      ))}
                    </div>
                    <button 
                      onClick={() => setActiveTab(rec.actionTab)}
                      className="btn btn-secondary"
                      style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem', display: 'flex', gap: '0.15rem', alignItems: 'center' }}
                    >
                      <span>{rec.buttonText || 'Start Now'}</span>
                      <ArrowRight size={10} />
                    </button>
                  </div>
                </GlassCard>
              ))}
            </div>
          </GlassCard>

        </div>

        {/* Right Side: Charts & Quick links */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          {/* Readiness Trend Chart Card */}
          <GlassCard>
            <h3 style={{ fontSize: '1.15rem', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <TrendingUp size={18} style={{ color: 'var(--secondary)' }} />
              <span>Readiness score Trend</span>
            </h3>

            {/* Custom SVG Trend Line Chart */}
            <div style={{ width: '100%', height: '180px', position: 'relative', marginTop: '1rem', marginBottom: '1rem' }}>
              {/* SVG Line Graph */}
              <svg width="100%" height="100%" viewBox="0 0 300 120" style={{ overflow: 'visible' }}>
                {/* Grids */}
                {[0, 30, 60, 90].map(y => (
                  <line key={y} x1="0" y1={y} x2="300" y2={y} stroke="rgba(15, 23, 42, 0.06)" strokeWidth="1" />
                ))}
                
                {/* Flat Fill under the line (no gradient) */}
                <path
                  d={`M 10,120 L 10,${120 - activeAnalytics.scoreTrend[0].score} L 100,${120 - activeAnalytics.scoreTrend[1].score} L 190,${120 - activeAnalytics.scoreTrend[2].score} L 280,${120 - activeAnalytics.scoreTrend[3].score} L 280,120 Z`}
                  fill="var(--primary)"
                  opacity="0.05"
                />

                {/* Trend line */}
                <path
                  d={`M 10,${120 - activeAnalytics.scoreTrend[0].score} L 100,${120 - activeAnalytics.scoreTrend[1].score} L 190,${120 - activeAnalytics.scoreTrend[2].score} L 280,${120 - activeAnalytics.scoreTrend[3].score}`}
                  fill="none"
                  stroke="var(--primary)"
                  strokeWidth="3"
                  strokeLinecap="round"
                />

                {/* Data point dots */}
                {activeAnalytics.scoreTrend.map((pt, idx) => {
                  const x = 10 + idx * 90;
                  const y = 120 - pt.score;
                  return (
                    <g key={idx}>
                      <circle cx={x} cy={y} r="5" fill="var(--primary)" stroke="#FFFFFF" strokeWidth="2" />
                      <text x={x} y={y - 10} fontSize="8" fill="var(--text-secondary)" textAnchor="middle" fontWeight="bold">
                        {pt.score}%
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* X Axis Labels */}
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0 0.5rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              {activeAnalytics.scoreTrend.map((pt, i) => (
                <span key={i}>{pt.week}</span>
              ))}
            </div>

            <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: '1rem', lineHeight: '1.4' }}>
              The index updates as you check compliance and roadmap items. High values unlock higher match visibility scores.
            </p>
          </GlassCard>

          {/* CRM Reminders Panel */}
          {reminders.length > 0 && (
            <GlassCard style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', borderLeft: '3px solid var(--warning)' }}>
              <h3 style={{ fontSize: '1.15rem', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Clock size={16} style={{ color: 'var(--warning)' }} />
                <span>Upcoming CRM Reminders</span>
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {reminders.map((rem, idx) => (
                  <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.85rem', padding: '0.5rem 0.75rem', background: 'var(--background)', border: '1px solid var(--card-border)', borderRadius: '6px' }}>
                    <div>
                      <span style={{ fontWeight: 700, display: 'block' }}>{rem.title}</span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Contact: {rem.contactName}</span>
                    </div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {new Date(rem.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                    </span>
                  </div>
                ))}
              </div>
            </GlassCard>
          )}

          {/* Quick Actions Panel */}
          <GlassCard style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <h3 style={{ fontSize: '1.15rem', margin: 0 }}>Operating Modules</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', lineHeight: '1.4', margin: 0 }}>
              Quickly jump into active workspace nodes to perform checks and update demographics parameters.
            </p>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <button onClick={() => setActiveTab('opportunities')} className="btn btn-secondary" style={{ justifyContent: 'space-between', padding: '0.75rem 1rem' }}>
                <span style={{ fontSize: '0.85rem' }}>Opportunities Center</span>
                <ArrowRight size={14} style={{ color: 'var(--primary)' }} />
              </button>
              <button onClick={() => setActiveTab('compliance')} className="btn btn-secondary" style={{ justifyContent: 'space-between', padding: '0.75rem 1rem' }}>
                <span style={{ fontSize: '0.85rem' }}>Check Compliance Checklist</span>
                <ArrowRight size={14} style={{ color: 'var(--primary)' }} />
              </button>
              <button onClick={() => setActiveTab('roadmap')} className="btn btn-secondary" style={{ justifyContent: 'space-between', padding: '0.75rem 1rem' }}>
                <span style={{ fontSize: '0.85rem' }}>Strategic Roadmap Tasks</span>
                <ArrowRight size={14} style={{ color: 'var(--primary)' }} />
              </button>
              <button onClick={() => setActiveTab('notifications')} className="btn btn-secondary" style={{ justifyContent: 'space-between', padding: '0.75rem 1rem' }}>
                <span style={{ fontSize: '0.85rem' }}>Notification Alerts Feed</span>
                <ArrowRight size={14} style={{ color: 'var(--primary)' }} />
              </button>
            </div>
          </GlassCard>

          {/* Resource Library teaser */}
          <GlassCard style={{ borderColor: 'rgba(99, 102, 241, 0.2)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
              <Activity size={18} style={{ color: 'var(--secondary)' }} />
              <h3 style={{ fontSize: '1.1rem', margin: 0 }}>Copilot Pitch Audit</h3>
            </div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', lineHeight: '1.4', marginBottom: '1rem' }}>
              Consult our AI Copilot Advisor node to review your investor pitch templates, cap tables, or financial models.
            </p>
            <button onClick={() => setActiveTab('copilot')} className="btn btn-primary" style={{ width: '100%', fontSize: '0.85rem' }}>
              Start Pitch Audit
            </button>
          </GlassCard>

        </div>
      </div>
    </div>
  );
};

export default Dashboard;
