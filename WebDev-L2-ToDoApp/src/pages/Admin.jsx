import React, { useContext, useState } from 'react';
import { AppContext } from '../context/AppContext';
import { 
  Users, 
  Layers, 
  Activity, 
  ShieldCheck, 
  Trash2, 
  ArrowLeftRight, 
  Terminal, 
  Search 
} from 'lucide-react';

const Admin = () => {
  const { 
    users, 
    currentUser, 
    allTasks, 
    globalLogs, 
    toggleUserRole, 
    deleteUserAccount 
  } = useContext(AppContext);

  const [searchQuery, setSearchQuery] = useState('');

  // Filter users by search query (username or email)
  const filteredUsers = users.filter((u) => 
    u.username.toLowerCase().includes(searchQuery.toLowerCase()) || 
    (u.email || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Formatter for logs timestamp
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
    <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.5rem' }} className="admin-grid">
      <style>{`
        @media (min-width: 992px) {
          .admin-grid {
            grid-template-columns: 2fr 1fr !important;
          }
        }
        .admin-table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
          font-size: 0.9rem;
        }
        .admin-table th {
          padding: 0.85rem 1rem;
          color: var(--text-muted);
          font-weight: 600;
          border-bottom: 1px solid var(--border-color);
        }
        .admin-table td {
          padding: 1rem;
          border-bottom: 1px solid var(--border-color);
          color: var(--text-main);
          vertical-align: middle;
        }
        .admin-badge {
          display: inline-flex;
          align-items: center;
          padding: 0.25rem 0.6rem;
          border-radius: 6px;
          font-size: 0.75rem;
          font-weight: 600;
        }
        .admin-badge-admin {
          background: rgba(139, 92, 246, 0.15);
          color: #a78bfa;
          border: 1px solid rgba(139, 92, 246, 0.3);
        }
        .admin-badge-user {
          background: rgba(59, 130, 246, 0.15);
          color: #60a5fa;
          border: 1px solid rgba(59, 130, 246, 0.3);
        }
        .admin-badge-status {
          background: rgba(16, 185, 129, 0.12);
          color: var(--success);
        }
        .btn-action {
          padding: 0.4rem 0.7rem;
          font-size: 0.75rem;
          border-radius: var(--radius-sm);
        }
        .terminal-console {
          background: var(--bg-input);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          font-family: monospace;
          font-size: 0.8rem;
          padding: 1rem;
          height: 380px;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }
        .terminal-line {
          line-height: 1.4;
          word-break: break-all;
        }
        .terminal-line.success {
          color: #10b981;
        }
        .terminal-line.danger {
          color: #ef4444;
        }
        .terminal-line.info {
          color: #a78bfa;
        }
        .terminal-line.warning {
          color: #f59e0b;
        }
      `}</style>

      {/* LEFT COLUMN: Telemetry Dashboard & User Management */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        
        {/* Core Telemetry metrics row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '1rem' }}>
          <section className="glass-card" style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: 0, padding: '1.25rem' }}>
            <div className="logo-icon" style={{ background: 'rgba(99, 102, 241, 0.15)', color: 'var(--accent)', boxShadow: 'none' }}>
              <Users size={22} />
            </div>
            <div>
              <h3 style={{ fontSize: '1.5rem', fontWeight: 800, lineHeight: 1.1 }}>{users.length}</h3>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Registered Users</p>
            </div>
          </section>

          <section className="glass-card" style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: 0, padding: '1.25rem' }}>
            <div className="logo-icon" style={{ background: 'rgba(16, 185, 129, 0.15)', color: 'var(--success)', boxShadow: 'none' }}>
              <Layers size={22} />
            </div>
            <div>
              <h3 style={{ fontSize: '1.5rem', fontWeight: 800, lineHeight: 1.1 }}>{allTasks.length}</h3>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Total active tasks</p>
            </div>
          </section>

          <section className="glass-card" style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: 0, padding: '1.25rem' }}>
            <div className="logo-icon" style={{ background: 'rgba(139, 92, 246, 0.15)', color: 'var(--accent-secondary)', boxShadow: 'none' }}>
              <Activity size={22} />
            </div>
            <div>
              <h3 style={{ fontSize: '1.5rem', fontWeight: 800, lineHeight: 1.1 }}>{globalLogs.length}</h3>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Audit Trail records</p>
            </div>
          </section>
        </div>

        {/* User Management Section */}
        <section className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', marginBottom: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontFamily: 'Outfit', fontSize: '1.2rem', fontWeight: 700 }}>
              <ShieldCheck size={18} style={{ color: 'var(--accent)' }} /> User clearance center
            </h3>

            {/* Search filter */}
            <div style={{ position: 'relative', width: '220px' }}>
              <Search size={14} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                type="text"
                className="input-field"
                style={{ paddingLeft: '2rem', paddingTop: '0.45rem', paddingBottom: '0.45rem', fontSize: '0.8rem', borderRadius: '8px' }}
                placeholder="Search operators..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <div style={{ overflowX: 'auto', border: '1px solid var(--border-color)', borderRadius: '12px' }}>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Operator</th>
                  <th>Email</th>
                  <th>Clearance</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Operations</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan="5" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>
                      No user accounts found matching query.
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((user) => {
                    const isSelf = user.username.toLowerCase() === currentUser.username.toLowerCase();
                    return (
                      <tr key={user.username}>
                        <td>
                          <div style={{ fontWeight: 700, color: 'var(--text-main)' }}>{user.username}</div>
                          <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Registered: {user.registeredAt ? formatDate(user.registeredAt) : '2026'}</div>
                        </td>
                        <td>{user.email || `${user.username}@taskflow.ai`}</td>
                        <td>
                          <span className={`admin-badge ${user.role === 'admin' ? 'admin-badge-admin' : 'admin-badge-user'}`}>
                            {user.role === 'admin' ? 'ADMIN' : 'USER'}
                          </span>
                        </td>
                        <td>
                          <span className="admin-badge admin-badge-status">Active</span>
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: '0.4rem', justifyContent: 'flex-end', alignItems: 'center' }}>
                            {isSelf ? (
                              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontStyle: 'italic', paddingRight: '0.5rem' }}>Active Session</span>
                            ) : (
                              <>
                                <button 
                                  onClick={() => toggleUserRole(user.username)}
                                  className="btn btn-secondary btn-action"
                                  title="Swap Clearance Role"
                                >
                                  <ArrowLeftRight size={12} style={{ color: 'var(--accent)' }} /> <span>Swap</span>
                                </button>
                                <button 
                                  onClick={() => {
                                    if (window.confirm(`Are you sure you want to permanently delete user "${user.username}" and all of their tasks?`)) {
                                      deleteUserAccount(user.username);
                                    }
                                  }}
                                  className="btn btn-danger btn-action"
                                  style={{ padding: '0.4rem' }}
                                  title="Delete Profile"
                                >
                                  <Trash2 size={12} />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>

      </div>

      {/* RIGHT COLUMN: Global Audit Logs */}
      <section className="glass-card" style={{ display: 'flex', flexDirection: 'column', height: 'fit-content', marginBottom: 0 }}>
        <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontFamily: 'Outfit', fontSize: '1.2rem', fontWeight: 700, marginBottom: '1rem' }}>
          <Terminal size={18} style={{ color: 'var(--accent)' }} /> Security Audit Logs
        </h3>

        <div className="terminal-console">
          {globalLogs.length === 0 ? (
            <div className="terminal-line warning">[SYS_WARN] No activity logs registered.</div>
          ) : (
            globalLogs.map((log) => {
              let logClass = '';
              if (log.action === 'Register' || log.action === 'Role Swap') {
                logClass = 'info';
              } else if (log.action === 'User Deleted' || log.action === 'Task Deleted' || log.action === 'Admin Register Attempt Fail') {
                logClass = 'danger';
              } else if (log.action === 'Login' || log.action === 'Task Completed') {
                logClass = 'success';
              } else if (log.action === 'Logout' || log.action === 'Task Incomplete') {
                logClass = 'warning';
              }

              return (
                <div key={log.id} className={`terminal-line ${logClass}`}>
                  [{formatDate(log.timestamp)} {formatTime(log.timestamp)}] [{log.userId}] {log.action}: {log.details}
                </div>
              );
            })
          )}
        </div>
      </section>

    </div>
  );
};

export default Admin;
