import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import GlassCard from '../components/GlassCard';
import { Users, Plus, Calendar, Mail, FileText, CheckCircle2, AlertCircle, Trash2 } from 'lucide-react';

const CRM = () => {
  const { getAuthHeaders, API_BASE } = useAuth();
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('All');
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');

  // Form states
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    name: '',
    organization: '',
    role: 'Investor',
    email: '',
    status: 'Lead',
    notes: ''
  });

  // Reminder form states
  const [reminderContactId, setReminderContactId] = useState(null);
  const [reminderForm, setReminderForm] = useState({ title: '', date: '' });

  const roles = ['Investor', 'Mentor', 'Customer', 'Advisor'];
  const statuses = ['Lead', 'Contacted', 'In Discussion', 'Active', 'Inactive'];

  const fetchContacts = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/crm`, { headers: getAuthHeaders() });
      if (res.ok) {
        const data = await res.json();
        setContacts(data);
      } else {
        setError('Failed to fetch CRM contacts.');
      }
    } catch (err) {
      console.error(err);
      setError('Connection error.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContacts();
  }, []);

  const handleCreateContact = async (e) => {
    e.preventDefault();
    setError('');
    setMsg('');
    try {
      const res = await fetch(`${API_BASE}/crm`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(form)
      });
      if (res.ok) {
        const newContact = await res.json();
        setContacts([newContact, ...contacts]);
        setMsg('Contact successfully added.');
        setShowForm(false);
        setForm({
          name: '',
          organization: '',
          role: 'Investor',
          email: '',
          status: 'Lead',
          notes: ''
        });
      } else {
        const errData = await res.json();
        setError(errData.message || 'Error creating contact.');
      }
    } catch (err) {
      setError('Server connection failure.');
    }
  };

  const handleDeleteContact = async (id) => {
    if (!window.confirm('Delete this CRM contact?')) return;
    setError('');
    setMsg('');
    try {
      const res = await fetch(`${API_BASE}/crm/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      if (res.ok) {
        setContacts(contacts.filter(c => c._id !== id));
        setMsg('Contact deleted.');
      } else {
        setError('Failed to delete contact.');
      }
    } catch (err) {
      setError('Connection failure.');
    }
  };

  const handleUpdateStatus = async (id, status) => {
    try {
      const res = await fetch(`${API_BASE}/crm/${id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        const updated = await res.json();
        setContacts(contacts.map(c => c._id === id ? updated : c));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddReminder = async (e) => {
    e.preventDefault();
    if (!reminderForm.title || !reminderForm.date) return;
    setError('');
    try {
      const res = await fetch(`${API_BASE}/crm/${reminderContactId}/reminder`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(reminderForm)
      });
      if (res.ok) {
        const updated = await res.json();
        setContacts(contacts.map(c => c._id === reminderContactId ? updated : c));
        setReminderContactId(null);
        setReminderForm({ title: '', date: '' });
        setMsg('Reminder logged.');
      }
    } catch (err) {
      setError('Failed to log reminder.');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Active': return '#10B981'; // Green
      case 'In Discussion': return '#F59E0B'; // Amber
      case 'Contacted': return '#3B82F6'; // Blue
      case 'Lead': return '#8B5CF6'; // Purple
      default: return 'var(--text-muted)';
    }
  };

  const filteredContacts = activeFilter === 'All' 
    ? contacts 
    : contacts.filter(c => c.role.toLowerCase() === activeFilter.toLowerCase());

  return (
    <div>
      <div className="page-header">
        <div className="page-title">
          <h2>Founder CRM</h2>
          <p>Manage relationships with investors, mentors, early customer advocates, and strategic advisors.</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="btn btn-primary" style={{ display: 'flex', gap: '0.35rem', alignItems: 'center' }}>
          <Plus size={16} />
          <span>Add Contact</span>
        </button>
      </div>

      {msg && (
        <div style={{ color: '#6EE7B7', background: 'rgba(16, 185, 129, 0.15)', padding: '0.75rem 1rem', borderRadius: '8px', marginBottom: '1.5rem', fontSize: '0.85rem' }}>
          {msg}
        </div>
      )}
      {error && (
        <div style={{ color: '#FCA5A5', background: 'rgba(239, 68, 68, 0.15)', padding: '0.75rem 1rem', borderRadius: '8px', marginBottom: '1.5rem', fontSize: '0.85rem' }}>
          {error}
        </div>
      )}

      {showForm && (
        <GlassCard style={{ marginBottom: '2rem', maxWidth: '600px' }}>
          <h3 style={{ fontSize: '1.15rem', marginBottom: '1rem' }}>Create New CRM Entity</h3>
          <form onSubmit={handleCreateContact}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
              <div className="form-group" style={{ margin: 0 }}>
                <label>Name</label>
                <input
                  type="text"
                  className="input-control"
                  placeholder="e.g. Anand Mahindra"
                  value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>
              <div className="form-group" style={{ margin: 0 }}>
                <label>Organization</label>
                <input
                  type="text"
                  className="input-control"
                  placeholder="e.g. Mahindra & Mahindra"
                  value={form.organization}
                  onChange={e => setForm({ ...form, organization: e.target.value })}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
              <div className="form-group" style={{ margin: 0 }}>
                <label>Role</label>
                <select
                  className="input-control"
                  value={form.role}
                  onChange={e => setForm({ ...form, role: e.target.value })}
                >
                  {roles.map(r => <option key={r} value={r}>{r}</option>)}
                </select>
              </div>
              <div className="form-group" style={{ margin: 0 }}>
                <label>Email Address</label>
                <input
                  type="email"
                  className="input-control"
                  placeholder="name@organization.com"
                  value={form.email}
                  onChange={e => setForm({ ...form, email: e.target.value })}
                />
              </div>
            </div>

            <div className="form-group">
              <label>Status</label>
              <select
                className="input-control"
                value={form.status}
                onChange={e => setForm({ ...form, status: e.target.value })}
              >
                {statuses.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>

            <div className="form-group">
              <label>Notes</label>
              <textarea
                className="input-control"
                style={{ height: '80px', resize: 'none' }}
                placeholder="Key conversation insights, funding thresholds..."
                value={form.notes}
                onChange={e => setForm({ ...form, notes: e.target.value })}
              />
            </div>

            <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
              <button type="submit" className="btn btn-primary">Create Contact</button>
              <button type="button" onClick={() => setShowForm(false)} className="btn btn-secondary">Cancel</button>
            </div>
          </form>
        </GlassCard>
      )}

      {/* Filter Tabs */}
      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--card-border)', paddingBottom: '0.75rem' }}>
        {['All', ...roles].map(filter => (
          <button
            key={filter}
            onClick={() => setActiveFilter(filter)}
            className={`btn ${activeFilter === filter ? 'btn-primary' : 'btn-secondary'}`}
            style={{ padding: '0.4rem 1rem', fontSize: '0.82rem' }}
          >
            {filter}
          </button>
        ))}
      </div>

      {loading ? (
        <p style={{ color: 'var(--text-secondary)' }}>Syncing secure CRM directory...</p>
      ) : filteredContacts.length === 0 ? (
        <GlassCard style={{ textAlign: 'center', padding: '3rem 1rem' }}>
          <Users size={40} style={{ color: 'var(--text-muted)', marginBottom: '1rem', opacity: 0.5 }} />
          <h4 style={{ margin: 0 }}>No contacts recorded in this cohort</h4>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '0.25rem' }}>Start building your relationships to track meetings, angel lists, and warm leads.</p>
        </GlassCard>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
          {filteredContacts.map(contact => (
            <GlassCard key={contact._id} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', position: 'relative' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <h3 style={{ fontSize: '1.1rem', margin: 0 }}>{contact.name}</h3>
                  {contact.organization && (
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{contact.organization} &bull; {contact.role}</p>
                  )}
                </div>
                <button 
                  onClick={() => handleDeleteContact(contact._id)}
                  style={{ background: 'none', border: 'none', color: '#EF4444', cursor: 'pointer', opacity: 0.8 }}
                >
                  <Trash2 size={15} />
                </button>
              </div>

              {/* Status Selector Badge */}
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <span 
                  style={{ 
                    fontSize: '0.72rem', 
                    padding: '0.1rem 0.5rem', 
                    borderRadius: '50px', 
                    background: `${getStatusColor(contact.status)}22`, 
                    color: getStatusColor(contact.status),
                    fontWeight: 700
                  }}
                >
                  {contact.status}
                </span>

                <select
                  value={contact.status}
                  onChange={e => handleUpdateStatus(contact._id, e.target.value)}
                  style={{
                    fontSize: '0.7rem',
                    background: 'rgba(255,255,255,0.03)',
                    color: 'var(--text-secondary)',
                    border: '1px solid var(--card-border)',
                    borderRadius: '4px',
                    padding: '0.05rem 0.2rem',
                    cursor: 'pointer'
                  }}
                >
                  {statuses.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>

              {contact.email && (
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  <Mail size={12} />
                  <span>{contact.email}</span>
                </div>
              )}

              {contact.notes && (
                <div style={{ background: 'rgba(255,255,255,0.02)', padding: '0.5rem 0.75rem', borderRadius: '6px', fontSize: '0.85rem', border: '1px dashed var(--card-border)', color: 'var(--text-secondary)' }}>
                  <FileText size={12} style={{ marginRight: '0.35rem', display: 'inline' }} />
                  {contact.notes}
                </div>
              )}

              {/* Reminders section */}
              <div style={{ borderTop: '1px solid var(--card-border)', paddingTop: '0.75rem', marginTop: '0.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>Reminders & Follow-Ups</span>
                  <button 
                    onClick={() => setReminderContactId(reminderContactId === contact._id ? null : contact._id)} 
                    className="btn btn-secondary" 
                    style={{ padding: '0.2rem 0.4rem', fontSize: '0.7rem' }}
                  >
                    + Add
                  </button>
                </div>

                {reminderContactId === contact._id && (
                  <form onSubmit={handleAddReminder} style={{ display: 'grid', gap: '0.5rem', margin: '0.5rem 0', background: 'rgba(255,255,255,0.02)', padding: '0.5rem', borderRadius: '6px' }}>
                    <input
                      type="text"
                      className="input-control"
                      style={{ padding: '0.3rem', fontSize: '0.75rem' }}
                      placeholder="Reminder title (e.g. Send updated pitch deck)"
                      value={reminderForm.title}
                      onChange={e => setReminderForm({ ...reminderForm, title: e.target.value })}
                      required
                    />
                    <input
                      type="date"
                      className="input-control"
                      style={{ padding: '0.3rem', fontSize: '0.75rem' }}
                      value={reminderForm.date}
                      onChange={e => setReminderForm({ ...reminderForm, date: e.target.value })}
                      required
                    />
                    <button type="submit" className="btn btn-primary" style={{ padding: '0.3rem', fontSize: '0.72rem' }}>Save Reminder</button>
                  </form>
                )}

                {contact.reminders && contact.reminders.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                    {contact.reminders.map((r, i) => (
                      <div key={i} style={{ display: 'flex', gap: '0.4rem', alignItems: 'center', fontSize: '0.8rem', color: r.completed ? 'var(--text-muted)' : 'var(--text-secondary)' }}>
                        {r.completed ? <CheckCircle2 size={12} style={{ color: 'var(--success)' }} /> : <AlertCircle size={12} style={{ color: 'var(--warning)' }} />}
                        <span style={{ textDecoration: r.completed ? 'line-through' : 'none' }}>{r.title}</span>
                        <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginLeft: 'auto' }}>
                          {new Date(r.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>No active reminders set.</span>
                )}
              </div>
            </GlassCard>
          ))}
        </div>
      )}
    </div>
  );
};

export default CRM;
