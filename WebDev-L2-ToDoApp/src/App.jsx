/* =============================================================
 * TASKFLOW AI - APP CENTRAL SHELL
 * Directs navigation pages routing, loads active theme sets,
 * renders notification popups, and handles authorization view.
 * ============================================================= */

import React, { useState, useContext } from 'react';
import { AppContext } from './context/AppContext';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Calendar from './pages/Calendar';
import Analytics from './pages/Analytics';
import Settings from './pages/Settings';
import Admin from './pages/Admin';
import VoiceAssistant from './components/VoiceAssistant';

import { X } from 'lucide-react';

const AppContent = () => {
  const { currentUser, toasts } = useContext(AppContext);

  // Navigation states
  const [activePage, setActivePage] = useState('dashboard');
  const [filterTab, setFilterTab] = useState('all'); // pass down filter tab state
  const [authView, setAuthView] = useState('login'); // 'login' | 'register'
  const [sidebarOpen, setSidebarOpen] = useState(false); // mobile responsive sidebar

  // Handle mobile sidebar toggle overlay
  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const getPageRender = () => {
    switch (activePage) {
      case 'dashboard':
        return <Dashboard filterTab={filterTab} setFilterTab={setFilterTab} />;
      case 'calendar':
        return <Calendar />;
      case 'analytics':
        return <Analytics />;
      case 'admin':
        return currentUser.role === 'admin' ? <Admin /> : <Dashboard filterTab={filterTab} setFilterTab={setFilterTab} />;
      case 'settings':
        return <Settings />;
      default:
        return <Dashboard filterTab={filterTab} setFilterTab={setFilterTab} />;
    }
  };

  // If no user session is authenticated, restrict views to sign-in / signup
  if (!currentUser) {
    return authView === 'login' ? (
      <Login onRegisterNavigate={() => setAuthView('register')} />
    ) : (
      <Register onLoginNavigate={() => setAuthView('login')} />
    );
  }

  return (
    <div className="app-layout">
      {/* Background glowing visual structures */}
      <div className="glow-spot glow-spot-1"></div>
      <div className="glow-spot glow-spot-2"></div>

      {/* Nav Sidebar */}
      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
        isOpen={sidebarOpen}
        toggleOpen={toggleSidebar}
      />

      {/* Mobile Drawer Backdrop overlay */}
      {sidebarOpen && (
        <div
          onClick={toggleSidebar}
          style={{ position: 'fixed', tnop: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', zIndex: 99, cursor: 'pointer' }}
        />
      )}

      {/* Main Workspace container */}
      <main className="app-content">
        <Navbar
          activePage={activePage}
          toggleSidebar={toggleSidebar}
          setActivePage={setActivePage}
        />

        {/* Dynamic page target */}
        <div style={{ flex: 1, zIndex: 2, position: 'relative' }}>
          {getPageRender()}
        </div>
      </main>

      {/* Floating Speech Command FAB */}
      <VoiceAssistant
        setActivePage={setActivePage}
        setFilterTab={setFilterTab}
      />

      {/* Floating Dynamic Toasts Alert Popup containers */}
      <div className="toast-bar-container">
        {toasts.map((toast) => (
          <div key={toast.id} className={`toast-msg toast-${toast.type}`}>
            <span style={{ fontSize: '1rem' }}>
              {toast.type === 'success' ? '✓' : toast.type === 'danger' ? '✖' : toast.type === 'warning' ? '⚠' : 'ℹ'}
            </span>
            <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>{toast.message}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AppContent;
