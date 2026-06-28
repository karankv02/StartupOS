import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import GlassCard from '../components/GlassCard';
import { 
  Lock, Plus, Edit3, Archive, Trash2, Award, BookOpen, 
  RefreshCw, Database, BarChart3, Upload, FileJson, FileText 
} from 'lucide-react';

const Admin = () => {
  const { getAuthHeaders, API_BASE } = useAuth();
  
  // Tab states: opportunities, resources, ingestion, analytics
  const [activeSubTab, setActiveSubTab] = useState('opportunities');

  // Lists
  const [opportunities, setOpportunities] = useState([]);
  const [resources, setResources] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  // Messages
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  // Opportunity form inputs
  const [oppForm, setOppForm] = useState({
    name: '',
    organization: '',
    type: 'Government Grant',
    description: '',
    fundingAmount: '',
    fundingAmountNumeric: '',
    equityRequirement: '0%',
    location: 'National',
    state: 'National',
    industryFocus: '',
    startupStages: [],
    minimumTeamSize: 0,
    minimumRevenue: 0,
    maximumStartupAge: 0,
    requiresDPIIT: false,
    requiresIncubator: false,
    deadline: '',
    website: '',
    applicationLink: '',
    eligibilitySummary: '',
    benefits: ''
  });

  const [editingId, setEditingId] = useState(null);

  // Resource form inputs
  const [resForm, setResForm] = useState({
    title: '',
    description: '',
    category: 'Legal',
    link: ''
  });

  // Ingestion console states
  const [lastUpdated, setLastUpdated] = useState(null);
  const [ingestLogs, setIngestLogs] = useState('');
  const [importText, setImportText] = useState('');
  const [importFormat, setImportFormat] = useState('JSON');
  const [refreshing, setRefreshing] = useState(false);
  const [importing, setImporting] = useState(false);

  const categories = ['Government Grant', 'Accelerator', 'Incubator', 'Startup Competition', 'Corporate Startup Program'];
  const resCategories = ['Legal', 'Fundraising', 'Product Development', 'Marketing', 'Sales'];
  const allStages = ['Idea', 'Validation', 'MVP', 'Early Revenue', 'Growth', 'Scale'];

  // Fetch opportunities, resources, and analytics
  const fetchData = async () => {
    setLoading(true);
    setMsg('');
    setErr('');
    try {
      const oppRes = await fetch(`${API_BASE}/opportunities`, { headers: getAuthHeaders() });
      const oppData = await oppRes.json();

      const rRes = await fetch(`${API_BASE}/resources`, { headers: getAuthHeaders() });
      const rData = await rRes.json();

      const analyticRes = await fetch(`${API_BASE}/admin/opportunities/analytics`, { headers: getAuthHeaders() });
      const analyticData = await analyticRes.json();

      if (oppRes.ok && rRes.ok && analyticRes.ok) {
        setOpportunities(oppData);
        setResources(rData);
        setAnalytics(analyticData);
      }
    } catch (error) {
      console.error('Error fetching admin data:', error);
      setErr('Failed to fetch ecosystem lists.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleRefreshOpportunities = async () => {
    setRefreshing(true);
    setMsg('');
    setErr('');
    try {
      const res = await fetch(`${API_BASE}/admin/opportunities/refresh`, {
        method: 'POST',
        headers: getAuthHeaders()
      });
      const data = await res.json();
      if (res.ok) {
        setMsg(data.message || 'Opportunities directory successfully refreshed.');
        setLastUpdated(new Date(data.timestamp));
        setIngestLogs(`[${new Date(data.timestamp).toLocaleTimeString()}] Pipeline run completed. Added ${data.insertedCount} new listings.`);
        fetchData();
      } else {
        setErr(data.message || 'Error running ingestion pipeline.');
      }
    } catch (error) {
      setErr('Server connection failure.');
    } finally {
      setRefreshing(false);
    }
  };

  const handleBulkImport = async (e) => {
    e.preventDefault();
    setImporting(true);
    setMsg('');
    setErr('');
    try {
      let payload = importText;
      if (importFormat === 'JSON') {
        try {
          payload = JSON.parse(importText);
        } catch (e) {
          setErr('Invalid JSON syntax in import field.');
          setImporting(false);
          return;
        }
      }

      const res = await fetch(`${API_BASE}/admin/opportunities/import`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ opportunities: payload })
      });
      const data = await res.json();
      if (res.ok) {
        setMsg(data.message || 'Opportunities imported successfully.');
        setImportText('');
        fetchData();
      } else {
        setErr(data.message || 'Bulk import failed.');
      }
    } catch (error) {
      setErr('Server connection failure.');
    } finally {
      setImporting(false);
    }
  };

  const handleCsvFileLoad = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      setImportText(event.target.result);
      if (file.name.endsWith('.csv')) {
        setImportFormat('CSV');
      } else if (file.name.endsWith('.json')) {
        setImportFormat('JSON');
      }
    };
    reader.readAsText(file);
  };

  const handleOpportunitySubmit = async (e) => {
    e.preventDefault();
    setMsg('');
    setErr('');

    const formattedData = {
      ...oppForm,
      fundingAmountNumeric: Number(oppForm.fundingAmountNumeric) || 0,
      minimumTeamSize: Number(oppForm.minimumTeamSize) || 0,
      minimumRevenue: Number(oppForm.minimumRevenue) || 0,
      maximumStartupAge: Number(oppForm.maximumStartupAge) || 0,
      industryFocus: typeof oppForm.industryFocus === 'string' ? oppForm.industryFocus.split(',').map(s => s.trim()).filter(Boolean) : oppForm.industryFocus,
      benefits: typeof oppForm.benefits === 'string' ? oppForm.benefits.split(';').map(s => s.trim()).filter(Boolean) : oppForm.benefits
    };

    try {
      const url = editingId 
        ? `${API_BASE}/admin/opportunities/${editingId}`
        : `${API_BASE}/admin/opportunities`;
      
      const method = editingId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: getAuthHeaders(),
        body: JSON.stringify(formattedData)
      });
      const data = await res.json();

      if (res.ok) {
        setMsg(editingId ? 'Opportunity updated successfully.' : 'Opportunity created successfully.');
        setEditingId(null);
        setOppForm({
          name: '',
          organization: '',
          type: 'Government Grant',
          description: '',
          fundingAmount: '',
          fundingAmountNumeric: '',
          equityRequirement: '0%',
          location: 'National',
          state: 'National',
          industryFocus: '',
          startupStages: [],
          minimumTeamSize: 0,
          minimumRevenue: 0,
          maximumStartupAge: 0,
          requiresDPIIT: false,
          requiresIncubator: false,
          deadline: '',
          website: '',
          applicationLink: '',
          eligibilitySummary: '',
          benefits: ''
        });
        fetchData();
      } else {
        setErr(data.message || 'Error processing opportunity.');
      }
    } catch (error) {
      setErr('Server connection failure.');
    }
  };

  const handleEditClick = (op) => {
    setEditingId(op._id);
    setOppForm({
      name: op.name || op.title || '',
      organization: op.organization || '',
      type: op.type || op.opportunityType || 'Government Grant',
      description: op.description || '',
      fundingAmount: op.fundingAmount || op.fundingAmountText || '',
      fundingAmountNumeric: op.fundingAmountNumeric || '',
      equityRequirement: op.equityRequirement || '0%',
      location: op.location || op.state || 'National',
      state: op.state || op.location || 'National',
      industryFocus: op.industryFocus ? op.industryFocus.join(', ') : '',
      startupStages: op.startupStages || [],
      minimumTeamSize: op.minimumTeamSize || 0,
      minimumRevenue: op.minimumRevenue || 0,
      maximumStartupAge: op.maximumStartupAge || 0,
      requiresDPIIT: op.requiresDPIIT || false,
      requiresIncubator: op.requiresIncubator || false,
      deadline: op.deadline ? new Date(op.deadline).toISOString().substring(0, 10) : '',
      website: op.website || '',
      applicationLink: op.applicationLink || '',
      eligibilitySummary: op.eligibilitySummary || '',
      benefits: op.benefits ? op.benefits.join('; ') : ''
    });
    window.scrollTo({ top: 180, behavior: 'smooth' });
  };

  const handleArchiveToggle = async (op) => {
    setMsg('');
    setErr('');
    try {
      const res = await fetch(`${API_BASE}/admin/opportunities/${op._id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({ isArchived: !op.isArchived })
      });
      if (res.ok) {
        setMsg(op.isArchived ? 'Opportunity unarchived successfully.' : 'Opportunity archived successfully.');
        fetchData();
      } else {
        setErr('Failed to change archived status.');
      }
    } catch (error) {
      setErr('Connection error.');
    }
  };

  const handleDeleteOpportunity = async (id) => {
    if (!window.confirm('Are you sure you want to permanently delete this opportunity listing?')) return;
    setMsg('');
    setErr('');
    try {
      const res = await fetch(`${API_BASE}/admin/opportunities/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      if (res.ok) {
        setMsg('Opportunity listing deleted successfully.');
        fetchData();
      } else {
        setErr('Failed to delete opportunity.');
      }
    } catch (error) {
      setErr('Connection error.');
    }
  };

  const handleResourceSubmit = async (e) => {
    e.preventDefault();
    setMsg('');
    setErr('');
    try {
      const res = await fetch(`${API_BASE}/admin/resources`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(resForm)
      });
      const data = await res.json();
      if (res.ok) {
        setMsg('Resource item successfully created.');
        setResForm({ title: '', description: '', category: 'Legal', link: '' });
        fetchData();
      } else {
        setErr(data.message || 'Error creating resource.');
      }
    } catch (error) {
      setErr('Server connection failure.');
    }
  };

  const handleDeleteResource = async (id) => {
    if (!window.confirm('Are you sure you want to delete this resource asset?')) return;
    setMsg('');
    setErr('');
    try {
      const res = await fetch(`${API_BASE}/admin/resources/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      if (res.ok) {
        setMsg('Resource asset deleted successfully.');
        fetchData();
      } else {
        setErr('Failed to delete resource.');
      }
    } catch (error) {
      setErr('Connection error.');
    }
  };

  const handleStageCheckboxChange = (stage) => {
    setOppForm(prev => {
      const current = [...prev.startupStages];
      const idx = current.indexOf(stage);
      if (idx > -1) {
        current.splice(idx, 1);
      } else {
        current.push(stage);
      }
      return { ...prev, startupStages: current };
    });
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-title">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
            <Lock size={20} style={{ color: 'var(--secondary)' }} />
            <h2 style={{ margin: 0 }}>StartupOS Curator Console</h2>
          </div>
          <p>Ecosystem opportunities ingestion curator, eligibility rule configuration, and resources directory.</p>
        </div>
        <button onClick={fetchData} className="btn btn-secondary" style={{ padding: '0.5rem 0.75rem' }}>
          <RefreshCw size={16} className={loading ? 'spin-animation' : ''} />
        </button>
      </div>

      {msg && (
        <div style={{ color: '#6EE7B7', background: 'rgba(16, 185, 129, 0.15)', border: '1px solid rgba(16, 185, 129, 0.3)', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem', fontSize: '0.95rem' }}>
          {msg}
        </div>
      )}
      {err && (
        <div style={{ color: '#FCA5A5', background: 'rgba(239, 68, 68, 0.15)', border: '1px solid rgba(239, 68, 68, 0.3)', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem', fontSize: '0.95rem' }}>
          {err}
        </div>
      )}

      {/* Selector Subtabs */}
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '2rem', borderBottom: '1px solid var(--card-border)', paddingBottom: '0.75rem' }}>
        <button
          onClick={() => { setActiveSubTab('opportunities'); setMsg(''); setErr(''); }}
          className={`btn ${activeSubTab === 'opportunities' ? 'btn-primary' : 'btn-secondary'}`}
          style={{ padding: '0.5rem 1.25rem', fontSize: '0.85rem' }}
        >
          <Award size={16} />
          <span>Manage Opportunities</span>
        </button>
        <button
          onClick={() => { setActiveSubTab('resources'); setMsg(''); setErr(''); }}
          className={`btn ${activeSubTab === 'resources' ? 'btn-primary' : 'btn-secondary'}`}
          style={{ padding: '0.5rem 1.25rem', fontSize: '0.85rem' }}
        >
          <BookOpen size={16} />
          <span>Manage Resources</span>
        </button>
        <button
          onClick={() => { setActiveSubTab('ingestion'); setMsg(''); setErr(''); }}
          className={`btn ${activeSubTab === 'ingestion' ? 'btn-primary' : 'btn-secondary'}`}
          style={{ padding: '0.5rem 1.25rem', fontSize: '0.85rem' }}
        >
          <Database size={16} />
          <span>Bulk Ingestion Console</span>
        </button>
        <button
          onClick={() => { setActiveSubTab('analytics'); setMsg(''); setErr(''); }}
          className={`btn ${activeSubTab === 'analytics' ? 'btn-primary' : 'btn-secondary'}`}
          style={{ padding: '0.5rem 1.25rem', fontSize: '0.85rem' }}
        >
          <BarChart3 size={16} />
          <span>Opportunity Analytics</span>
        </button>
      </div>

      {activeSubTab === 'opportunities' ? (
        /* MANAGE OPPORTUNITIES tab */
        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2rem' }}>
          {/* Add/Edit Form */}
          <GlassCard>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Plus size={18} style={{ color: 'var(--primary)' }} />
              <span>{editingId ? 'Edit Ecosystem Opportunity' : 'Add New Opportunity'}</span>
              {editingId && (
                <button 
                  onClick={() => {
                    setEditingId(null);
                    setOppForm({
                      name: '', organization: '', type: 'Government Grant', description: '', fundingAmount: '', fundingAmountNumeric: '',
                      equityRequirement: '0%', location: 'National', state: 'National', industryFocus: '', startupStages: [],
                      minimumTeamSize: 0, minimumRevenue: 0, maximumStartupAge: 0, requiresDPIIT: false, requiresIncubator: false,
                      deadline: '', website: '', applicationLink: '', eligibilitySummary: '', benefits: ''
                    });
                  }}
                  className="btn btn-secondary" 
                  style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem', marginLeft: 'auto' }}
                >
                  Cancel Edit
                </button>
              )}
            </h3>

            <form onSubmit={handleOpportunitySubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div className="form-group" style={{ margin: 0 }}>
                  <label>Opportunity Name *</label>
                  <input
                    type="text"
                    className="input-control"
                    placeholder="e.g. Startup India Seed Fund Scheme"
                    value={oppForm.name}
                    onChange={e => setOppForm({ ...oppForm, name: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group" style={{ margin: 0 }}>
                  <label>Organization / Agency *</label>
                  <input
                    type="text"
                    className="input-control"
                    placeholder="e.g. DPIIT, Ministry of Commerce"
                    value={oppForm.organization}
                    onChange={e => setOppForm({ ...oppForm, organization: e.target.value })}
                    required
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label>Opportunity Type *</label>
                    <select
                      className="input-control"
                      value={oppForm.type}
                      onChange={e => setOppForm({ ...oppForm, type: e.target.value })}
                      required
                    >
                      {categories.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label>Deadline Date *</label>
                    <input
                      type="date"
                      className="input-control"
                      value={oppForm.deadline}
                      onChange={e => setOppForm({ ...oppForm, deadline: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label>Funding Amount Text *</label>
                    <input
                      type="text"
                      className="input-control"
                      placeholder="e.g. Up to ₹20 Lakhs"
                      value={oppForm.fundingAmount}
                      onChange={e => setOppForm({ ...oppForm, fundingAmount: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label>Funding Numeric (for sorting)</label>
                    <input
                      type="number"
                      className="input-control"
                      placeholder="e.g. 2000000"
                      value={oppForm.fundingAmountNumeric}
                      onChange={e => setOppForm({ ...oppForm, fundingAmountNumeric: e.target.value })}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label>Equity Requirement</label>
                    <input
                      type="text"
                      className="input-control"
                      placeholder="e.g. 0% or 3%"
                      value={oppForm.equityRequirement}
                      onChange={e => setOppForm({ ...oppForm, equityRequirement: e.target.value })}
                    />
                  </div>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label>Maximum Startup Age (Years)</label>
                    <input
                      type="number"
                      className="input-control"
                      placeholder="e.g. 5 (0 for no limit)"
                      value={oppForm.maximumStartupAge}
                      onChange={e => setOppForm({ ...oppForm, maximumStartupAge: e.target.value })}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label>Min Team Size Required</label>
                    <input
                      type="number"
                      className="input-control"
                      value={oppForm.minimumTeamSize}
                      onChange={e => setOppForm({ ...oppForm, minimumTeamSize: e.target.value })}
                    />
                  </div>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label>Min Monthly Revenue (₹)</label>
                    <input
                      type="number"
                      className="input-control"
                      value={oppForm.minimumRevenue}
                      onChange={e => setOppForm({ ...oppForm, minimumRevenue: e.target.value })}
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '1.5rem', marginTop: '0.5rem' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.9rem' }}>
                    <input
                      type="checkbox"
                      checked={oppForm.requiresDPIIT}
                      onChange={e => setOppForm({ ...oppForm, requiresDPIIT: e.target.checked })}
                      style={{ width: '16px', height: '16px' }}
                    />
                    <span>Requires DPIIT Recognition</span>
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.9rem' }}>
                    <input
                      type="checkbox"
                      checked={oppForm.requiresIncubator}
                      onChange={e => setOppForm({ ...oppForm, requiresIncubator: e.target.checked })}
                      style={{ width: '16px', height: '16px' }}
                    />
                    <span>Requires Incubation Center</span>
                  </label>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div className="form-group" style={{ margin: 0 }}>
                  <label>Description *</label>
                  <textarea
                    className="input-control"
                    style={{ height: '76px', resize: 'none' }}
                    placeholder="Provide a comprehensive program summary..."
                    value={oppForm.description}
                    onChange={e => setOppForm({ ...oppForm, description: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group" style={{ margin: 0 }}>
                  <label>Eligibility Summary</label>
                  <textarea
                    className="input-control"
                    style={{ height: '56px', resize: 'none' }}
                    placeholder="Summarize the core eligibility qualifiers..."
                    value={oppForm.eligibilitySummary}
                    onChange={e => setOppForm({ ...oppForm, eligibilitySummary: e.target.value })}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label>State Scope</label>
                    <input
                      type="text"
                      className="input-control"
                      placeholder="e.g. National, Karnataka"
                      value={oppForm.state}
                      onChange={e => setOppForm({ ...oppForm, state: e.target.value })}
                    />
                  </div>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label>Physical Location</label>
                    <input
                      type="text"
                      className="input-control"
                      placeholder="e.g. National / Bangalore"
                      value={oppForm.location}
                      onChange={e => setOppForm({ ...oppForm, location: e.target.value })}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label>Website Link</label>
                    <input
                      type="url"
                      className="input-control"
                      placeholder="https://..."
                      value={oppForm.website}
                      onChange={e => setOppForm({ ...oppForm, website: e.target.value })}
                    />
                  </div>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label>Application Link</label>
                    <input
                      type="url"
                      className="input-control"
                      placeholder="https://..."
                      value={oppForm.applicationLink}
                      onChange={e => setOppForm({ ...oppForm, applicationLink: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-group" style={{ margin: 0 }}>
                  <label>Industry Focus (Comma-separated)</label>
                  <input
                    type="text"
                    className="input-control"
                    placeholder="e.g. SaaS, AI, FinTech (leave empty for General)"
                    value={oppForm.industryFocus}
                    onChange={e => setOppForm({ ...oppForm, industryFocus: e.target.value })}
                  />
                </div>

                <div className="form-group" style={{ margin: 0 }}>
                  <label>Benefits (Semicolon-separated)</label>
                  <input
                    type="text"
                    className="input-control"
                    placeholder="e.g. ₹20L prototype grant; B2B mentorship; cloud credits"
                    value={oppForm.benefits}
                    onChange={e => setOppForm({ ...oppForm, benefits: e.target.value })}
                  />
                </div>

                <div className="form-group" style={{ margin: 0 }}>
                  <label style={{ display: 'block', marginBottom: '0.25rem' }}>Allowed Startup Stages</label>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
                    {allStages.map(stage => (
                      <label key={stage} style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', cursor: 'pointer', fontSize: '0.85rem' }}>
                        <input
                          type="checkbox"
                          checked={oppForm.startupStages.includes(stage)}
                          onChange={() => handleStageCheckboxChange(stage)}
                        />
                        <span>{stage}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              <button type="submit" className="btn btn-primary" style={{ gridColumn: 'span 2', padding: '0.85rem', marginTop: '0.5rem' }}>
                <span>{editingId ? 'Update Opportunity Listing' : 'Publish Opportunity Listing'}</span>
              </button>
            </form>
          </GlassCard>

          {/* Opportunity List Table */}
          <GlassCard style={{ overflow: 'hidden' }}>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '1.25rem' }}>Ecosystem Opportunity Directory</h3>
            
            {loading ? (
              <p style={{ color: 'var(--text-secondary)' }}>Loading ecosystem directory...</p>
            ) : opportunities.length === 0 ? (
              <p style={{ color: 'var(--text-muted)' }}>No opportunities found in dataset.</p>
            ) : (
              <div className="admin-table-container">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Name & Provider</th>
                      <th>Category</th>
                      <th>State Scope</th>
                      <th>Funding Limit</th>
                      <th>Status</th>
                      <th style={{ textAlign: 'center' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {opportunities.map((op) => (
                      <tr key={op._id} style={{ opacity: op.isArchived ? 0.5 : 1 }}>
                        <td>
                          <div style={{ fontWeight: 600 }}>{op.name || op.title}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{op.organization}</div>
                        </td>
                        <td>
                          <span style={{ fontSize: '0.8rem', background: 'rgba(255,255,255,0.03)', padding: '0.2rem 0.4rem', borderRadius: '4px' }}>
                            {op.type || op.opportunityType}
                          </span>
                        </td>
                        <td>{op.state || op.location}</td>
                        <td style={{ color: 'var(--secondary)', fontWeight: 600 }}>{op.fundingAmount || op.fundingAmountText || 'N/A'}</td>
                        <td>
                          {op.isArchived ? (
                            <span style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>Archived</span>
                          ) : (
                            <span style={{ color: 'var(--success)', fontSize: '0.78rem' }}>Active</span>
                          )}
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                            <button
                              onClick={() => handleEditClick(op)}
                              className="btn btn-secondary"
                              style={{ padding: '0.35rem', borderRadius: '6px' }}
                              title="Edit"
                            >
                              <Edit3 size={12} />
                            </button>
                            <button
                              onClick={() => handleArchiveToggle(op)}
                              className="btn btn-secondary"
                              style={{ padding: '0.35rem', borderRadius: '6px', color: op.isArchived ? 'var(--primary)' : 'var(--text-muted)' }}
                              title={op.isArchived ? 'Unarchive' : 'Archive'}
                            >
                              <Archive size={12} />
                            </button>
                            <button
                              onClick={() => handleDeleteOpportunity(op._id)}
                              className="btn btn-danger"
                              style={{ padding: '0.35rem', borderRadius: '6px' }}
                              title="Delete permanently"
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </GlassCard>
        </div>
      ) : activeSubTab === 'resources' ? (
        /* MANAGE RESOURCES tab */
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '2rem' }}>
          {/* Add Resource Form */}
          <GlassCard style={{ height: 'fit-content' }}>
            <h3 style={{ fontSize: '1.15rem', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Plus size={16} />
              <span>Add Resource</span>
            </h3>

            <form onSubmit={handleResourceSubmit}>
              <div className="form-group">
                <label>Resource Title</label>
                <input
                  type="text"
                  className="input-control"
                  placeholder="e.g. Founders Equity Split Sheet"
                  value={resForm.title}
                  onChange={e => setResForm({ ...resForm, title: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  className="input-control"
                  style={{ height: '80px', resize: 'none' }}
                  placeholder="What templates are inside this document?"
                  value={resForm.description}
                  onChange={e => setResForm({ ...resForm, description: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label>Category</label>
                <select
                  className="input-control"
                  value={resForm.category}
                  onChange={e => setResForm({ ...resForm, category: e.target.value })}
                >
                  {resCategories.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div className="form-group">
                <label>Document URL Link</label>
                <input
                  type="url"
                  className="input-control"
                  placeholder="https://..."
                  value={resForm.link}
                  onChange={e => setResForm({ ...resForm, link: e.target.value })}
                  required
                />
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }}>
                <span>Create Resource</span>
              </button>
            </form>
          </GlassCard>

          {/* Resource Listings */}
          <GlassCard style={{ overflow: 'hidden' }}>
            <h3 style={{ fontSize: '1.15rem', marginBottom: '1.25rem' }}>Resource Hub Assets</h3>

            {loading ? (
              <p style={{ color: 'var(--text-secondary)' }}>Loading listings...</p>
            ) : resources.length === 0 ? (
              <p style={{ color: 'var(--text-muted)' }}>No resources exist.</p>
            ) : (
              <div className="admin-table-container">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Title</th>
                      <th>Category</th>
                      <th>Link</th>
                      <th style={{ textAlign: 'center' }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {resources.map((resItem) => (
                      <tr key={resItem._id}>
                        <td><strong>{resItem.title}</strong></td>
                        <td>{resItem.category}</td>
                        <td>
                          <a href={resItem.link} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--primary)', textDecoration: 'none' }}>
                            Visit URL
                          </a>
                        </td>
                        <td style={{ textAlign: 'center' }}>
                          <button
                            onClick={() => handleDeleteResource(resItem._id)}
                            className="btn btn-danger"
                            style={{ padding: '0.4rem', borderRadius: '6px' }}
                          >
                            <Trash2 size={14} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </GlassCard>
        </div>
      ) : activeSubTab === 'ingestion' ? (
        /* BULK INGESTION tab */
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
          {/* Pipeline controls */}
          <GlassCard style={{ height: 'fit-content' }}>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <RefreshCw size={16} />
              <span>Simulated Ingestion Pipeline</span>
            </h3>
            
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', lineHeight: '1.5', marginBottom: '1.5rem' }}>
              Triggers a data refresh of active Startup India programs, Maharashtra Startup Weeks, and regional incubation feeds. Stores database objects with refresh metrics and timestamps.
            </p>

            <button
              onClick={handleRefreshOpportunities}
              disabled={refreshing}
              className="btn btn-primary"
              style={{ width: '100%', padding: '0.75rem', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem' }}
            >
              <RefreshCw size={16} className={refreshing ? 'spin-animation' : ''} />
              <span>{refreshing ? 'Refreshing Pipeline...' : 'Execute Ingestion Pipeline'}</span>
            </button>

            {lastUpdated && (
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.75rem', textAlign: 'center' }}>
                Pipeline Last Synced: {lastUpdated.toLocaleString()}
              </p>
            )}

            {ingestLogs && (
              <div style={{ marginTop: '1.5rem', background: '#0F172A', border: '1px solid var(--card-border)', borderRadius: '6px', padding: '0.75rem', fontFamily: 'monospace', fontSize: '0.78rem', color: '#6EE7B7', whiteSpace: 'pre-wrap' }}>
                {ingestLogs}
              </div>
            )}
          </GlassCard>

          {/* Bulk Ingestion Form */}
          <GlassCard>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Database size={16} />
              <span>Bulk Ingestion Pipeline</span>
            </h3>

            <form onSubmit={handleBulkImport}>
              <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>Data Format</label>
                  <select
                    className="input-control"
                    value={importFormat}
                    onChange={e => setImportFormat(e.target.value)}
                    style={{ padding: '0.5rem' }}
                  >
                    <option value="JSON">JSON Array</option>
                    <option value="CSV">CSV String</option>
                  </select>
                </div>
                <div style={{ flex: 1.5 }}>
                  <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>Upload File (.json, .csv)</label>
                  <input
                    type="file"
                    accept=".json,.csv"
                    onChange={handleCsvFileLoad}
                    style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', cursor: 'pointer' }}
                  />
                </div>
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label>Paste Opportunity Contents</label>
                <textarea
                  className="input-control"
                  style={{ height: '180px', fontFamily: 'monospace', fontSize: '0.75rem', resize: 'none' }}
                  placeholder={
                    importFormat === 'JSON' 
                      ? `[\n  {\n    "name": "National Tech Grant",\n    "organization": "MeitY",\n    "type": "Government Grant",\n    "description": "Tech support grant...",\n    "fundingAmount": "₹50 Lakhs",\n    "fundingAmountNumeric": 5000000,\n    "deadline": "2026-12-31"\n  }\n]` 
                      : `name,organization,type,description,fundingAmount,fundingAmountNumeric,deadline\nNational Tech Grant,MeitY,Government Grant,Tech support grant...,₹50 Lakhs,5000000,2026-12-31`
                  }
                  value={importText}
                  onChange={e => setImportText(e.target.value)}
                  required
                />
              </div>

              <button
                type="submit"
                disabled={importing}
                className="btn btn-primary"
                style={{ width: '100%', marginTop: '1.25rem' }}
              >
                <span>{importing ? 'Importing Listings...' : 'Execute Ingestion Job'}</span>
              </button>
            </form>
          </GlassCard>
        </div>
      ) : (
        /* OPPORTUNITY ANALYTICS tab */
        <div>
          {analytics ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
              {/* Metric Card Strip */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.5rem' }}>
                <GlassCard style={{ display: 'flex', flexDirection: 'column', padding: '1.25rem' }}>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Total Opportunities</span>
                  <span style={{ fontSize: '2rem', fontWeight: 700, marginTop: '0.5rem', fontFamily: 'var(--font-heading)' }}>{analytics.total}</span>
                </GlassCard>
                <GlassCard style={{ display: 'flex', flexDirection: 'column', padding: '1.25rem' }}>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Active Opportunities</span>
                  <span style={{ fontSize: '2rem', fontWeight: 700, marginTop: '0.5rem', color: 'var(--success)', fontFamily: 'var(--font-heading)' }}>{analytics.active}</span>
                </GlassCard>
                <GlassCard style={{ display: 'flex', flexDirection: 'column', padding: '1.25rem' }}>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Upcoming Deadlines (30 Days)</span>
                  <span style={{ fontSize: '2rem', fontWeight: 700, marginTop: '0.5rem', color: 'var(--warning)', fontFamily: 'var(--font-heading)' }}>{analytics.upcomingDeadlines}</span>
                </GlassCard>
              </div>

              {/* Group breakdowns */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                {/* Categories */}
                <GlassCard>
                  <h4 style={{ fontSize: '1.05rem', marginBottom: '1.25rem' }}>Breakdown by Category</h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    {Object.entries(analytics.byCategory || {}).map(([cat, count]) => {
                      const pct = Math.round((count / analytics.total) * 100) || 0;
                      return (
                        <div key={cat}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.25rem' }}>
                            <span style={{ color: 'var(--text-secondary)' }}>{cat}</span>
                            <span style={{ fontWeight: 600 }}>{count} ({pct}%)</span>
                          </div>
                          <div className="progress-bar-track" style={{ height: '6px', margin: 0 }}>
                            <div className="progress-bar-fill" style={{ width: `${pct}%`, height: '100%', background: 'var(--primary)' }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </GlassCard>

                {/* States */}
                <GlassCard>
                  <h4 style={{ fontSize: '1.05rem', marginBottom: '1.25rem' }}>Breakdown by State Scope</h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '320px', overflowY: 'auto' }}>
                    {Object.entries(analytics.byState || {}).map(([stateName, count]) => {
                      const pct = Math.round((count / analytics.total) * 100) || 0;
                      return (
                        <div key={stateName}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.25rem' }}>
                            <span style={{ color: 'var(--text-secondary)' }}>{stateName}</span>
                            <span style={{ fontWeight: 600 }}>{count} ({pct}%)</span>
                          </div>
                          <div className="progress-bar-track" style={{ height: '6px', margin: 0 }}>
                            <div className="progress-bar-fill" style={{ width: `${pct}%`, height: '100%', background: 'var(--secondary)' }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </GlassCard>

                {/* Industries */}
                <GlassCard style={{ gridColumn: 'span 2' }}>
                  <h4 style={{ fontSize: '1.05rem', marginBottom: '1.25rem' }}>Breakdown by Sector Focus</h4>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem' }}>
                    {Object.entries(analytics.byIndustry || {}).map(([ind, count]) => {
                      return (
                        <div key={ind} style={{ padding: '0.75rem', background: 'rgba(255,255,255,0.01)', border: '1px solid var(--card-border)', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{ind}</span>
                          <span style={{ fontWeight: 700, color: 'var(--primary)', background: 'rgba(99, 102, 241, 0.1)', padding: '0.2rem 0.5rem', borderRadius: '50px', fontSize: '0.8rem' }}>
                            {count} listings
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </GlassCard>
              </div>
            </div>
          ) : (
            <p style={{ color: 'var(--text-secondary)' }}>Computing ecosystem metrics...</p>
          )}
        </div>
      )}
    </div>
  );
};

export default Admin;
