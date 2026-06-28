import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import GlassCard from '../components/GlassCard';
import { Activity, ShieldCheck, Award, Flag, Calendar, Filter } from 'lucide-react';

const Timeline = () => {
  const { getAuthHeaders, API_BASE, user } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('All');

  const compileTimeline = async () => {
    setLoading(true);
    try {
      // Fetch compliance list
      const compRes = await fetch(`${API_BASE}/compliance`, { headers: getAuthHeaders() });
      const compData = compRes.ok ? await compRes.json() : [];

      // Fetch opportunities list
      const oppRes = await fetch(`${API_BASE}/opportunities`, { headers: getAuthHeaders() });
      const oppData = oppRes.ok ? await oppRes.json() : [];

      const timelineEvents = [];

      // 1. Add Registration event
      if (user) {
        timelineEvents.push({
          id: 'reg_event',
          date: new Date(user.createdAt || Date.now() - 1000 * 60 * 60 * 24 * 30), // fallback 30 days
          title: 'Venture Registered',
          description: `Initialized ${user.startupName || 'your startup'} on StartupOS AI.`,
          category: 'Registration',
          icon: Flag,
          iconColor: 'var(--primary)'
        });
      }

      // 2. Add Completed Compliance events
      compData.forEach(item => {
        if (item.completed) {
          timelineEvents.push({
            id: `comp_${item._id}`,
            date: item.completedAt ? new Date(item.completedAt) : new Date(Date.now() - 1000 * 60 * 60 * 24 * 10), // fallback 10 days
            title: `Compliance Cleared: ${item.title}`,
            description: item.description,
            category: 'Compliance',
            icon: ShieldCheck,
            iconColor: 'var(--success)'
          });
        }
      });

      // 3. Add Applied Opportunities events
      oppData.forEach(op => {
        if (op.applied) {
          timelineEvents.push({
            id: `opp_${op._id}`,
            date: new Date(op.deadline), // fallback to deadline or custom date
            title: `Applied to ${op.title}`,
            description: `Submitted startup operating details to ${op.organization}.`,
            category: 'Opportunity',
            icon: Award,
            iconColor: 'var(--secondary)'
          });
        }
      });

      // 4. Add mock milestones for roadmap items to enrich timeline
      if (user) {
        timelineEvents.push({
          id: 'roadmap_m1',
          date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 20),
          title: 'Roadmap Initiated',
          description: `Configured customized growth checklist for the ${user.industry} sector.`,
          category: 'Roadmap',
          icon: Activity,
          iconColor: '#F59E0B'
        });
      }

      // Sort chronologically (newest first)
      timelineEvents.sort((a, b) => b.date - a.date);
      setEvents(timelineEvents);
    } catch (err) {
      console.error('Error compiling timeline events:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    compileTimeline();
  }, [user]);

  const categories = ['All', 'Registration', 'Compliance', 'Roadmap', 'Opportunity'];

  const filteredEvents = activeFilter === 'All'
    ? events
    : events.filter(e => e.category === activeFilter);

  return (
    <div>
      <div className="page-header">
        <div className="page-title">
          <h2>Strategic Timeline</h2>
          <p>Chronological roadmap milestones, regulatory checklist events, and grant applications feed.</p>
        </div>
      </div>

      {/* Filters Strip */}
      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '2rem', flexWrap: 'wrap', borderBottom: '1px solid var(--card-border)', paddingBottom: '0.75rem' }}>
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setActiveFilter(cat)}
            className={`btn ${activeFilter === cat ? 'btn-primary' : 'btn-secondary'}`}
            style={{ padding: '0.4rem 1rem', fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}
          >
            {cat === 'All' && <Filter size={12} />}
            <span>{cat}</span>
          </button>
        ))}
      </div>

      {loading ? (
        <p style={{ color: 'var(--text-secondary)' }}>Compiling operational timeline events...</p>
      ) : filteredEvents.length === 0 ? (
        <GlassCard style={{ textAlign: 'center', padding: '3rem 1rem' }}>
          <Activity size={36} style={{ color: 'var(--text-muted)', marginBottom: '1rem', opacity: 0.5 }} />
          <h4 style={{ margin: 0 }}>No milestones match this filter</h4>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '0.25rem' }}>Clear compliance actions or apply to opportunities to populate your history feed.</p>
        </GlassCard>
      ) : (
        <div className="timeline-container" style={{ position: 'relative', paddingLeft: '2rem' }}>
          {/* Vertical Line */}
          <div style={{
            position: 'absolute',
            left: '9px',
            top: '0.5rem',
            bottom: '0.5rem',
            width: '2px',
            background: 'var(--primary)',
            opacity: 0.2
          }} />

          {/* Timeline Nodes */}
          {filteredEvents.map((evt, idx) => {
            const EvtIcon = evt.icon;
            return (
              <div key={evt.id} style={{ position: 'relative', marginBottom: '2rem' }}>
                {/* Node Bullet */}
                <div style={{
                  position: 'absolute',
                  left: '-31px',
                  top: '4px',
                  width: '20px',
                  height: '20px',
                  borderRadius: '50%',
                  background: '#0F172A',
                  border: `2px solid ${evt.iconColor}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: evt.iconColor,
                  boxShadow: `0 0 10px ${evt.iconColor}22`
                }}>
                  <EvtIcon size={10} />
                </div>

                {/* Content Card */}
                <GlassCard style={{ padding: '1.25rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.5rem' }}>
                    <div>
                      <span style={{ 
                        fontSize: '0.68rem', 
                        padding: '0.1rem 0.45rem', 
                        borderRadius: '4px', 
                        background: `${evt.iconColor}22`, 
                        color: evt.iconColor,
                        fontWeight: 700,
                        textTransform: 'uppercase'
                      }}>
                        {evt.category}
                      </span>
                      <h4 style={{ margin: '0.35rem 0 0.15rem 0', fontSize: '1rem' }}>{evt.title}</h4>
                      <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: '1.4' }}>{evt.description}</p>
                    </div>
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                      <Calendar size={12} />
                      <span>{evt.date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                    </span>
                  </div>
                </GlassCard>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Timeline;
