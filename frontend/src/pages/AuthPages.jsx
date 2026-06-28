import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import GlassCard from '../components/GlassCard';

export const AuthPages = () => {
  const { login, register } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [isForgotPassword, setIsForgotPassword] = useState(false);

  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [startupName, setStartupName] = useState('');
  const [industry, setIndustry] = useState('');
  const [state, setState] = useState('');
  const [startupStage, setStartupStage] = useState('Idea');

  const [localError, setLocalError] = useState('');
  const [forgotMsg, setForgotMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const indianStates = [
    'National', 'Andhra Pradesh', 'Assam', 'Bihar', 'Delhi', 'Gujarat', 
    'Haryana', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 
    'Punjab', 'Rajasthan', 'Tamil Nadu', 'Telangana', 'West Bengal'
  ];

  const industries = [
    'SaaS', 'Fintech', 'E-commerce', 'Healthtech', 'Edtech', 
    'Agritech', 'AI & Deeptech', 'Logistics & Mobility', 'Clean Energy'
  ];

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');
    if (!email || !password) {
      setLocalError('Please fill in all fields.');
      return;
    }

    setLoading(true);
    const result = await login(email, password);
    setLoading(false);
    if (!result.success) {
      setLocalError(result.message || 'Failed to authenticate.');
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');
    if (!name || !email || !password || !startupName || !industry || !state || !startupStage) {
      setLocalError('All fields are required to register.');
      return;
    }

    setLoading(true);
    const result = await register({
      name,
      email,
      password,
      startupName,
      industry,
      state,
      startupStage
    });
    setLoading(false);
    if (!result.success) {
      setLocalError(result.message || 'Registration failed.');
    }
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');
    setForgotMsg('');
    if (!email) {
      setLocalError('Please enter your email.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('http://localhost:5000/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      const data = await res.json();
      if (res.ok) {
        setForgotMsg(data.message);
      } else {
        setLocalError(data.message);
      }
    } catch (err) {
      setLocalError('Server connection issue.');
    } finally {
      setLoading(false);
    }
  };

  if (isForgotPassword) {
    return (
      <div className="auth-wrapper">
        <GlassCard className="auth-card">
          <div className="auth-logo">
            <h1>StartupOS AI</h1>
            <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>Operating System for Indian Founders</p>
          </div>
          <h2 style={{ marginBottom: '1rem', fontSize: '1.5rem', textAlign: 'center' }}>Reset Password</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1.5rem', textAlign: 'center' }}>
            Enter your registered email address and we'll send password recovery instructions.
          </p>

          {localError && <div style={{ color: '#FCA5A5', background: 'rgba(239, 68, 68, 0.15)', border: '1px solid rgba(239, 68, 68, 0.3)', padding: '0.75rem', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.85rem' }}>{localError}</div>}
          {forgotMsg && <div style={{ color: '#6EE7B7', background: 'rgba(16, 185, 129, 0.15)', border: '1px solid rgba(16, 185, 129, 0.3)', padding: '0.75rem', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.85rem' }}>{forgotMsg}</div>}

          <form onSubmit={handleForgotSubmit}>
            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email"
                placeholder="name@company.com"
                className="input-control"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }} disabled={loading}>
              {loading ? 'Sending...' : 'Send Recovery Email'}
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
            <button 
              onClick={() => { setIsForgotPassword(false); setIsLogin(true); setLocalError(''); setForgotMsg(''); }}
              className="btn btn-secondary"
              style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}
            >
              Back to Login
            </button>
          </div>
        </GlassCard>
      </div>
    );
  }

  return (
    <div className="auth-wrapper">
      <GlassCard className="auth-card">
        <div className="auth-logo">
          <h1>StartupOS AI</h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>Operating System for Indian Founders</p>
        </div>

        <h2 style={{ marginBottom: '1.5rem', fontSize: '1.5rem', textAlign: 'center' }}>
          {isLogin ? 'Welcome Back' : 'Create Founder Profile'}
        </h2>

        {localError && (
          <div style={{ color: '#FCA5A5', background: 'rgba(239, 68, 68, 0.15)', border: '1px solid rgba(239, 68, 68, 0.3)', padding: '0.75rem', borderRadius: '8px', marginBottom: '1.25rem', fontSize: '0.85rem' }}>
            {localError}
          </div>
        )}

        {isLogin ? (
          /* LOGIN FORM */
          <form onSubmit={handleLoginSubmit}>
            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email"
                placeholder="name@company.com"
                className="input-control"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <label style={{ margin: 0 }}>Password</label>
                <a href="#" onClick={() => { setIsForgotPassword(true); setLocalError(''); }} style={{ color: 'var(--primary)', fontSize: '0.8rem', textDecoration: 'none' }}>Forgot Password?</a>
              </div>
              <input
                type="password"
                placeholder="••••••••"
                className="input-control"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }} disabled={loading}>
              {loading ? 'Logging in...' : 'Sign In'}
            </button>

            <div style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
              New to StartupOS?{' '}
              <a href="#" onClick={() => { setIsLogin(false); setLocalError(''); }} style={{ color: 'var(--primary)', fontWeight: '500', textDecoration: 'none' }}>Create Account</a>
            </div>
          </form>
        ) : (
          /* REGISTER FORM */
          <form onSubmit={handleRegisterSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label>Full Name</label>
                <input
                  type="text"
                  placeholder="Rahul Sharma"
                  className="input-control"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label>Email Address</label>
                <input
                  type="email"
                  placeholder="rahul@domain.com"
                  className="input-control"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                placeholder="Minimum 6 characters"
                className="input-control"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label>Startup Name</label>
                <input
                  type="text"
                  placeholder="Krypton Technologies"
                  className="input-control"
                  value={startupName}
                  onChange={(e) => setStartupName(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label>Startup Stage</label>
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
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label>Industry</label>
                <select 
                  className="input-control" 
                  value={industry} 
                  onChange={(e) => setIndustry(e.target.value)}
                  required
                >
                  <option value="">Select Industry</option>
                  {industries.map(ind => <option key={ind} value={ind}>{ind}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>State / Region</label>
                <select 
                  className="input-control" 
                  value={state} 
                  onChange={(e) => setState(e.target.value)}
                  required
                >
                  <option value="">Select State</option>
                  {indianStates.map(st => <option key={st} value={st}>{st}</option>)}
                </select>
              </div>
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }} disabled={loading}>
              {loading ? 'Creating account...' : 'Create Account'}
            </button>

            <div style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
              Already registered?{' '}
              <a href="#" onClick={() => { setIsLogin(true); setLocalError(''); }} style={{ color: 'var(--primary)', fontWeight: '500', textDecoration: 'none' }}>Sign In</a>
            </div>
          </form>
        )}
      </GlassCard>
    </div>
  );
};
