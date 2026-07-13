import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTasks } from '../context/TaskContext';
import { useTheme } from '../context/ThemeContext';
import { NavLink } from 'react-router-dom';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Mic, 
  MicOff,
  Briefcase,
  Plus,
  Flame,
  Menu,
  X,
  Sparkles,
  Search
} from 'lucide-react';

const Header = () => {
  const { user } = useAuth();
  const { theme } = useTheme();
  const { 
    workspaces, 
    activeWorkspace, 
    setActiveWorkspace, 
    createWorkspace,
    pomodoroTime,
    setPomodoroTime,
    pomodoroRunning,
    setPomodoroRunning,
    pomodoroMode,
    setPomodoroMode,
    setDistractionBlocker
  } = useTasks();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [newWorkspaceName, setNewWorkspaceName] = useState('');
  const [showWorkspaceModal, setShowWorkspaceModal] = useState(false);
  
  // Voice command states
  const [voiceActive, setVoiceActive] = useState(false);
  const [voiceText, setVoiceText] = useState('');

  // Pomodoro Math helper
  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Workspace trigger
  const handleCreateWorkspaceSubmit = async (e) => {
    e.preventDefault();
    if (newWorkspaceName.trim()) {
      await createWorkspace(newWorkspaceName);
      setNewWorkspaceName('');
      setShowWorkspaceModal(false);
    }
  };

  // Web Speech API controller
  const startVoiceCommand = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Speech Recognition is not supported by your current browser. Try Chrome or Edge!');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    setVoiceActive(true);
    setVoiceText('Listening for command...');

    recognition.start();

    recognition.onresult = async (event) => {
      const transcript = event.results[0][0].transcript;
      setVoiceText(`Heard: "${transcript}"`);
      
      // Dispatch voice command transcript to backend
      try {
        const res = await fetch('/api/smart/voice-command', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('taskflow_token')}`
          },
          body: JSON.stringify({ transcript })
        });
        
        if (res.ok) {
          const data = await res.json();
          setVoiceText(`Executed: ${data.message}`);
          
          // Custom frontend command triggers
          if (data.action === 'start_focus') {
            setPomodoroRunning(true);
            setDistractionBlocker(true);
          } else if (data.action === 'filter_high') {
            window.location.reload(); // Quick refresh or state update
          }
        }
      } catch (err) {
        console.error(err);
        setVoiceText('Failed parsing command.');
      }
    };

    recognition.onerror = (event) => {
      console.error(event.error);
      setVoiceText('Error listening.');
      setVoiceActive(false);
    };

    recognition.onend = () => {
      setTimeout(() => {
        setVoiceActive(false);
        setVoiceText('');
      }, 4000);
    };
  };

  return (
    <header className="glass-panel z-30 flex items-center justify-between border-b px-4 py-3 md:px-6 cyber:border-cyan-500/20 bg-slate-900/5 dark:bg-slate-950/20">
      
      {/* Mobile Menu Toggle & Title */}
      <div className="flex items-center gap-3">
        <button 
          onClick={() => setMobileMenuOpen(true)}
          className="rounded-lg p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 md:hidden"
        >
          <Menu className="h-6 w-6" />
        </button>
        <div className="hidden flex-col md:flex">
          <h1 className="text-sm font-semibold text-slate-500 dark:text-slate-400 cyber:text-purple-300">
            Welcome back,
          </h1>
          <span className="text-lg font-bold text-slate-800 dark:text-slate-100 cyber:text-cyan-300">
            {user?.username || 'Agent'}
          </span>
        </div>
      </div>

      {/* Pomodoro Timer Bar widget */}
      <div className="flex items-center gap-2 rounded-xl bg-slate-100 px-3 py-1.5 text-xs dark:bg-slate-800/80 cyber:bg-purple-950/40 cyber:border cyber:border-purple-500/30">
        <span className="font-mono text-sm font-semibold text-slate-700 dark:text-slate-200 cyber:text-pink-400">
          {formatTime(pomodoroTime)}
        </span>
        <span className="text-[10px] uppercase text-slate-400 font-medium tracking-wider hidden sm:inline">
          ({pomodoroMode})
        </span>
        <div className="flex gap-1 border-l border-slate-300 pl-2 dark:border-slate-700">
          <button 
            onClick={() => setPomodoroRunning(!pomodoroRunning)}
            className="rounded p-1 hover:bg-slate-200 dark:hover:bg-slate-700 cyber:hover:bg-purple-800/40"
          >
            {pomodoroRunning ? <Pause className="h-3.5 w-3.5 text-amber-500" /> : <Play className="h-3.5 w-3.5 text-emerald-500" />}
          </button>
          <button 
            onClick={() => {
              setPomodoroRunning(false);
              setPomodoroTime(pomodoroMode === 'focus' ? 25 * 60 : 5 * 60);
            }}
            className="rounded p-1 hover:bg-slate-200 dark:hover:bg-slate-700 cyber:hover:bg-purple-800/40"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
          <button 
            onClick={() => setDistractionBlocker(true)}
            className="ml-1 rounded bg-rose-600 px-2 py-0.5 text-[10px] font-semibold text-white hover:bg-rose-700"
          >
            Blocker
          </button>
        </div>
      </div>

      {/* Workspace Selector & Action Buttons */}
      <div className="flex items-center gap-3">
        {/* Workspace select */}
        <div className="relative flex items-center gap-1">
          <Briefcase className="h-4 w-4 text-slate-400 hidden sm:inline" />
          <select
            value={activeWorkspace}
            onChange={(e) => setActiveWorkspace(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-semibold outline-none dark:border-slate-700 dark:bg-slate-800 cyber:border-cyan-400/40 cyber:bg-slate-900 cyber:text-cyan-300"
          >
            <option value="">Personal Board</option>
            {workspaces.map(w => (
              <option key={w._id || w.id} value={w._id || w.id}>{w.name}</option>
            ))}
          </select>
          <button 
            onClick={() => setShowWorkspaceModal(true)}
            className="rounded bg-slate-200 p-1 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600 cyber:bg-cyan-500/10 cyber:text-cyan-400"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Command palette hint */}
        <div className="hidden items-center text-[10px] text-slate-400 font-mono border border-slate-200 dark:border-slate-800 rounded px-1.5 py-0.5 lg:flex">
          Ctrl + K
        </div>

        {/* Voice Trigger */}
        <button 
          onClick={startVoiceCommand}
          className={`relative rounded-full p-2 text-white ${
            voiceActive ? 'bg-red-500 animate-pulse' : 'bg-cyan-600 hover:bg-cyan-700 cyber:bg-cyan-500/25 cyber:border cyber:border-cyan-400 cyber:text-cyan-400'
          }`}
        >
          {voiceActive ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
          {voiceText && (
            <div className="absolute right-0 top-10 w-48 rounded bg-slate-900 px-2 py-1 text-[10px] text-white shadow font-mono">
              {voiceText}
            </div>
          )}
        </button>
      </div>

      {/* Create Workspace Modal Popup */}
      {showWorkspaceModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="glass-panel w-full max-w-sm rounded-xl p-6 shadow-lg bg-white dark:bg-slate-800">
            <h3 className="mb-4 text-base font-bold">Create Team Workspace</h3>
            <form onSubmit={handleCreateWorkspaceSubmit} className="space-y-4">
              <input
                type="text"
                value={newWorkspaceName}
                onChange={(e) => setNewWorkspaceName(e.target.value)}
                placeholder="Workspace name (e.g. Acme Marketing)"
                className="w-full rounded-lg border p-2 text-sm outline-none dark:border-slate-700 dark:bg-slate-950"
                required
              />
              <div className="flex justify-end gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setShowWorkspaceModal(false)}
                  className="rounded-lg border px-4 py-2 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
                >
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Mobile Drawer Navigation Sidebar */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex bg-black bg-opacity-60 md:hidden">
          <div className="glass-panel relative flex w-64 flex-col bg-slate-900 p-6 text-white">
            <button 
              onClick={() => setMobileMenuOpen(false)}
              className="absolute right-4 top-4"
            >
              <X className="h-6 w-6 text-slate-400" />
            </button>
            <div className="mb-8 flex items-center gap-2">
              <Sparkles className="h-6 w-6 text-cyan-400" />
              <span className="text-lg font-bold">TaskFlow AI</span>
            </div>
            
            <nav className="flex-1 space-y-4">
              <NavLink to="/" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-3 text-sm font-medium">Dashboard</NavLink>
              <NavLink to="/calendar" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-3 text-sm font-medium">Calendar</NavLink>
              <NavLink to="/analytics" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-3 text-sm font-medium">Analytics</NavLink>
              <NavLink to="/workspace" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-3 text-sm font-medium">Workspace</NavLink>
              <NavLink to="/ai" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-3 text-sm font-medium">AI Assistant</NavLink>
              <NavLink to="/profile" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-3 text-sm font-medium">Profile</NavLink>
              <NavLink to="/settings" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-3 text-sm font-medium">Settings</NavLink>
            </nav>
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;
