import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import GlassCard from '../components/GlassCard';
import { Calendar, Download, ShieldAlert, Award, FileText, CheckCircle, RefreshCw } from 'lucide-react';

const Review = () => {
  const { getAuthHeaders, API_BASE } = useAuth();
  const [reports, setReports] = useState([]);
  const [selectedReport, setSelectedReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [generating, setGenerating] = useState(false);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/reviews`, { headers: getAuthHeaders() });
      if (res.ok) {
        const data = await res.json();
        setReports(data);
        if (data.length > 0) {
          setSelectedReport(data[0]);
        }
      } else {
        setError('Failed to fetch review history.');
      }
    } catch (err) {
      console.error(err);
      setError('Connection failure.');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateReport = async () => {
    setGenerating(true);
    setError('');
    try {
      const res = await fetch(`${API_BASE}/reviews/generate`, {
        method: 'POST',
        headers: getAuthHeaders()
      });
      if (res.ok) {
        const newReport = await res.json();
        // Check if report is already in list
        const exists = reports.some(r => r._id === newReport._id);
        const updated = exists ? reports.map(r => r._id === newReport._id ? newReport : r) : [newReport, ...reports];
        setReports(updated);
        setSelectedReport(newReport);
      } else {
        setError('Could not compile new weekly report.');
      }
    } catch (err) {
      setError('Failed to connect to review engine.');
    } finally {
      setGenerating(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handlePrint = () => {
    window.print();
  };

  if (loading) return <p style={{ color: 'var(--text-secondary)' }}>Opening report archives...</p>;

  return (
    <div>
      {/* Dynamic styles injected specifically for beautiful printing */}
      <style>{`
        @media print {
          .sidebar-panel, .mobile-navbar, .page-header, .no-print, .btn, .report-selector {
            display: none !important;
          }
          .main-content {
            padding: 0 !important;
            margin: 0 !important;
            width: 100% !important;
          }
          body {
            background: #FFFFFF !important;
            color: #000000 !important;
          }
          .print-container {
            background: #FFFFFF !important;
            border: 2px solid #000000 !important;
            color: #000000 !important;
            box-shadow: none !important;
            padding: 2rem !important;
            border-radius: 0 !important;
          }
          .print-title {
            color: #000000 !important;
            border-bottom: 2px solid #000000 !important;
            padding-bottom: 1rem !important;
            margin-bottom: 2rem !important;
          }
          .print-section {
            page-break-inside: avoid !important;
            margin-bottom: 2rem !important;
          }
        }
      `}</style>

      <div className="page-header no-print">
        <div className="page-title">
          <h2>Weekly Founder Review</h2>
          <p>Read automated status reviews, missed targets log, compliance audits, and grant compatibility checks.</p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button 
            onClick={handleGenerateReport} 
            className="btn btn-primary"
            disabled={generating}
            style={{ display: 'flex', gap: '0.35rem', alignItems: 'center' }}
          >
            <RefreshCw size={14} className={generating ? 'spin-animation' : ''} />
            <span>{generating ? 'Compiling...' : 'Run Review Engine'}</span>
          </button>
          {selectedReport && (
            <button onClick={handlePrint} className="btn btn-secondary" style={{ display: 'flex', gap: '0.35rem', alignItems: 'center' }}>
              <Download size={14} />
              <span>Export PDF / Print</span>
            </button>
          )}
        </div>
      </div>

      {error && (
        <div style={{ color: '#FCA5A5', padding: '1rem', background: 'rgba(239, 68, 68, 0.15)', borderRadius: '8px', marginBottom: '1.5rem' }}>
          {error}
        </div>
      )}

      {reports.length === 0 ? (
        <GlassCard style={{ textAlign: 'center', padding: '4rem 1rem' }}>
          <Calendar size={48} style={{ color: 'var(--text-muted)', marginBottom: '1.25rem', opacity: 0.5 }} />
          <h3>No review sheets compiled yet</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
            Run the StartupOS review engine to parse your roadmap status, metrics, and compliance logs.
          </p>
          <button onClick={handleGenerateReport} className="btn btn-primary" disabled={generating}>
            {generating ? 'Compiling Report...' : 'Compile Initial Review'}
          </button>
        </GlassCard>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 3fr', gap: '2rem' }}>
          
          {/* Left Side: Report Selector */}
          <div className="report-selector no-print" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <h4 style={{ margin: '0 0 0.5rem 0', fontSize: '0.9rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Select Archive</h4>
            {reports.map((report) => {
              const reportDate = new Date(report.weekStartDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
              const isSelected = selectedReport?._id === report._id;

              return (
                <button
                  key={report._id}
                  onClick={() => setSelectedReport(report)}
                  className={`btn ${isSelected ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ 
                    padding: '0.75rem 1rem', 
                    fontSize: '0.85rem',
                    textAlign: 'left',
                    justifyContent: 'flex-start',
                    width: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'flex-start',
                    gap: '0.15rem'
                  }}
                >
                  <span style={{ fontWeight: isSelected ? '700' : '500' }}>Review Week</span>
                  <span style={{ fontSize: '0.75rem', opacity: 0.8 }}>{reportDate}</span>
                </button>
              );
            })}
          </div>

          {/* Right Side: Report Sheet View */}
          {selectedReport && (
            <GlassCard className="print-container" style={{ display: 'flex', flexDirection: 'column', gap: '2rem', minHeight: '600px' }}>
              <div className="print-title" style={{ borderBottom: '1px solid var(--card-border)', paddingBottom: '1.25rem' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--primary)', fontWeight: 700, textTransform: 'uppercase', display: 'block', marginBottom: '0.25rem' }}>SECURE FOUNDER OPERATING LOG</span>
                <h3 style={{ margin: 0, fontSize: '1.5rem' }}>Weekly Review Report</h3>
                <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                  Week Starting: {new Date(selectedReport.weekStartDate).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
                </p>
              </div>

              {/* Achievements Section */}
              <div className="print-section">
                <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', margin: '0 0 0.75rem 0', fontSize: '1.1rem', color: 'var(--success)' }}>
                  <CheckCircle size={16} />
                  <span>Key Achievements & Milestones</span>
                </h4>
                <ul style={{ margin: 0, paddingLeft: '1.25rem', fontSize: '0.9rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                  {selectedReport.achievements.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>

              {/* Missed Tasks Section */}
              <div className="print-section">
                <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', margin: '0 0 0.75rem 0', fontSize: '1.1rem', color: 'var(--warning)' }}>
                  <Calendar size={16} />
                  <span>Pending / Missed Strategic Tasks</span>
                </h4>
                <ul style={{ margin: 0, paddingLeft: '1.25rem', fontSize: '0.9rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                  {selectedReport.missedTasks.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>

              {/* Compliance Risks Section */}
              <div className="print-section">
                <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', margin: '0 0 0.75rem 0', fontSize: '1.1rem', color: '#EF4444' }}>
                  <ShieldAlert size={16} />
                  <span>Compliance & Regulatory Risks</span>
                </h4>
                <ul style={{ margin: 0, paddingLeft: '1.25rem', fontSize: '0.9rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                  {selectedReport.complianceRisks.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>

              {/* Funding Opportunities Section */}
              <div className="print-section">
                <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', margin: '0 0 0.75rem 0', fontSize: '1.1rem', color: 'var(--secondary)' }}>
                  <Award size={16} />
                  <span>Matched Funding & Programs</span>
                </h4>
                <div style={{ display: 'grid', gap: '0.75rem', marginTop: '0.5rem' }}>
                  {selectedReport.fundingOpportunities && selectedReport.fundingOpportunities.length > 0 ? (
                    selectedReport.fundingOpportunities.map((op, idx) => (
                      <div key={idx} style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid var(--card-border)', borderRadius: '6px', padding: '0.75rem 1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <h5 style={{ margin: 0, fontSize: '0.95rem' }}>{op.title}</h5>
                          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{op.organization} &bull; Deadline: {new Date(op.deadline).toLocaleDateString()}</span>
                        </div>
                        <span style={{ fontSize: '0.85rem', color: 'var(--primary)', fontWeight: 700 }}>Match: {op.matchScore}%</span>
                      </div>
                    ))
                  ) : (
                    <span style={{ fontSize: '0.88rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>No active opportunities matched. Refine your startup profile settings.</span>
                  )}
                </div>
              </div>

              {/* Next Actions Section */}
              <div className="print-section" style={{ borderTop: '1px dashed var(--card-border)', paddingTop: '1.5rem', marginTop: '1rem' }}>
                <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', margin: '0 0 0.75rem 0', fontSize: '1.1rem', color: 'var(--primary)' }}>
                  <FileText size={16} />
                  <span>Recommended Next Actions</span>
                </h4>
                <ul style={{ margin: 0, paddingLeft: '1.25rem', fontSize: '0.9rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                  {selectedReport.nextActions.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
            </GlassCard>
          )}

        </div>
      )}
    </div>
  );
};

export default Review;
