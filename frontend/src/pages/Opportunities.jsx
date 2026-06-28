import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import GlassCard from '../components/GlassCard';
import { 
  Compass, Search, Bookmark, BookmarkCheck, ExternalLink, 
  ArrowUpDown, CheckCircle, HelpCircle, AlertTriangle, RefreshCw,
  Gift, Tag, Award, Check, Globe, Building, Users
} from 'lucide-react';

const Opportunities = () => {
  const { getAuthHeaders, API_BASE, user } = useAuth();
  const [opportunities, setOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Controls
  const [activeTab, setActiveTab] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('relevance');

  const categories = [
    { id: 'All', name: 'All Opportunities' },
    { id: 'Government Grant', name: 'Grants' },
    { id: 'Accelerator', name: 'Accelerators' },
    { id: 'Incubator', name: 'Incubators' },
    { id: 'Corporate Startup Program', name: 'Corporate' },
    { id: 'Startup Competition', name: 'Competitions' }
  ];

  const fetchOpportunities = async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams({
        sortBy,
        category: activeTab,
        search: searchQuery
      });
      const res = await fetch(`${API_BASE}/opportunities?${queryParams.toString()}`, {
        headers: getAuthHeaders()
      });
      if (res.ok) {
        const data = await res.json();
        setOpportunities(data);
      }
    } catch (err) {
      console.error('Error fetching opportunities:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOpportunities();
  }, [activeTab, sortBy]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchOpportunities();
  };

  const handleSaveToggle = async (opId) => {
    // Optimistic local state update
    setOpportunities(prev => 
      prev.map(op => op._id === opId ? { ...op, saved: !op.saved } : op)
    );

    try {
      await fetch(`${API_BASE}/opportunities/${opId}/save`, {
        method: 'POST',
        headers: getAuthHeaders()
      });
    } catch (err) {
      console.error('Error saving opportunity:', err);
      fetchOpportunities();
    }
  };

  const handleApply = async (opId, link) => {
    // Optimistic update
    setOpportunities(prev => 
      prev.map(op => op._id === opId ? { ...op, applied: true } : op)
    );

    try {
      await fetch(`${API_BASE}/opportunities/${opId}/apply`, {
        method: 'POST',
        headers: getAuthHeaders()
      });
      if (link) {
        window.open(link, '_blank');
      }
    } catch (err) {
      console.error('Error marking opportunity applied:', err);
      fetchOpportunities();
    }
  };

  // Helper to render eligibility badge
  const renderEligibilityBadge = (status) => {
    switch (status) {
      case 'Eligible':
        return (
          <span className="badge badge-eligible" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', padding: '0.25rem 0.5rem' }}>
            <CheckCircle size={12} />
            <span>Eligible</span>
          </span>
        );
      case 'Possibly Eligible':
        return (
          <span className="badge" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', padding: '0.25rem 0.5rem', background: 'rgba(245, 158, 11, 0.15)', color: '#FBBF24', borderColor: 'rgba(245, 158, 11, 0.3)' }}>
            <HelpCircle size={12} />
            <span>Possibly Eligible</span>
          </span>
        );
      case 'Not Eligible':
        return (
          <span className="badge" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', padding: '0.25rem 0.5rem', background: 'rgba(239, 68, 68, 0.15)', color: '#FCA5A5', borderColor: 'rgba(239, 68, 68, 0.3)' }}>
            <AlertTriangle size={12} />
            <span>Not Eligible</span>
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-title">
          <h2>Opportunity Monitoring Center</h2>
          <p>Discover government grants, accelerators, and incubation programs matched specifically to your startup demographics.</p>
        </div>
        <button onClick={fetchOpportunities} className="btn btn-secondary" style={{ padding: '0.5rem 0.75rem' }}>
          <RefreshCw size={16} className={loading ? 'spin-animation' : ''} />
        </button>
      </div>

      {/* Controls Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '2rem' }}>
        {/* Search */}
        <form onSubmit={handleSearchSubmit} style={{ flex: '1', minWidth: '280px', maxWidth: '400px', display: 'flex', gap: '0.5rem' }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <Search size={16} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              type="text"
              placeholder="Search programs or providers..."
              className="input-control"
              style={{ paddingLeft: '2.5rem' }}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-secondary" style={{ padding: '0 1rem' }}>Search</button>
        </form>

        {/* Sort */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <ArrowUpDown size={16} style={{ color: 'var(--text-muted)' }} />
          <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Sort By:</span>
          <select 
            className="input-control" 
            style={{ width: '160px', padding: '0.35rem 0.5rem' }}
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="relevance">Relevance Match</option>
            <option value="deadline">Application Deadline</option>
            <option value="fundingAmount">Funding Amount</option>
          </select>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="compliance-tabs" style={{ marginBottom: '2rem', flexWrap: 'wrap', gap: '0.5rem' }}>
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveTab(cat.id)}
            className={`btn ${activeTab === cat.id ? 'btn-primary' : 'btn-secondary'}`}
            style={{ padding: '0.5rem 1rem', fontSize: '0.8rem' }}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Opportunities Feed */}
      {loading ? (
        <div style={{ display: 'grid', gap: '1.5rem' }}>
          {[1, 2, 3].map(i => (
            <GlassCard key={i} style={{ padding: '1.5rem', opacity: 0.6 }}>
              <div style={{ height: '20px', width: '250px', background: 'rgba(15, 23, 42, 0.05)', borderRadius: '4px', marginBottom: '1rem', animation: 'pulse 1.5s infinite' }} />
              <div style={{ height: '40px', width: '100%', background: 'rgba(15, 23, 42, 0.03)', borderRadius: '4px', marginBottom: '1rem', animation: 'pulse 1.5s infinite' }} />
              <div style={{ display: 'flex', gap: '1rem' }}>
                <div style={{ height: '15px', width: '100px', background: 'rgba(15, 23, 42, 0.03)', borderRadius: '4px' }} />
                <div style={{ height: '15px', width: '100px', background: 'rgba(15, 23, 42, 0.03)', borderRadius: '4px' }} />
              </div>
            </GlassCard>
          ))}
        </div>
      ) : opportunities.length === 0 ? (
        <GlassCard style={{ textAlign: 'center', padding: '4rem' }}>
          <Compass size={48} style={{ color: 'var(--text-muted)', marginBottom: '1.25rem', opacity: 0.5 }} />
          <h3>No matching opportunities found</h3>
          <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
            Try adjusting your search filters or update your settings profile parameters.
          </p>
        </GlassCard>
      ) : (
        <div style={{ display: 'grid', gap: '1.5rem', marginBottom: '3rem' }}>
          {opportunities.map((op) => (
            <GlassCard 
              key={op._id} 
              style={{ 
                padding: '1.5rem', 
                borderLeft: op.eligibilityMatch?.status === 'Eligible' ? '4px solid var(--success)' : op.eligibilityMatch?.status === 'Possibly Eligible' ? '4px solid #F59E0B' : '4px solid #EF4444',
                transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                position: 'relative'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '0.75rem' }}>
                <div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--primary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    {(op.opportunityType || op.type)} &bull; {op.organization}
                  </span>
                  <h3 style={{ margin: '0.25rem 0 0.5rem 0', fontSize: '1.25rem' }}>{op.title || op.name}</h3>
                  
                  {/* Target Stage & Industry Tags */}
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '0.75rem' }}>
                    {op.industryFocus && op.industryFocus.length > 0 && op.industryFocus.map((ind, idx) => (
                      <span key={idx} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.2rem', fontSize: '0.7rem', background: 'var(--background)', color: 'var(--text-secondary)', border: '1px solid var(--card-border)', padding: '0.15rem 0.4rem', borderRadius: '4px' }}>
                        <Tag size={10} />
                        {ind}
                      </span>
                    ))}
                    {op.startupStages && op.startupStages.length > 0 && op.startupStages.map((stage, idx) => (
                      <span key={idx} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.2rem', fontSize: '0.7rem', background: 'var(--background)', color: 'var(--text-secondary)', border: '1px solid var(--card-border)', padding: '0.15rem 0.4rem', borderRadius: '4px' }}>
                        <Award size={10} />
                        {stage}
                      </span>
                    ))}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  {renderEligibilityBadge(op.eligibilityMatch?.status)}
                  <button 
                    onClick={() => handleSaveToggle(op._id)}
                    className="btn btn-secondary" 
                    style={{ padding: '0.4rem', borderRadius: '8px' }}
                    title={op.saved ? 'Remove bookmark' : 'Bookmark opportunity'}
                  >
                    {op.saved ? (
                      <BookmarkCheck size={16} style={{ color: 'var(--primary)' }} />
                    ) : (
                      <Bookmark size={16} style={{ color: 'var(--text-muted)' }} />
                    )}
                  </button>
                </div>
              </div>

              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: '1.5', marginBottom: '1.25rem' }}>
                {op.description}
              </p>

              {/* Requirements Checklist */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.6rem', marginTop: '0.5rem', marginBottom: '1.25rem', padding: '0.75rem 1rem', background: 'var(--background)', border: '1px solid var(--card-border)', borderRadius: '8px' }}>
                <div style={{ fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.4rem', color: (op.requiresDPIIT && !user?.dpiitRecognized) ? 'var(--danger)' : 'var(--text-secondary)' }}>
                  {op.requiresDPIIT ? (
                    user?.dpiitRecognized ? <CheckCircle size={14} style={{ color: 'var(--success)' }} /> : <AlertTriangle size={14} style={{ color: 'var(--danger)' }} />
                  ) : <Check size={14} style={{ color: 'var(--text-muted)' }} />}
                  <span>DPIIT Recognition: {op.requiresDPIIT ? 'Required' : 'Not Required'}</span>
                </div>
                
                <div style={{ fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.4rem', color: (op.requiresIncubator && !user?.isIncubated) ? 'var(--danger)' : 'var(--text-secondary)' }}>
                  {op.requiresIncubator ? (
                    user?.isIncubated ? <CheckCircle size={14} style={{ color: 'var(--success)' }} /> : <AlertTriangle size={14} style={{ color: 'var(--danger)' }} />
                  ) : <Check size={14} style={{ color: 'var(--text-muted)' }} />}
                  <span>Incubation: {op.requiresIncubator ? 'Required' : 'Not Required'}</span>
                </div>
                
                {op.minimumTeamSize > 0 && (
                  <div style={{ fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.4rem', color: (user?.teamSize || 1) < op.minimumTeamSize ? 'var(--danger)' : 'var(--text-secondary)' }}>
                    {(user?.teamSize || 1) >= op.minimumTeamSize ? <CheckCircle size={14} style={{ color: 'var(--success)' }} /> : <AlertTriangle size={14} style={{ color: 'var(--danger)' }} />}
                    <span>Team Size: Min {op.minimumTeamSize} (Current: {user?.teamSize || 1})</span>
                  </div>
                )}
                
                {op.minimumRevenue > 0 && (
                  <div style={{ fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.4rem', color: (user?.monthlyRevenue || 0) < op.minimumRevenue ? 'var(--danger)' : 'var(--text-secondary)' }}>
                    {(user?.monthlyRevenue || 0) >= op.minimumRevenue ? <CheckCircle size={14} style={{ color: 'var(--success)' }} /> : <AlertTriangle size={14} style={{ color: 'var(--danger)' }} />}
                    <span>Revenue: Min ₹{op.minimumRevenue.toLocaleString()} (Current: ₹{(user?.monthlyRevenue || 0).toLocaleString()})</span>
                  </div>
                )}
                
                {op.maximumStartupAge > 0 && (
                  <div style={{ fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.4rem', color: ((user?.startupAge || 0)/12) > op.maximumStartupAge ? 'var(--danger)' : 'var(--text-secondary)' }}>
                    {((user?.startupAge || 0)/12) <= op.maximumStartupAge ? <CheckCircle size={14} style={{ color: 'var(--success)' }} /> : <AlertTriangle size={14} style={{ color: 'var(--danger)' }} />}
                    <span>Startup Age: Max {op.maximumStartupAge} Yrs (Current: {((user?.startupAge || 0)/12).toFixed(1)} Yrs)</span>
                  </div>
                )}

                {op.state && op.state !== 'National' && (
                  <div style={{ fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.4rem', color: user?.state && user.state !== op.state ? 'var(--danger)' : 'var(--text-secondary)' }}>
                    {!user?.state || user.state === op.state ? <CheckCircle size={14} style={{ color: 'var(--success)' }} /> : <AlertTriangle size={14} style={{ color: 'var(--danger)' }} />}
                    <span>State Scope: {op.state} (Current: {user?.state || 'Not set'})</span>
                  </div>
                )}
              </div>

              {/* Eligibility Summary note */}
              {op.eligibilitySummary && (
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontStyle: 'italic', marginBottom: '1.25rem', borderLeft: '2px solid var(--primary)', paddingLeft: '0.75rem' }}>
                  <strong>Eligibility Note:</strong> {op.eligibilitySummary}
                </p>
              )}

              {/* Program Benefits list */}
              {op.benefits && op.benefits.length > 0 && (
                <div style={{ marginBottom: '1.25rem' }}>
                  <h4 style={{ fontSize: '0.85rem', color: 'var(--text-primary)', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                    <Gift size={14} style={{ color: 'var(--secondary)' }} />
                    <span>Program Benefits</span>
                  </h4>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '0.4rem' }}>
                    {op.benefits.map((benefit, idx) => (
                      <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.4rem', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        <span style={{ color: 'var(--success)', marginTop: '0.1rem' }}>&bull;</span>
                        <span>{benefit}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Match Details Alert box */}
              <div style={{ 
                background: op.eligibilityMatch?.status === 'Eligible' ? 'var(--success-bg)' : op.eligibilityMatch?.status === 'Possibly Eligible' ? 'var(--warning-bg)' : 'var(--danger-bg)',
                border: op.eligibilityMatch?.status === 'Eligible' ? '1px solid rgba(22, 163, 74, 0.15)' : op.eligibilityMatch?.status === 'Possibly Eligible' ? '1px solid rgba(217, 119, 6, 0.15)' : '1px solid rgba(220, 38, 38, 0.15)',
                padding: '0.75rem 1rem', 
                borderRadius: '8px', 
                marginBottom: '1.25rem',
                fontSize: '0.85rem',
                color: 'var(--text-secondary)'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', borderBottom: '1px dashed var(--card-border)', paddingBottom: '0.5rem' }}>
                  <strong>Eligibility Check:</strong>
                  <span style={{ fontWeight: 800, color: 'var(--primary)' }}>Match Score: {op.matchScore || 0}%</span>
                </div>
                <div style={{ marginBottom: op.matchReasons && op.matchReasons.length > 0 ? '0.5rem' : 0 }}>{op.eligibilityMatch?.reason}</div>
                {op.matchReasons && op.matchReasons.length > 0 && (
                  <div style={{ borderTop: '1px dashed var(--card-border)', paddingTop: '0.5rem' }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.25rem', textTransform: 'uppercase' }}>Match Factors</span>
                    <ul style={{ margin: 0, paddingLeft: '1.1rem', fontSize: '0.8rem', color: 'var(--text-muted)', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.2rem' }}>
                      {op.matchReasons.map((reasonText, idx) => (
                        <li key={idx}>{reasonText}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Meta Grid */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', borderTop: '1px solid var(--card-border)', paddingTop: '1rem' }}>
                <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
                  <div>
                    <span style={{ display: 'block', fontSize: '0.7rem', color: 'var(--text-muted)' }}>FUNDING VALUE</span>
                    <span style={{ fontSize: '0.9rem', color: 'var(--secondary)', fontWeight: 700 }}>{op.fundingAmountText || op.fundingAmount || 'N/A'}</span>
                  </div>
                  <div>
                    <span style={{ display: 'block', fontSize: '0.7rem', color: 'var(--text-muted)' }}>APPLICATION DEADLINE</span>
                    <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>{new Date(op.deadline).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  {op.website && (
                    <a 
                      href={op.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-secondary"
                      style={{ fontSize: '0.85rem', display: 'flex', gap: '0.25rem', alignItems: 'center', padding: '0.5rem 1.25rem' }}
                    >
                      <span>Website</span>
                      <Globe size={14} />
                    </a>
                  )}
                  <button 
                    onClick={() => handleApply(op._id, op.applicationLink)}
                    className={`btn ${op.eligibilityMatch?.status === 'Not Eligible' ? 'btn-secondary' : 'btn-primary'}`}
                    style={{ fontSize: '0.85rem', display: 'flex', gap: '0.25rem', alignItems: 'center' }}
                    disabled={op.applied && op.eligibilityMatch?.status === 'Not Eligible'}
                  >
                    <span>{op.applied ? 'Applied' : 'Apply Now'}</span>
                    <ExternalLink size={14} />
                  </button>
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      )}
    </div>
  );
};

export default Opportunities;
