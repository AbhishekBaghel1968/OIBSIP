/* =============================================================
 * TASKFLOW AI - CONFIGURATION & SETTINGS PAGE
 * Houses theme configurations, notification toggles, backup
 * exporters (PDF, CSV, JSON), and scrollable activity trackers.
 * ============================================================= */

import React, { useContext, useState } from 'react';
import { AppContext } from '../context/AppContext';
import { 
  Download, 
  Settings as SettingsIcon, 
  User, 
  Activity, 
  Bell, 
  FileJson, 
  FileSpreadsheet, 
  FileText 
} from 'lucide-react';

const Settings = () => {
  const { 
    theme, 
    setTheme, 
    currentUser, 
    tasks, 
    logs, 
    triggerToast 
  } = useContext(AppContext);

  const [notifPermission, setNotifPermission] = useState(
    'Notification' in window ? Notification.permission : 'unsupported'
  );

  // Theme Toggler
  const handleThemeChange = (e) => {
    setTheme(e.target.value);
    triggerToast(`Theme set to ${e.target.value.toUpperCase()}`, 'info');
  };

  // Notification Perms Tigger
  const requestNotifications = () => {
    if (!('Notification' in window)) {
      triggerToast('Desktop Notifications are not supported in this browser.', 'warning');
      return;
    }

    Notification.requestPermission().then(permission => {
      setNotifPermission(permission);
      if (permission === 'granted') {
        new Notification('TaskFlow AI Notifications Enabled!', {
          body: 'You will now receive task due reminders.',
          icon: '/favicon.svg'
        });
        triggerToast('Notification access granted!', 'success');
      } else {
        triggerToast('Notification access denied/blocked.', 'warning');
      }
    });
  };

  // 1. JSON Backup Export
  const exportJSON = () => {
    if (tasks.length === 0) {
      triggerToast('No tasks to export!', 'warning');
      return;
    }
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(tasks, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `taskflow_backup_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    triggerToast('JSON export complete!', 'success');
  };

  // 2. CSV Backup Export
  const exportCSV = () => {
    if (tasks.length === 0) {
      triggerToast('No tasks to export!', 'warning');
      return;
    }
    const headers = ['id', 'text', 'priority', 'category', 'completed', 'createdAt', 'completedAt', 'dueDate', 'dueTime', 'duration'];
    const rows = tasks.map(t => [
      t.id,
      `"${t.text.replace(/"/g, '""')}"`,
      t.priority,
      t.category || 'Personal',
      t.completed,
      t.createdAt,
      t.completedAt || '',
      t.dueDate || '',
      t.dueTime || '',
      t.duration || 30
    ]);
    const csvContent = [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const dataStr = "data:text/csv;charset=utf-8," + encodeURIComponent(csvContent);
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `taskflow_backup_${Date.now()}.csv`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    triggerToast('CSV export complete!', 'success');
  };

  // 3. PDF print trigger
  const exportPDF = () => {
    if (tasks.length === 0) {
      triggerToast('No tasks available for PDF export!', 'warning');
      return;
    }
    triggerToast('Opening browser print utility. Save as PDF...', 'info');
    setTimeout(() => {
      window.print();
    }, 500);
  };

  // Format Helper
  const formatTime = (isoString) => {
    return new Date(isoString).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      second: '2-digit',
      hour12: true
    });
  };

  const formatDate = (isoString) => {
    return new Date(isoString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.5rem' }} className="settings-grid">
      <style>{`
        @media (min-width: 768px) {
          .settings-grid {
            grid-template-columns: 1.25fr 1fr !important;
          }
        }
      `}</style>

      {/* LEFT COLUMN: Configurations & Backups */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        
        {/* Profile Card */}
        <section className="glass-card" style={{ display: 'flex', gap: '1.25rem', alignItems: 'center', marginBottom: 0 }}>
          <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: 'var(--accent-gradient)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '1.8rem', display: 'flex', justifyContent: 'center' }}>
            {currentUser ? currentUser.username.charAt(0).toUpperCase() : 'U'}
          </div>
          <div>
            <h3 style={{ fontFamily: 'Outfit', fontSize: '1.2rem', fontWeight: 800 }}>{currentUser?.username}</h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Role: <span style={{ fontWeight: 600, color: currentUser?.role === 'admin' ? 'var(--accent)' : 'var(--text-sub)' }}>{currentUser?.role === 'admin' ? 'Super Administrator' : 'Standard User'}</span>
            </p>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
              Email: {currentUser?.email || `${currentUser?.username}@taskflow.ai`}
            </p>
          </div>
        </section>

        {/* Global Settings Configuration */}
        <section className="glass-card" style={{ marginBottom: 0 }}>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontFamily: 'Outfit', fontSize: '1.15rem', fontWeight: 700, marginBottom: '1.25rem' }}>
            <SettingsIcon size={16} style={{ color: 'var(--accent)' }} /> App Preferences
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {/* Theme Selector */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
              <div>
                <h4 style={{ fontSize: '0.9rem', fontWeight: 600 }}>Color Theme</h4>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Cycle or select UI dashboard palette</p>
              </div>
              <select className="form-select" value={theme} onChange={handleThemeChange} aria-label="Select Theme">
                <option value="dark">Dark Theme</option>
                <option value="light">Light Theme</option>
                <option value="cyber">Cyberpunk Theme</option>
              </select>
            </div>

            <hr style={{ border: 'none', borderTop: '1px solid var(--border-color)' }} />

            {/* Notifications configuration */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
              <div>
                <h4 style={{ fontSize: '0.9rem', fontWeight: 600 }}>Desktop Notifications</h4>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  State: {notifPermission.toUpperCase()}
                </p>
              </div>
              <button 
                onClick={requestNotifications} 
                className="btn btn-secondary btn-sm"
                disabled={notifPermission === 'granted'}
              >
                <Bell size={14} /> <span>{notifPermission === 'granted' ? 'Enabled' : 'Grant Access'}</span>
              </button>
            </div>
          </div>
        </section>

        {/* Backup Exporter options */}
        <section className="glass-card" style={{ marginBottom: 0 }}>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontFamily: 'Outfit', fontSize: '1.15rem', fontWeight: 700, marginBottom: '1.25rem' }}>
            <Download size={16} style={{ color: 'var(--accent)' }} /> Data Backup & Export
          </h3>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
            Securely backup your workspace catalog. Choose a format to download offline.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '0.75rem' }}>
            <button onClick={exportJSON} className="btn btn-secondary" style={{ padding: '0.75rem 0.5rem', display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: '0.85rem' }}>
              <FileJson size={20} style={{ color: 'var(--accent)' }} />
              <span>JSON Backup</span>
            </button>
            <button onClick={exportCSV} className="btn btn-secondary" style={{ padding: '0.75rem 0.5rem', display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: '0.85rem' }}>
              <FileSpreadsheet size={20} style={{ color: 'var(--success)' }} />
              <span>CSV Sheet</span>
            </button>
            <button onClick={exportPDF} className="btn btn-secondary" style={{ padding: '0.75rem 0.5rem', display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: '0.85rem' }}>
              <FileText size={20} style={{ color: 'var(--danger)' }} />
              <span>Print PDF</span>
            </button>
          </div>
        </section>

      </div>

      {/* RIGHT COLUMN: Activity Logs viewer */}
      <section className="glass-card" style={{ display: 'flex', flexDirection: 'column', height: 'fit-content', maxHeight: '495px', marginBottom: 0 }}>
        <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontFamily: 'Outfit', fontSize: '1.15rem', fontWeight: 700, marginBottom: '1rem' }}>
          <Activity size={16} style={{ color: 'var(--accent)' }} /> System Activity Logs
        </h3>
        
        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.6rem', paddingRight: '0.2rem' }}>
          {logs.length === 0 ? (
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textAlign: 'center', margin: '2rem 0' }}>No actions recorded yet.</p>
          ) : (
            logs.map((log) => (
              <div 
                key={log.id} 
                style={{ 
                  padding: '0.6rem 0.8rem', 
                  background: 'var(--bg-input)', 
                  border: '1px solid var(--border-color)', 
                  borderRadius: '8px', 
                  fontSize: '0.8rem',
                  lineHeight: 1.35
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.2rem' }}>
                  <span style={{ fontWeight: 700, color: 'var(--accent)' }}>{log.action}</span>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                    {formatDate(log.timestamp)} {formatTime(log.timestamp)}
                  </span>
                </div>
                <p style={{ color: 'var(--text-main)' }}>{log.details}</p>
              </div>
            ))
          )}
        </div>
      </section>

    </div>
  );
};

export default Settings;
