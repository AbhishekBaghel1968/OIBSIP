/* =============================================================
 * TASKFLOW AI - SIDEBAR COMPONENT
 * Renders logo area, navigation list, active page indicator,
 * and user session summary.
 * ============================================================= */

import React, { useContext } from 'react';
import { AppContext } from '../context/AppContext';
import { 
  LayoutDashboard, 
  Calendar, 
  BarChart3, 
  Settings, 
  LogOut, 
  CheckSquare,
  Shield
} from 'lucide-react';

const Sidebar = ({ activePage, setActivePage, isOpen, toggleOpen }) => {
  const { currentUser, logoutUser } = useContext(AppContext);

  if (!currentUser) return null;

  const navItems = [
    { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard },
    { id: 'calendar', name: 'Calendar Planner', icon: Calendar },
    { id: 'analytics', name: 'Productivity Analytics', icon: BarChart3 },
    ...(currentUser.role === 'admin' ? [{ id: 'admin', name: 'Admin Console', icon: Shield }] : []),
    { id: 'settings', name: 'App Settings', icon: Settings },
  ];

  const handleNavClick = (pageId) => {
    setActivePage(pageId);
    if (isOpen) toggleOpen(); // Close sidebar overlay on mobile navigation click
  };

  const getInitials = (username) => {
    if (!username) return 'U';
    return username.charAt(0).toUpperCase();
  };

  return (
    <aside className={`app-sidebar ${isOpen ? 'mobile-open' : ''}`}>
      {/* Logo Section */}
      <div className="logo-area">
        <div className="logo-icon">
          <CheckSquare size={20} />
        </div>
        <div className="logo-text">
          <h1>TaskFlow AI</h1>
          <span>Smart Dashboard</span>
        </div>
      </div>

      {/* Nav List */}
      <nav className="sidebar-nav">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => handleNavClick(item.id)}
              className={`nav-item ${activePage === item.id ? 'active' : ''}`}
            >
              <Icon size={18} />
              <span>{item.name}</span>
            </button>
          );
        })}
      </nav>

      {/* User Section */}
      <div className="sidebar-user">
        <div 
          onClick={() => handleNavClick('settings')}
          style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer', flex: 1, overflow: 'hidden' }}
          title="View profile & settings"
        >
          <div className="user-avatar">
            {getInitials(currentUser.username)}
          </div>
          <div className="user-info">
            <p className="user-name">{currentUser.username}</p>
            <span className="user-status">{currentUser.role === 'admin' ? 'Super Administrator' : 'Intern Member'}</span>
          </div>
        </div>
        <button 
          onClick={logoutUser} 
          className="btn-logout" 
          title="Sign Out"
        >
          <LogOut size={18} />
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
