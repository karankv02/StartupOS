import React, { useState, useEffect } from 'react';
import GlassCard from '../components/GlassCard';
import { Award, Globe, Users, Target, ShieldCheck, MapPin } from 'lucide-react';

const PublicProfile = ({ profileId }) => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Deduce API_BASE from host or standard default
  const API_BASE = window.location.origin.includes('localhost') 
    ? 'http://localhost:5000/api' 
    : '/api';

  useEffect(() => {
    const fetchPublicProfile = async () => {
      setLoading(true);
      try {
        const res = await fetch(`${API_BASE}/public/profile/${profileId}`);
        if (res.ok) {
          const data = await res.json();
          setProfile(data);
        } else if (res.status === 403) {
          setError('This startup profile has been set to private by the founder.');
        } else {
          setError('Profile not found.');
        }
      } catch (err) {
        console.error(err);
        setError('Failed to fetch public profile details.');
      } finally {
        setLoading(false);
      }
    };

    if (profileId) {
      fetchPublicProfile();
    } else {
      setError('Invalid profile ID.');
      setLoading(false);
    }
  }, [profileId]);

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', backgroundColor: 'var(--background)', color: 'var(--text-primary)' }}>
        <p style={{ color: 'var(--text-secondary)' }}>Retrieving secure venture profile parameters...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', backgroundColor: 'var(--background)', color: 'var(--text-primary)', padding: '1rem' }}>
        <GlassCard style={{ maxWidth: '480px', textAlign: 'center', padding: '2rem' }}>
          <h3 style={{ color: '#FCA5A5', marginBottom: '0.5rem' }}>Access Restrained</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{error}</p>
          <a href="/" style={{ color: 'var(--primary)', display: 'block', marginTop: '1.5rem', textDecoration: 'none', fontWeight: 600 }}>Return to StartupOS Home</a>
        </GlassCard>
      </div>
    );
  }

  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - ((profile?.readinessScore || 0) / 100) * circumference;

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--background)', padding: '3rem 1rem', color: 'var(--text-primary)' }}>
      <div style={{ maxWidth: '800px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        
        {/* Header Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ fontSize: '1.8rem' }}>🚀</span>
            <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 900, fontSize: '1.4rem', color: 'var(--text-primary)' }}>StartupOS AI</span>
          </div>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', border: '1px solid var(--card-border)', padding: '0.2rem 0.6rem', borderRadius: '4px' }}>VERIFIED FOUNDER PROFILE</span>
        </div>

        {/* Pitch Card */}
        <GlassCard style={{ position: 'relative', overflow: 'hidden', display: 'flex', flexWrap: 'wrap', gap: '2rem', padding: '2.5rem 2rem' }}>

          {/* Left info column */}
          <div style={{ flex: '2 1 350px', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '0.75rem' }}>
            <span style={{ fontSize: '0.78rem', color: 'var(--primary)', fontWeight: 700, textTransform: 'uppercase' }}>
              {profile.industry} &bull; {profile.startupStage} Stage
            </span>
            <h1 style={{ margin: 0, fontSize: '2.2rem', fontWeight: 800 }}>{profile.startupName || 'Unnamed Venture'}</h1>
            <p style={{ margin: '0.5rem 0', color: 'var(--text-secondary)', fontSize: '0.98rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <MapPin size={16} />
              <span>Headquartered in {profile.state}, India</span>
            </p>

            <div style={{ display: 'flex', gap: '1.5rem', marginTop: '1rem', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                <Users size={16} style={{ color: 'var(--secondary)' }} />
                <span>{profile.teamSize} Core Member(s)</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                <Target size={16} style={{ color: '#F59E0B' }} />
                <span>{profile.customerCount}+ Verified Users</span>
              </div>
              {profile.website && (
                <a href={profile.website} target="_blank" rel="noopener noreferrer" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.88rem', color: 'var(--primary)', textDecoration: 'none', fontWeight: 600 }}>
                  <Globe size={16} />
                  <span>Visit Domain</span>
                </a>
              )}
            </div>
          </div>

          {/* Right score column */}
          <div style={{ flex: '1 1 200px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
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
                />
              </svg>
              <div style={{ position: 'absolute', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <span style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)' }}>{profile.readinessScore}</span>
                <span style={{ fontSize: '0.62rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Readiness rating</span>
              </div>
            </div>
          </div>
        </GlassCard>

        {/* Readiness Index breakdown */}
        <GlassCard>
          <h3 style={{ fontSize: '1.2rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Award size={18} style={{ color: 'var(--secondary)' }} />
            <span>Operational Parameter Ratings</span>
          </h3>

          <div style={{ display: 'grid', gap: '1rem' }}>
            {[
              { label: 'Legal & Compliance Checklist', key: 'legalCompliance' },
              { label: 'Strategic Product Development', key: 'productDev' },
              { label: 'Early Customer Validation', key: 'customerValidation' },
              { label: 'Funding & Diligence Readiness', key: 'fundingReadiness' },
              { label: 'Market Traction & Growth Ratios', key: 'growthMarketing' }
            ].map(cat => {
              const scoreDetails = profile.categories?.[cat.key] || { score: 0, max: 20 };
              const pct = (scoreDetails.score / scoreDetails.max) * 100;
              return (
                <div key={cat.key} style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>{cat.label}</span>
                    <span style={{ fontWeight: 700 }}>{scoreDetails.score}/{scoreDetails.max}</span>
                  </div>
                  <div className="progress-bar-track" style={{ height: '6px' }}>
                    <div className="progress-bar-fill" style={{ width: `${pct}%`, height: '100%', background: 'var(--primary)', borderRadius: '10px' }} />
                  </div>
                </div>
              );
            })}
          </div>
        </GlassCard>

        {/* Achievements list */}
        <GlassCard>
          <h3 style={{ fontSize: '1.2rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <ShieldCheck size={18} style={{ color: 'var(--success)' }} />
            <span>Verified Operational Achievements</span>
          </h3>
          <ul style={{ margin: 0, paddingLeft: '1.25rem', fontSize: '0.9rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <li>Formulated corporate structure stage ({profile.startupStage} phase).</li>
            <li>Enrolled in StartupOS strategic roadmap monitoring metrics.</li>
            {profile.customerCount > 0 && <li>Acquired early target user base ({profile.customerCount} validated clients).</li>}
            {profile.website && <li>Secured digital domain validate checkout: {profile.website}</li>}
          </ul>
        </GlassCard>

        <p style={{ textAlign: 'center', fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '1.5rem' }}>
          StartupOS AI Verified &bull; Real-time intelligence matching active.
        </p>

      </div>
    </div>
  );
};

export default PublicProfile;
