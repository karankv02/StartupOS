import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import GlassCard from '../components/GlassCard';
import { BookOpen, ExternalLink, HelpCircle, RefreshCw } from 'lucide-react';

const Resources = () => {
  const { getAuthHeaders, API_BASE } = useAuth();
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('All');

  const categories = [
    'All', 'Legal', 'Fundraising', 'Product Development', 'Marketing', 'Sales'
  ];

  const fetchResources = async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams();
      if (category !== 'All') {
        queryParams.append('category', category);
      }

      const res = await fetch(`${API_BASE}/resources?${queryParams.toString()}`, {
        headers: getAuthHeaders()
      });
      const data = await res.json();
      if (res.ok) {
        setResources(data);
      }
    } catch (err) {
      console.error('Error fetching resources:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResources();
  }, [category]);

  return (
    <div>
      <div className="page-header">
        <div className="page-title">
          <h2>Founder Resource Hub</h2>
          <p>Hand-picked templates, legal drafts, guides, and tools to accelerate startup builds.</p>
        </div>
        <button onClick={fetchResources} className="btn btn-secondary" style={{ padding: '0.5rem 0.75rem' }}>
          <RefreshCw size={16} className={loading ? 'spin-animation' : ''} />
        </button>
      </div>

      {/* Category Pills Selector */}
      <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '2rem' }}>
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`btn ${category === cat ? 'btn-primary' : 'btn-secondary'}`}
            style={{ padding: '0.5rem 1.25rem', fontSize: '0.85rem' }}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Resource Cards Grid */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
          <RefreshCw size={24} className="spin-animation" style={{ marginBottom: '1rem' }} />
          <p>Retrieving documents database...</p>
        </div>
      ) : resources.length === 0 ? (
        <GlassCard style={{ textAlign: 'center', padding: '4rem' }}>
          <HelpCircle size={40} style={{ color: 'var(--text-muted)', marginBottom: '1rem' }} />
          <h3>No resources in this category yet</h3>
          <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
            Browse other sectors or check back later.
          </p>
        </GlassCard>
      ) : (
        <div className="resources-grid">
          {resources.map((resItem) => (
            <GlassCard key={resItem._id} className="resource-card">
              <div>
                <span className="resource-category">{resItem.category}</span>
                <h4 style={{ lineHeight: '1.3' }}>{resItem.title}</h4>
                <p>{resItem.description}</p>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
                <a
                  href={resItem.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-secondary"
                  style={{ padding: '0.5rem 1rem', fontSize: '0.8rem', gap: '0.25rem', width: '100%', justifyContent: 'center' }}
                >
                  <span>Open Document</span>
                  <ExternalLink size={12} />
                </a>
              </div>
            </GlassCard>
          ))}
        </div>
      )}
    </div>
  );
};

export default Resources;
