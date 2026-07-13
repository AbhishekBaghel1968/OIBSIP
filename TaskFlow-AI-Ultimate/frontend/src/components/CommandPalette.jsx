import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTasks } from '../context/TaskContext';
import { useTheme } from '../context/ThemeContext';
import { Search, Compass, Terminal, CheckCircle2 } from 'lucide-react';

const CommandPalette = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const { tasks, setPomodoroTime, setPomodoroRunning, setSearchQuery } = useTasks();
  const { setTheme } = useTheme();
  const inputRef = useRef(null);

  // Toggle Command Palette on Ctrl + K
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      }
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Autofocus input
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
    } else {
      setQuery('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  // Filter tasks based on query
  const filteredTasks = query
    ? tasks.filter((t) => t.title.toLowerCase().includes(query.toLowerCase())).slice(0, 5)
    : [];

  const handleCommandSubmit = (command) => {
    const term = command.toLowerCase().trim();

    // Check macros
    if (term === '/theme light') {
      setTheme('light');
    } else if (term === '/theme dark') {
      setTheme('dark');
    } else if (term === '/theme cyber') {
      setTheme('cyber');
    } else if (term.startsWith('/focus ')) {
      const minutes = parseInt(term.split(' ')[1]) || 25;
      setPomodoroTime(minutes * 60);
      setPomodoroRunning(true);
    } else if (term === '/clear') {
      setSearchQuery('');
    } else {
      // Treat as search filter
      setSearchQuery(query);
      navigate('/');
    }

    setIsOpen(false);
  };

  const handleNavigate = (path) => {
    navigate(path);
    setIsOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-slate-900/60 p-4 pt-[15vh] backdrop-blur-sm font-sans">
      <div 
        className="glass-panel w-full max-w-xl overflow-hidden rounded-2xl border shadow-2xl bg-white dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search header */}
        <div className="flex items-center border-b px-4 py-3 dark:border-slate-800">
          <Search className="h-5 w-5 text-slate-400" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a command (e.g. /theme cyber) or search tasks..."
            className="ml-3 flex-1 bg-transparent text-sm outline-none placeholder:text-slate-400 text-slate-800 dark:text-slate-100"
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleCommandSubmit(query);
            }}
          />
        </div>

        {/* Dynamic content */}
        <div className="max-h-64 overflow-y-auto p-4 space-y-4 text-xs text-slate-500">
          
          {/* Action Tasks list */}
          {filteredTasks.length > 0 && (
            <div>
              <div className="mb-2 flex items-center gap-1 font-semibold text-slate-400 uppercase tracking-wider text-[10px]">
                <CheckCircle2 className="h-3 w-3" /> Matching Tasks
              </div>
              <div className="space-y-1">
                {filteredTasks.map((t) => (
                  <button
                    key={t._id || t.id}
                    onClick={() => {
                      setSearchQuery(t.title);
                      handleNavigate('/');
                    }}
                    className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300"
                  >
                    <span>{t.title}</span>
                    <span className="text-[10px] uppercase bg-slate-200 dark:bg-slate-800 px-2 py-0.5 rounded">{t.priority}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quick links */}
          <div>
            <div className="mb-2 flex items-center gap-1 font-semibold text-slate-400 uppercase tracking-wider text-[10px]">
              <Compass className="h-3 w-3" /> Navigation Jumps
            </div>
            <div className="grid grid-cols-2 gap-1 sm:grid-cols-3">
              <button onClick={() => handleNavigate('/')} className="rounded-lg px-3 py-2 text-left hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300">Dashboard</button>
              <button onClick={() => handleNavigate('/calendar')} className="rounded-lg px-3 py-2 text-left hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300">Calendar</button>
              <button onClick={() => handleNavigate('/analytics')} className="rounded-lg px-3 py-2 text-left hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300">Analytics</button>
              <button onClick={() => handleNavigate('/workspace')} className="rounded-lg px-3 py-2 text-left hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300">Workspaces</button>
              <button onClick={() => handleNavigate('/ai')} className="rounded-lg px-3 py-2 text-left hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300">AI Chatbot</button>
              <button onClick={() => handleNavigate('/profile')} className="rounded-lg px-3 py-2 text-left hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300">Agent Profile</button>
            </div>
          </div>

          {/* Slash Commands macros */}
          <div>
            <div className="mb-2 flex items-center gap-1 font-semibold text-slate-400 uppercase tracking-wider text-[10px]">
              <Terminal className="h-3 w-3" /> Theme / focus macros
            </div>
            <div className="space-y-1 font-mono text-[11px]">
              <button onClick={() => handleCommandSubmit('/theme cyber')} className="flex w-full justify-between px-3 py-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400">
                <span>/theme cyber</span>
                <span>Activate Neon grid layout</span>
              </button>
              <button onClick={() => handleCommandSubmit('/theme dark')} className="flex w-full justify-between px-3 py-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400">
                <span>/theme dark</span>
                <span>Activate Dark space theme</span>
              </button>
              <button onClick={() => handleCommandSubmit('/theme light')} className="flex w-full justify-between px-3 py-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400">
                <span>/theme light</span>
                <span>Activate Light layout</span>
              </button>
              <button onClick={() => handleCommandSubmit('/focus 25')} className="flex w-full justify-between px-3 py-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400">
                <span>/focus [mins]</span>
                <span>Trigger Pomodoro focus block</span>
              </button>
            </div>
          </div>

        </div>

        {/* Footer info */}
        <div className="flex justify-between border-t px-4 py-2 text-[10px] text-slate-400 dark:border-slate-800">
          <span>Search with search keywords</span>
          <span>Press <kbd className="font-semibold">ESC</kbd> to exit</span>
        </div>
      </div>
      
      {/* Background click listener */}
      <div className="fixed inset-0 -z-10" onClick={() => setIsOpen(false)}></div>
    </div>
  );
};

export default CommandPalette;
