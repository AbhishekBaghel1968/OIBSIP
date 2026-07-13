import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  Calendar, 
  BarChart3, 
  Users, 
  BrainCircuit, 
  User, 
  Settings, 
  LogOut,
  Zap
} from 'lucide-react';

const Sidebar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Calendar', path: '/calendar', icon: Calendar },
    { name: 'Analytics', path: '/analytics', icon: BarChart3 },
    { name: 'Workspace', path: '/workspace', icon: Users },
    { name: 'AI Assistant', path: '/ai', icon: BrainCircuit },
    { name: 'Profile', path: '/profile', icon: User },
    { name: 'Settings', path: '/settings', icon: Settings },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside className="glass-panel hidden h-screen w-64 flex-col border-r p-4 md:flex cyber:border-cyan-500/20 bg-slate-900/5 dark:bg-slate-950/20">
      {/* Brand Logo */}
      <div className="flex items-center gap-2 px-2 py-4">
        <Zap className="h-8 w-8 text-cyan-400 fill-cyan-400 animate-pulse-slow" />
        <span className="text-xl font-bold tracking-tight text-slate-800 dark:text-slate-100 cyber:text-cyan-400 cyber-glow-text">
          TaskFlow AI
        </span>
      </div>

      {/* Gamification mini-widget */}
      {user && (
        <div className="mb-6 rounded-xl bg-slate-100 p-3 text-xs dark:bg-slate-800/60 cyber:bg-purple-950/30 cyber:border cyber:border-purple-500/25">
          <div className="flex items-center justify-between mb-1">
            <span className="font-semibold text-slate-600 dark:text-slate-400 cyber:text-purple-300">Level {user.level} Agent</span>
            <span className="text-cyan-500 font-bold">{user.xp} XP</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700 cyber:bg-slate-900">
            <div 
              className="h-full bg-gradient-to-r from-cyan-400 to-pink-500 transition-all duration-500" 
              style={{ width: `${(user.xp / (user.level * 100)) * 100}%` }}
            ></div>
          </div>
        </div>
      )}

      {/* Nav Links */}
      <nav className="flex-1 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20 dark:bg-blue-500 cyber:bg-gradient-to-r cyber:from-cyan-500/20 cyber:to-pink-500/10 cyber:text-cyan-400 cyber:border cyber:border-cyan-400/40'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/50 dark:hover:text-slate-100 cyber:text-purple-300 cyber:hover:bg-purple-950/20'
                }`
              }
            >
              <Icon className="h-5 w-5 shrink-0" />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Logout button */}
      <button 
        onClick={handleLogout}
        className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-rose-600 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/20 cyber:hover:bg-rose-950/30"
      >
        <LogOut className="h-5 w-5 shrink-0" />
        <span>Logout</span>
      </button>
    </aside>
  );
};

export default Sidebar;
