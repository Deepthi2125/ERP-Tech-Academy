import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { ArrowLeft, LogOut, RefreshCw, Search, Users, Mail, Clock3, KeyRound } from 'lucide-react';

const API = import.meta.env.VITE_API_BASE_URL || (import.meta.env.DEV ? 'http://127.0.0.1:8000' : '');

export default function AdminDashboard({ onBack }) {
  const [credentials, setCredentials] = useState({ username: '', password: '' });
  const [auth, setAuth] = useState(null);
  const [registrations, setRegistrations] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState('registrations');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [loggingIn, setLoggingIn] = useState(false);
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [passwordMessage, setPasswordMessage] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [changingPassword, setChangingPassword] = useState(false);

  const loadData = async (currentAuth) => {
    setLoading(true);
    setError('');
    try {
      const config = { auth: currentAuth };
      const [registrationResponse, enquiryResponse] = await Promise.all([
        axios.get(`${API}/api/admin/registrations`, config),
        axios.get(`${API}/api/admin/enquiries`, config)
      ]);
      setRegistrations(registrationResponse.data);
      setEnquiries(enquiryResponse.data);
    } catch (err) {
      setError(err.response?.data?.detail || 'Unable to load admin data.');
      if (err.response?.status === 401) {
        setAuth(null);
        setRegistrations([]);
        setEnquiries([]);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (auth) loadData(auth);
  }, [auth]);

  // Verify credentials with the protected backend before opening the dashboard.
  const login = async (event) => {
    event.preventDefault();
    setError('');
    setLoggingIn(true);

    const enteredAuth = {
      username: credentials.username.trim(),
      password: credentials.password
    };

    try {
      // This endpoint returns student data only when HTTP Basic credentials are valid.
      const response = await axios.get(`${API}/api/admin/registrations`, {
        auth: enteredAuth
      });

      // Only set authenticated state after the server has accepted the credentials.
      setRegistrations(response.data);
      setAuth(enteredAuth);
    } catch (err) {
      setAuth(null);
      setRegistrations([]);
      setEnquiries([]);
      if (err.response?.status === 401) {
        setError(err.response?.data?.detail || 'Incorrect admin username or password.');
      } else {
        setError('Could not verify login. Check that the backend is running and try again.');
      }
    } finally {
      setLoggingIn(false);
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await axios.patch(`${API}/api/admin/registrations/${id}/status`, null, {
        auth, params: { status }
      });
      await loadData(auth);
    } catch (err) {
      setError(err.response?.data?.detail || 'Could not update admission status.');
    }
  };

  const updateEnquiryStatus = async (id, status) => {
    try {
      await axios.patch(`${API}/api/admin/enquiries/${id}/status`, null, {
        auth,
        params: { status }
      });
      setEnquiries((current) =>
        current.map((item) => item.id === id ? { ...item, status } : item)
      );
      setError('');
    } catch (err) {
      setError(err.response?.data?.detail || 'Could not update enquiry status.');
    }
  };

  const changePassword = async (event) => {
    event.preventDefault();
    setPasswordMessage('');
    setPasswordError('');
    if (newPassword.length < 8) {
      setPasswordError('Use at least 8 characters for the new password.');
      return;
    }
    setChangingPassword(true);
    try {
      await axios.post(`${API}/api/admin/change-password`, { new_password: newPassword }, { auth });
      setPasswordMessage('Password changed successfully. You are now signed in with the new password.');
      setAuth({ ...auth, password: newPassword });
      setNewPassword('');
      setShowPasswordForm(false);
    } catch (err) {
      setPasswordError(err.response?.data?.detail || 'Could not change the password.');
      if (err.response?.status === 401) {
        setAuth(null);
        setRegistrations([]);
        setEnquiries([]);
      }
    } finally {
      setChangingPassword(false);
    }
  };

  const visibleRegistrations = registrations.filter((item) =>
    `${item.full_name} ${item.email} ${item.phone} ${item.course}`.toLowerCase().includes(search.toLowerCase())
  );
  const visibleEnquiries = enquiries.filter((item) =>
    `${item.full_name} ${item.email} ${item.phone} ${item.interest}`.toLowerCase().includes(search.toLowerCase())
  );

  // Open a Gmail compose window addressed to the selected student.
  const replyViaGmail = (item) => {
    const subject = 'ERP TECH ACADEMY - Course Enquiry';
    const body = `Hello ${item.full_name},\n\nThank you for contacting ERP TECH ACADEMY.\n\nRegarding your enquiry about ${item.interest}, we would be happy to share the details with you. Please let us know a convenient time to connect.\n\nRegards,\nERP TECH ACADEMY\n9703745559\nerptechacademy@gmail.com`;
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(item.email)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.open(gmailUrl, '_blank', 'noopener,noreferrer');
  };

  if (!auth) {
    return (
      <main className="admin-page">
        <button className="admin-back" onClick={onBack}><ArrowLeft size={16}/> Back to website</button>
        <form className="admin-login" onSubmit={login}>
          <div className="admin-mark">ERP</div>
          <div className="section-kicker">RESTRICTED ACCESS</div>
          <h1>Academy admin</h1>
          <p>Sign in to view student registrations and enquiries.</p>
          <label>Username<input value={credentials.username} onChange={(e) => setCredentials({...credentials, username: e.target.value})} required autoComplete="username" /></label>
          <label>Password<input type="password" value={credentials.password} onChange={(e) => setCredentials({...credentials, password: e.target.value})} required autoComplete="current-password" /></label>
          {error && <div className="form-status error">{error}</div>}
          <button className="button primary submit" type="submit" disabled={loggingIn}>
            {loggingIn ? 'Checking credentials...' : 'Sign in'}
          </button>
          <small>Admin access only. Ask the academy owner for login credentials.</small>
        </form>
      </main>
    );
  }

  return (
    <main className="admin-page">
      <header className="admin-header">
        <div><div className="section-kicker">ERP TECH ACADEMY</div><h1>Admin dashboard</h1><p>Manage student registrations and enquiries.</p></div>
        <div className="admin-actions">
          <button className="admin-outline" onClick={() => { setShowPasswordForm(!showPasswordForm); setPasswordMessage(''); setPasswordError(''); }}><KeyRound size={15}/> Change password</button>
          <button className="admin-outline" onClick={() => loadData(auth)}><RefreshCw size={15}/> Refresh</button>
          <button className="admin-outline" onClick={() => {setAuth(null);setCredentials({username:'',password:''});setRegistrations([]);setEnquiries([]);setError('');}}><LogOut size={15}/> Sign out</button>
        </div>
      </header>
      {error && <div className="form-status error">{error}</div>}
      {passwordMessage && <div className="form-status success">{passwordMessage}</div>}
      {showPasswordForm && (
        <form className="enquiry-form" onSubmit={changePassword} style={{ maxWidth: 520, marginBottom: 24 }}>
          <h3>Change admin password</h3>
          <p>Choose a new password with at least 8 characters. Your new password will be stored as a secure hash.</p>
          <label>New password
            <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} minLength="8" maxLength="128" required autoComplete="new-password" placeholder="Enter a new password" />
          </label>
          {passwordError && <div className="form-status error">{passwordError}</div>}
          <button className="button primary submit" disabled={changingPassword}>{changingPassword ? 'Changing...' : 'Update password'}</button>
        </form>
      )}
      <div className="admin-stats">
        <div><Users/><span>Total registrations</span><strong>{registrations.length}</strong></div>
        <div><Clock3/><span>Pending admissions</span><strong>{registrations.filter(x => x.status === 'Pending').length}</strong></div>
        <div><Mail/><span>Total enquiries</span><strong>{enquiries.length}</strong></div>
      </div>
      <div className="admin-toolbar">
        <div className="admin-tabs">
          <button className={tab === 'registrations' ? 'active' : ''} onClick={() => setTab('registrations')}>Registrations</button>
          <button className={tab === 'enquiries' ? 'active' : ''} onClick={() => setTab('enquiries')}>Enquiries</button>
        </div>
        <label className="admin-search"><Search size={16}/><input placeholder="Search name, email, phone..." value={search} onChange={(e) => setSearch(e.target.value)} /></label>
      </div>
      {loading ? <p className="admin-empty">Loading records...</p> : tab === 'registrations' ? (
        <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Student</th><th>Contact</th><th>Course</th><th>Qualification</th><th>Mode</th><th>Status</th></tr></thead>
          <tbody>{visibleRegistrations.map((item) => <tr key={item.id}><td><b>{item.full_name}</b><small>Registration #{item.id}</small></td><td>{item.email}<small>{item.phone}</small></td><td>{item.course}</td><td>{item.qualification}</td><td>{item.mode}</td><td><select value={item.status || 'Pending'} onChange={(e) => updateStatus(item.id, e.target.value)}><option>Pending</option><option>Approved</option><option>Rejected</option></select></td></tr>)}</tbody>
        </table>{visibleRegistrations.length === 0 && <p className="admin-empty">No registrations found.</p>}</div>
      ) : (
        <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Name</th><th>Contact</th><th>Interested in</th><th>Message</th><th>Received</th><th>Reply status</th><th>Reply</th></tr></thead>
          <tbody>{visibleEnquiries.map((item) => <tr key={item.id}><td><b>{item.full_name}</b></td><td>{item.email}<small>{item.phone}</small></td><td>{item.interest}</td><td>{item.message || '—'}</td><td>{new Date(item.created_at).toLocaleDateString()}</td><td><select aria-label={`Reply status for ${item.full_name}`} value={item.status || 'Pending'} onChange={(e) => updateEnquiryStatus(item.id, e.target.value)}><option value="Pending">Pending</option><option value="Replied">Replied</option></select></td><td><button type="button" className="admin-outline" onClick={() => replyViaGmail(item)}><Mail size={15}/> Reply via Gmail</button></td></tr>)}</tbody>
        </table>{visibleEnquiries.length === 0 && <p className="admin-empty">No enquiries found.</p>}</div>
      )}
      <button className="admin-back bottom" onClick={onBack}><ArrowLeft size={16}/> Back to public website</button>
    </main>
  );
}
