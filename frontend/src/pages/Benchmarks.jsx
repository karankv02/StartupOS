import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import GlassCard from '../components/GlassCard';
import { BarChart3, Users, IndianRupee, Target, Award, Info } from 'lucide-react';

const Benchmarks = () => {
  const { getAuthHeaders, API_BASE } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchBenchmarks = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/benchmarks`, { headers: getAuthHeaders() });
      if (res.ok) {
        const payload = await res.json();
        setData(payload);
      } else {
        setError('Failed to fetch competitive benchmarking metrics.');
      }
    } catch (err) {
      console.error(err);
      setError('Connection failure.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBenchmarks();
  }, []);

  const formatCurrency = (val) => {
    if (val >= 10000000) return `₹${(val / 10000000).toFixed(1)} Cr`;
    if (val >= 100000) return `₹${(val / 100000).toFixed(1)} Lakh`;
    return `₹${val.toLocaleString()}`;
  };

  if (loading) return <p style={{ color: 'var(--text-secondary)' }}>Compiling competitive benchmarks...</p>;
  if (error) return <div style={{ color: '#FCA5A5', padding: '1rem', background: 'rgba(239, 68, 68, 0.15)', borderRadius: '8px' }}>{error}</div>;

  const { cohort, averages, userValues, percentiles, summary } = data;

  return (
    <div>
      <div className="page-header">
        <div className="page-title">
          <h2>Competitive Benchmarking</h2>
          <p>Compare your startup metrics against similar companies in the **{cohort.industry}** sector at the **{cohort.stage}** stage.</p>
        </div>
      </div>

      {/* Cohort Insight Banner */}
      <GlassCard style={{ borderColor: 'rgba(99, 102, 241, 0.3)', marginBottom: '2rem' }}>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <div style={{ background: 'var(--primary)', color: 'white', padding: '0.5rem', borderRadius: '8px', display: 'flex', alignItems: 'center' }}>
            <BarChart3 size={20} />
          </div>
          <div>
            <h3 style={{ margin: 0, fontSize: '1.1rem' }}>Venture Peer Review</h3>
            <p style={{ margin: '0.15rem 0 0 0', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{summary}</p>
          </div>
        </div>
      </GlassCard>

      {/* Benchmarks Board */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        
        {/* Metric card 1: Readiness score */}
        <GlassCard style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Readiness Index</span>
            <Award size={18} style={{ color: 'var(--primary)' }} />
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem' }}>
            <span style={{ fontSize: '1.8rem', fontWeight: 800 }}>{userValues.readinessScore}/100</span>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>vs {averages.readinessScore} Avg</span>
          </div>
          <div style={{ marginTop: '0.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: '0.2rem' }}>
              <span style={{ color: 'var(--text-muted)' }}>Percentile Rank</span>
              <span style={{ fontWeight: 700, color: 'var(--primary)' }}>{percentiles.readinessScore}%</span>
            </div>
            <div className="progress-bar-track" style={{ height: '6px' }}>
              <div className="progress-bar-fill" style={{ width: `${percentiles.readinessScore}%`, height: '100%', background: 'var(--primary)', borderRadius: '10px' }} />
            </div>
          </div>
        </GlassCard>

        {/* Metric card 2: Funding */}
        <GlassCard style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Funding Raised</span>
            <IndianRupee size={16} style={{ color: '#10B981' }} />
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem' }}>
            <span style={{ fontSize: '1.8rem', fontWeight: 800 }}>{formatCurrency(userValues.funding)}</span>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>vs {formatCurrency(averages.funding)} Avg</span>
          </div>
          <div style={{ marginTop: '0.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: '0.2rem' }}>
              <span style={{ color: 'var(--text-muted)' }}>Percentile Rank</span>
              <span style={{ fontWeight: 700, color: '#10B981' }}>{percentiles.funding}%</span>
            </div>
            <div className="progress-bar-track" style={{ height: '6px' }}>
              <div className="progress-bar-fill" style={{ width: `${percentiles.funding}%`, height: '100%', background: '#10B981', borderRadius: '10px' }} />
            </div>
          </div>
        </GlassCard>

        {/* Metric card 3: Customer Traction */}
        <GlassCard style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Active Customers</span>
            <Target size={16} style={{ color: '#F59E0B' }} />
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem' }}>
            <span style={{ fontSize: '1.8rem', fontWeight: 800 }}>{userValues.customerCount}</span>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>vs {averages.customerCount} Avg</span>
          </div>
          <div style={{ marginTop: '0.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: '0.2rem' }}>
              <span style={{ color: 'var(--text-muted)' }}>Percentile Rank</span>
              <span style={{ fontWeight: 700, color: '#F59E0B' }}>{percentiles.customerCount}%</span>
            </div>
            <div className="progress-bar-track" style={{ height: '6px' }}>
              <div className="progress-bar-fill" style={{ width: `${percentiles.customerCount}%`, height: '100%', background: '#F59E0B', borderRadius: '10px' }} />
            </div>
          </div>
        </GlassCard>

        {/* Metric card 4: Team Size */}
        <GlassCard style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Core Team Size</span>
            <Users size={16} style={{ color: 'var(--primary)' }} />
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem' }}>
            <span style={{ fontSize: '1.8rem', fontWeight: 800 }}>{userValues.teamSize} member(s)</span>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>vs {averages.teamSize} Avg</span>
          </div>
          <div style={{ marginTop: '0.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: '0.2rem' }}>
              <span style={{ color: 'var(--text-muted)' }}>Percentile Rank</span>
              <span style={{ fontWeight: 700, color: 'var(--primary)' }}>{percentiles.teamSize}%</span>
            </div>
            <div className="progress-bar-track" style={{ height: '6px' }}>
              <div className="progress-bar-fill" style={{ width: `${percentiles.teamSize}%`, height: '100%', background: 'var(--primary)', borderRadius: '10px' }} />
            </div>
          </div>
        </GlassCard>

      </div>

      {/* Methodology Section */}
      <GlassCard style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start', background: 'rgba(255,255,255,0.01)' }}>
        <Info size={16} style={{ color: 'var(--text-muted)', marginTop: '0.15rem' }} />
        <div>
          <h4 style={{ margin: 0, fontSize: '0.9rem' }}>Future Real Data Architecture</h4>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.82rem', marginTop: '0.2rem', lineHeight: '1.4' }}>
            Seeded cohorts calibrate benchmarking ratings initially. Once the ecosystem matches three or more active ventures of similar stage and sector scopes, ratings recalculate dynamically using live server aggregations.
          </p>
        </div>
      </GlassCard>
    </div>
  );
};

export default Benchmarks;
