/* =============================================================
 * TASKFLOW AI - NAVBAR COMPONENT
 * Renders page title, mobile hamburger menu toggles, and
 * a multi-theme cycle selector button.
 * ============================================================= */

import React, { useContext } from 'react';
import { AppContext } from '../context/AppContext';
import { Menu, Sun, Moon, Zap, User } from 'lucide-react';

const Navbar = ({ activePage, toggleSidebar, setActivePage }) => {
  const { theme, setTheme, currentUser, triggerToast } = useContext(AppContext);

  if (!currentUser) return null;

  // Resolve headers based on page state
  const pageTitles = {
    dashboard: 'Task Workspace',
    calendar: 'Calendar Scheduler',
    analytics: 'Productivity Analytics',
    settings: 'App Configurations',
  };

  const getPageTitle = () => {
    return pageTitles[activePage] || 'TaskFlow AI';
  };

  // Cyling theme logic
  const handleThemeCycle = () => {
    let nextTheme = 'dark';
    if (theme === 'dark') nextTheme = 'light';
    else if (theme === 'light') nextTheme = 'cyber';
    else nextTheme = 'dark';

    setTheme(nextTheme);
    triggerToast(`Theme set to: ${nextTheme.toUpperCase()}`, 'info');
  };

  const getThemeIcon = () => {
    if (theme === 'light') return <Sun size={18} />;
    if (theme === 'cyber') return <Zap size={18} style={{ color: '#00ffcc' }} />;
    return <Moon size={18} />;
  };

  return (
    <header className="app-navbar glass-card" style={{ padding: '1rem 1.5rem', marginBottom: '1.5rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        {/* Hamburger trigger for mobile */}
        <button
          onClick={toggleSidebar}
          className="btn btn-secondary nav-mobile-toggle"
          style={{ padding: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          aria-label="Toggle Navigation Sidebar"
        >
          <Menu size={20} />
        </button>

        <div className="nav-title">
          <h2 style={{ fontSize: '1.4rem', fontWeight: 700 }}>{getPageTitle()}</h2>
        </div>
      </div>

      <div className="nav-actions">
        {/* Multi-theme Quick Toggler */}
        <button
          onClick={handleThemeCycle}
          className="btn btn-secondary"
          style={{ padding: '0.6rem', minWidth: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          title={`Cycle Theme (Current: ${theme})`}
        >
          {getThemeIcon()}
        </button>

        {/* Small Profile Info Clickable Button */}
        <button
          onClick={() => setActivePage && setActivePage('settings')}
          style={{ display: 'flex', alignItems: 'center', gap: '0.50rem', padding: '0.4rem 0.8rem', background: 'var(--bg-input)', borderRadius: '8px', border: '1px solid var(--border-color)', cursor: 'pointer', color: 'var(--text-main)', outline: 'none' }}
          title="View profile & settings"
        >
          <User size={14} style={{ color: 'var(--accent)' }} />
          <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>
            {currentUser.username}
          </span>
        </button>
      </div>

      {/* Hide navbar toggle button on desktop via CSS directly */}
      <style>{`
        .nav-mobile-toggle {
          display: none;
          background: transparent;
          border: none;
          color: var(--text-main);
          cursor: pointer;
        }
        @media (max-width: 992px) {
          .nav-mobile-toggle {
            display: block;
          }
        }
      `}</style>
    </header>
  );
};

export default Navbar;
