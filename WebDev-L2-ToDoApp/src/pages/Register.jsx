/* =============================================================
 * TASKFLOW AI - REGISTER PAGE
 * Handles user account creation, credentials checking, and
 * redirects to sign-in page.
 * ============================================================= */

import React, { useState, useContext } from 'react';
import { AppContext } from '../context/AppContext';
import { KeyRound, User, UserPlus, Mail, ShieldAlert } from 'lucide-react';

const Register = ({ onLoginNavigate }) => {
  const { registerUser, triggerToast } = useContext(AppContext);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('user');
  const [adminKey, setAdminKey] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!username.trim() || !email.trim() || !password || !confirmPassword) {
      triggerToast('Please fill in all fields!', 'warning');
      return;
    }
    if (username.trim().length < 3) {
      triggerToast('Username must be at least 3 characters long!', 'warning');
      return;
    }
    if (password.length < 4) {
      triggerToast('Password must be at least 4 characters long!', 'warning');
      return;
    }
    if (password !== confirmPassword) {
      triggerToast('Passwords do not match!', 'danger');
      return;
    }
    if (role === 'admin' && adminKey.trim() !== 'ADMIN123') {
      triggerToast('Access Denied: Invalid Admin Authentication Key.', 'danger');
      return;
    }

    const success = registerUser(username.trim(), password, email.trim(), role, adminKey.trim());
    if (success) {
      onLoginNavigate(); // Navigate to login page
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="glass-card auth-card">
        <div style={{ textAlign: 'center', marginBottom: '1rem' }}>
          <div className="logo-icon" style={{ margin: '0 auto 1rem auto', width: '50px', height: '50px', borderRadius: '14px' }}>
            <UserPlus size={26} />
          </div>
          <h2 style={{ fontFamily: 'Outfit', fontSize: '1.8rem', fontWeight: 800, color: 'var(--text-main)' }}>
            Join TaskFlow AI
          </h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
            Create an account to start organizing your day
          </p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
            <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-sub)' }}>Username</label>
            <div style={{ position: 'relative' }}>
              <User size={16} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                type="text"
                className="input-field"
                style={{ paddingLeft: '2.5rem' }}
                placeholder="Choose a username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                autoComplete="username"
              />
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
            <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-sub)' }}>Email Address</label>
            <div style={{ position: 'relative' }}>
              <Mail size={16} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                type="email"
                className="input-field"
                style={{ paddingLeft: '2.5rem' }}
                placeholder="neo@matrix.io"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
            <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-sub)' }}>Security Clearance (Role)</label>
            <div style={{ position: 'relative' }}>
              <ShieldAlert size={16} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <select
                className="input-field"
                style={{ paddingLeft: '2.5rem', cursor: 'pointer' }}
                value={role}
                onChange={(e) => setRole(e.target.value)}
                required
              >
                <option value="user" style={{ background: 'var(--bg-base)', color: 'var(--text-main)' }}>Standard User</option>
                <option value="admin" style={{ background: 'var(--bg-base)', color: 'var(--text-main)' }}>System Administrator</option>
              </select>
            </div>
          </div>

          {role === 'admin' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', animation: 'fadeIn 0.2s ease' }}>
              <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-sub)' }}>Admin Access Passcode</label>
              <div style={{ position: 'relative' }}>
                <KeyRound size={16} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  type="text"
                  className="input-field"
                  style={{ paddingLeft: '2.5rem' }}
                  placeholder="Enter ADMIN123"
                  value={adminKey}
                  onChange={(e) => setAdminKey(e.target.value)}
                  required={role === 'admin'}
                />
              </div>
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
            <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-sub)' }}>Password</label>
            <div style={{ position: 'relative' }}>
              <KeyRound size={16} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                type="password"
                className="input-field"
                style={{ paddingLeft: '2.5rem' }}
                placeholder="Create a password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="new-password"
              />
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
            <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-sub)' }}>Confirm Password</label>
            <div style={{ position: 'relative' }}>
              <KeyRound size={16} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                type="password"
                className="input-field"
                style={{ paddingLeft: '2.5rem' }}
                placeholder="Confirm your password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                autoComplete="new-password"
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '0.5rem', padding: '0.9rem' }}>
            <UserPlus size={18} />
            <span>Create Account</span>
          </button>
        </form>

        <p style={{ textAlign: 'center', fontSize: '0.85rem', color: 'var(--text-sub)', marginTop: '0.5rem' }}>
          Already have an account?{' '}
          <button
            onClick={onLoginNavigate}
            style={{ background: 'transparent', border: 'none', color: 'var(--accent)', fontWeight: 600, cursor: 'pointer', textDecoration: 'underline' }}
          >
            Sign In
          </button>
        </p>
      </div>
    </div>
  );
};

export default Register;
