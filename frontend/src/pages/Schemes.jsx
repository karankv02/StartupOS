import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import GlassCard from '../components/GlassCard';
import { Search, Filter, HelpCircle, ExternalLink, RefreshCw } from 'lucide-react';

const Schemes = () => {
  const { getAuthHeaders, API_BASE, user } = useAuth();
  const [schemes, setSchemes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [stateFilter, setStateFilter] = useState('All');

  const categories = [
    'All', 'Grants', 'Seed Funding', 'Patent Support', 'Incubation', 
    'Women Entrepreneurs', 'Student Entrepreneurs'
  ];

  const states = [
    'All', 'National', 'Delhi', 'Karnataka', 'Maharashtra'
  ];

  const fetchSchemes = async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams();
      if (search) queryParams.append('search', search);
      if (category !== 'All') queryParams.append('category', category);
      if (stateFilter !== 'All') queryParams.append('state', stateFilter);

      const res = await fetch(`${API_BASE}/schemes?${queryParams.toString()}`, {
        headers: getAuthHeaders()
      });
      const data = await res.json();
      if (res.ok) {
        setSchemes(data);
      }
    } catch (err) {
      console.error('Error fetching schemes:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSchemes();
  }, [category, stateFilter]); // Fetch when categories or state filter change

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchSchemes();
  };

  const getMatchBadgeClass = (status) => {
    switch (status) {
      case 'Eligible': return 'badge-eligible';
      case 'Possibly Eligible': return 'badge-possible';
      case 'Not Eligible': return 'badge-not';
      default: return '';
    }
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-title">
          <h2>Government Schemes Discovery</h2>
          <p>Find, match, and apply to national and state-level startup incentives tailored for you.</p>
        </div>
        <button onClick={fetchSchemes} className="btn btn-secondary" style={{ padding: '0.5rem 0.75rem' }}>
          <RefreshCw size={16} className={loading ? 'spin-animation' : ''} />
        </button>
      </div>

      {/* Filters Bar */}
      <GlassCard style={{ marginBottom: '2rem', padding: '1.25rem' }}>
        <form onSubmit={handleSearchSubmit} className="filters-bar" style={{ display: 'flex', gap: '1rem', width: '100%' }}>
          <div style={{ display: 'flex', flex: 1, gap: '0.5rem', minWidth: '280px' }}>
            <input
              type="text"
              placeholder="Search schemes or eligibility terms..."
              className="input-control"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ flex: 1 }}
            />
            <button type="submit" className="btn btn-primary" style={{ padding: '0.75rem 1rem' }}>
              <Search size={18} />
            </button>
          </div>

          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Category:</span>
              <select
                className="input-control"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                style={{ width: '180px' }}
              >
                {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
              </select>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>State:</span>
              <select
                className="input-control"
                value={stateFilter}
                onChange={(e) => setStateFilter(e.target.value)}
                style={{ width: '150px' }}
              >
                {states.map(st => <option key={st} value={st}>{st}</option>)}
              </select>
            </div>
          </div>
        </form>
      </GlassCard>

      {/* Schemes Grid */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
          <RefreshCw size={24} className="spin-animation" style={{ marginBottom: '1rem' }} />
          <p>Analyzing profile details and matching criteria...</p>
        </div>
      ) : schemes.length === 0 ? (
        <GlassCard style={{ textAlign: 'center', padding: '4rem' }}>
          <HelpCircle size={40} style={{ color: 'var(--text-muted)', marginBottom: '1rem' }} />
          <h3>No matching schemes found</h3>
          <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
            Try broadening your filter criteria or search keyword queries.
          </p>
        </GlassCard>
      ) : (
        <div className="schemes-grid">
          {schemes.map((scheme) => (
            <GlassCard key={scheme._id} className="scheme-card">
              <div>
                <div className="scheme-header">
                  <span className="badge" style={{ background: 'rgba(139, 92, 246, 0.15)', color: 'var(--secondary)', border: '1px solid rgba(139, 92, 246, 0.2)' }}>
                    {scheme.category}
                  </span>
                  <span className="badge" style={{ background: 'rgba(255,255,255,0.05)', color: 'var(--text-secondary)' }}>
                    {scheme.state}
                  </span>
                </div>

                <h3 style={{ fontSize: '1.2rem', marginBottom: '0.75rem', lineHeight: '1.3' }}>{scheme.name}</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', lineHeight: '1.4', marginBottom: '1rem' }}>
                  {scheme.description}
                </p>

                {/* AI Match Badge */}
                {scheme.eligibilityMatch && (
                  <div style={{ marginBottom: '1rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                      <span className={`badge ${getMatchBadgeClass(scheme.eligibilityMatch.status)}`}>
                        {scheme.eligibilityMatch.status}
                      </span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--primary)', fontWeight: 600 }}>AI Match Audit</span>
                    </div>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', lineHeight: '1.3' }}>
                      {scheme.eligibilityMatch.reason}
                    </p>
                  </div>
                )}
              </div>

              <div>
                <div className="scheme-eligibility-box">
                  <strong>Criteria:</strong> {scheme.eligibility}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    LIMIT: <strong style={{ color: 'var(--text-primary)' }}>{scheme.fundingAmount}</strong>
                  </span>
                  <a
                    href={scheme.applicationLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-primary"
                    style={{ padding: '0.5rem 1rem', fontSize: '0.8rem', gap: '0.25rem' }}
                  >
                    <span>Apply</span>
                    <ExternalLink size={12} />
                  </a>
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      )}

      {/* Mini Spinning Animation styling inline for simplicity */}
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
};

export default Schemes;
