import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import GlassCard from '../components/GlassCard';
import { User, Award, Shield, Save, RefreshCw, Globe } from 'lucide-react';

const Settings = () => {
  const { user, updateProfile, loading } = useAuth();
  
  const [name, setName] = useState('');
  const [startupName, setStartupName] = useState('');
  const [industry, setIndustry] = useState('');
  const [state, setState] = useState('');
  const [startupStage, setStartupStage] = useState('Idea');
  
  // Expanded founder profile intelligence fields
  const [teamSize, setTeamSize] = useState(1);
  const [monthlyRevenue, setMonthlyRevenue] = useState(0);
  const [fundingRaised, setFundingRaised] = useState(0);
  const [businessModel, setBusinessModel] = useState('');
  const [website, setWebsite] = useState('');
  const [startupAge, setStartupAge] = useState(0);
  const [customerCount, setCustomerCount] = useState(0);
  const [dpiitRecognized, setDpiitRecognized] = useState(false);
  const [isIncubated, setIsIncubated] = useState(false);

  // Phase 3 Public Sharing & CRM Settings
  const [shareProfile, setShareProfile] = useState(false);
  const [crmRemindersEnabled, setCrmRemindersEnabled] = useState(true);

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setStartupName(user.startupName || '');
      setIndustry(user.industry || '');
      setState(user.state || '');
      setStartupStage(user.startupStage || 'Idea');
      setTeamSize(user.teamSize || 1);
      setMonthlyRevenue(user.monthlyRevenue || 0);
      setFundingRaised(user.fundingRaised || 0);
      setBusinessModel(user.businessModel || '');
      setWebsite(user.website || '');
      setStartupAge(user.startupAge || 0);
      setCustomerCount(user.customerCount || 0);
      setDpiitRecognized(user.dpiitRecognized || false);
      setIsIncubated(user.isIncubated || false);
      setShareProfile(user.shareProfile || false);
      setCrmRemindersEnabled(user.crmRemindersEnabled !== undefined ? user.crmRemindersEnabled : true);
    }
  }, [user]);

  const indianStates = [
    'National', 'Andhra Pradesh', 'Assam', 'Bihar', 'Delhi', 'Gujarat', 
    'Haryana', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 
    'Punjab', 'Rajasthan', 'Tamil Nadu', 'Telangana', 'West Bengal'
  ];

  const industries = [
    'SaaS', 'Fintech', 'E-commerce', 'Healthtech', 'Edtech', 
    'Agritech', 'AI & Deeptech', 'Logistics & Mobility', 'Clean Energy'
  ];

  const businessModels = [
    'SaaS', 'B2B Marketplace', 'B2C E-commerce', 'D2C', 'Transactional/Fintech',
    'Ad-based/Media', 'Agency/Services', 'Hardware/IoT', 'Other'
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');

    const result = await updateProfile({
      name,
      startupName,
      industry,
      state,
      startupStage,
      teamSize,
      monthlyRevenue,
      fundingRaised,
      businessModel,
      website,
      startupAge,
      customerCount,
      dpiitRecognized,
      isIncubated,
      shareProfile,
      crmRemindersEnabled
    });

    if (result.success) {
      setMessage('Profile settings successfully saved! Startup Readiness Score and Recommendations re-calculated.');
    } else {
      setError(result.message || 'Failed to update settings profile.');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-title">
          <h2>Profile & Settings</h2>
          <p>Update your venture details to calibrate government scheme recommendations, checklists, and timelines.</p>
        </div>
      </div>

      <div style={{ maxWidth: '900px' }}>
        {message && (
          <div style={{ color: 'var(--success)', background: 'var(--success-bg)', border: '1px solid rgba(22, 163, 74, 0.2)', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
            {message}
          </div>
        )}
        {error && (
          <div style={{ color: 'var(--danger)', background: 'var(--danger-bg)', border: '1px solid rgba(220, 38, 38, 0.2)', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
            {error}
          </div>
        )}

        <GlassCard>
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--card-border)', paddingBottom: '1rem' }}>
              <User size={20} style={{ color: 'var(--primary)' }} />
              <h3 style={{ fontSize: '1.25rem', margin: 0 }}>Founder & Startup Demographics</h3>
            </div>

            <div className="settings-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
              <div className="form-group">
                <label>Founder Name</label>
                <input
                  type="text"
                  className="input-control"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label>Registered Startup Name</label>
                <input
                  type="text"
                  className="input-control"
                  value={startupName}
                  onChange={(e) => setStartupName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label>Company Website</label>
                <input
                  type="url"
                  placeholder="https://example.com"
                  className="input-control"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>Operational Stage</label>
                <select
                  className="input-control"
                  value={startupStage}
                  onChange={(e) => setStartupStage(e.target.value)}
                >
                  <option value="Idea">Idea Stage</option>
                  <option value="Validation">Validation Stage</option>
                  <option value="MVP">MVP Stage</option>
                  <option value="Early Revenue">Early Revenue</option>
                  <option value="Growth">Growth Stage</option>
                </select>
              </div>

              <div className="form-group">
                <label>Industry Verticals</label>
                <select
                  className="input-control"
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                  required
                >
                  {industries.map(ind => <option key={ind} value={ind}>{ind}</option>)}
                </select>
              </div>

              <div className="form-group">
                <label>Business Model</label>
                <select
                  className="input-control"
                  value={businessModel}
                  onChange={(e) => setBusinessModel(e.target.value)}
                  required
                >
                  <option value="" disabled>Select Business Model</option>
                  {businessModels.map(bm => <option key={bm} value={bm}>{bm}</option>)}
                </select>
              </div>

              <div className="form-group">
                <label>State Headquarters</label>
                <select
                  className="input-control"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  required
                >
                  {indianStates.map(st => <option key={st} value={st}>{st}</option>)}
                </select>
              </div>

              <div className="form-group">
                <label>Team Size (Founders + Staff)</label>
                <input
                  type="number"
                  min="1"
                  className="input-control"
                  value={teamSize}
                  onChange={(e) => setTeamSize(Math.max(1, parseInt(e.target.value) || 1))}
                  required
                />
              </div>

              <div className="form-group">
                <label>Monthly Revenue (₹)</label>
                <input
                  type="number"
                  min="0"
                  className="input-control"
                  value={monthlyRevenue}
                  onChange={(e) => setMonthlyRevenue(Math.max(0, parseInt(e.target.value) || 0))}
                  required
                />
              </div>

              <div className="form-group">
                <label>Total Funding Raised (₹)</label>
                <input
                  type="number"
                  min="0"
                  className="input-control"
                  value={fundingRaised}
                  onChange={(e) => setFundingRaised(Math.max(0, parseInt(e.target.value) || 0))}
                  required
                />
              </div>

              <div className="form-group">
                <label>Startup Age (Months)</label>
                <input
                  type="number"
                  min="0"
                  className="input-control"
                  value={startupAge}
                  onChange={(e) => setStartupAge(Math.max(0, parseInt(e.target.value) || 0))}
                  required
                />
              </div>

              <div className="form-group">
                <label>Active Customer Count</label>
                <input
                  type="number"
                  min="0"
                  className="input-control"
                  value={customerCount}
                  onChange={(e) => setCustomerCount(Math.max(0, parseInt(e.target.value) || 0))}
                  required
                />
              </div>
              
              <div className="form-group" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '0.5rem' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', margin: 0 }}>
                  <input
                    type="checkbox"
                    checked={dpiitRecognized}
                    onChange={(e) => setDpiitRecognized(e.target.checked)}
                    style={{ width: '18px', height: '18px' }}
                  />
                  <div>
                    <strong style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>DPIIT Recognized Startup</strong>
                    <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Registered with Startup India</span>
                  </div>
                </label>
              </div>

              <div className="form-group" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '0.5rem' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', margin: 0 }}>
                  <input
                    type="checkbox"
                    checked={isIncubated}
                    onChange={(e) => setIsIncubated(e.target.checked)}
                    style={{ width: '18px', height: '18px' }}
                  />
                  <div>
                    <strong style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>Incubated Startup</strong>
                    <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Affiliated with an incubator program</span>
                  </div>
                </label>
              </div>

              <div className="form-group" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>ACCOUNT SECURITY STATE</span>
                <span style={{ fontSize: '0.9rem', color: 'var(--success)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.25rem', marginTop: '0.25rem' }}>
                  <Shield size={14} />
                  <span>Authorized JWT Credentials Active</span>
                </span>
              </div>
            </div>

            {/* Public Profile & CRM Settings Section */}
            <div style={{ marginTop: '2rem', borderTop: '1px solid var(--card-border)', paddingTop: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
                <Globe size={18} style={{ color: 'var(--primary)' }} />
                <h3 style={{ fontSize: '1.15rem', margin: 0 }}>Public Directory & CRM Configurations</h3>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <h4 style={{ margin: 0, fontSize: '0.92rem' }}>Enable Public Profile Sharing</h4>
                    <p style={{ margin: '0.15rem 0 0 0', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                      Generates a verified, shareable index listing card for investors and partners.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={shareProfile}
                    onChange={e => setShareProfile(e.target.checked)}
                    style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                  />
                </div>

                {shareProfile && user && (
                  <div style={{ background: 'var(--background)', border: '1px dashed var(--card-border)', padding: '0.75rem 1rem', borderRadius: '6px' }}>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase', marginBottom: '0.25rem' }}>Shareable URL</span>
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                      <input
                        type="text"
                        readOnly
                        className="input-control"
                        style={{ fontSize: '0.8rem', padding: '0.35rem', fontFamily: 'monospace', flex: 1 }}
                        value={`${window.location.origin}/profile/${user._id}`}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(`${window.location.origin}/profile/${user._id}`);
                          alert('Public profile link copied to clipboard!');
                        }}
                        className="btn btn-secondary"
                        style={{ padding: '0.35rem 0.75rem', fontSize: '0.78rem' }}
                      >
                        Copy Link
                      </button>
                    </div>
                  </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px dashed var(--card-border)', paddingTop: '1.25rem' }}>
                  <div>
                    <h4 style={{ margin: 0, fontSize: '0.92rem' }}>CRM Follow-Up Reminders</h4>
                    <p style={{ margin: '0.15rem 0 0 0', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                      Display relationship follow-up alerts directly on the operating command center dashboard.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={crmRemindersEnabled}
                    onChange={e => setCrmRemindersEnabled(e.target.checked)}
                    style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                  />
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '2rem', borderTop: '1px solid var(--card-border)', paddingTop: '1.5rem' }}>
              <button type="submit" className="btn btn-primary" disabled={loading} style={{ minWidth: '160px' }}>
                {loading ? (
                  <RefreshCw size={16} className="spin-animation" />
                ) : (
                  <Save size={16} />
                )}
                <span>Save Changes</span>
              </button>
            </div>
          </form>
        </GlassCard>

        {/* Informational Widget */}
        <GlassCard style={{ marginTop: '2rem', background: 'var(--background)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <Award size={18} style={{ color: 'var(--primary)' }} />
            <h4 style={{ margin: 0 }}>Startup India Recognition Benefits</h4>
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', lineHeight: '1.4' }}>
            A DPIIT recognized startup gets access to fast-track patent processing, 80% rebate in patent applications, access to SIDBI FFS fund of funds program, and relaxation in public procurement norms. Make sure your registered name matches your incorporation certificates.
          </p>
        </GlassCard>
      </div>
    </div>
  );
};

export default Settings;
