import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { TaskProvider, useTasks } from './context/TaskContext';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import CalendarPage from './pages/CalendarPage';
import Analytics from './pages/Analytics';
import TeamWorkspace from './pages/TeamWorkspace';
import AiAssistant from './pages/AiAssistant';
import Profile from './pages/Profile';
import Settings from './pages/Settings';

// Components
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import CommandPalette from './components/CommandPalette';

// Protected Route Wrapper
const ProtectedRoute = ({ children }) => {
  const { token, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-cyber-dark text-cyan-400 font-mono">
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-cyan-400 border-t-transparent"></div>
          <span className="animate-pulse">LOADING COGNITIVE INTERFACE...</span>
        </div>
      </div>
    );
  }

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

// Layout component to structure pages nicely
const MainLayout = ({ children }) => {
  const { distractionBlocker } = useTasks();

  return (
    <div className="flex h-screen w-screen overflow-hidden transition-colors duration-300 theme-container">
      {/* Sidebar navigation */}
      <Sidebar />

      {/* Main viewport */}
      <div className="relative flex flex-1 flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-y-auto p-4 md:p-6 pb-20 md:pb-6">
          {children}
        </main>
      </div>

      {/* Command Palette Ctrl+K */}
      <CommandPalette />

      {/* Focus Mode distraction-blocker overlay */}
      {distractionBlocker && (
        <FocusOverlay />
      )}
    </div>
  );
};

// Distraction blocker popup overlay
const FocusOverlay = () => {
  const { setDistractionBlocker, pomodoroTime, setPomodoroRunning } = useTasks();

  const formatTime = (time) => {
    const mins = Math.floor(time / 60);
    const secs = time % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleExit = () => {
    if (confirm('Are you sure you want to exit Flow State? This will pause your timer.')) {
      setPomodoroRunning(false);
      setDistractionBlocker(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black bg-opacity-95 text-center font-mono">
      <div className="glass-panel max-w-md p-8 rounded-2xl border border-rose-500 shadow-rose-900/50">
        <div className="mb-4 text-xs tracking-widest text-rose-500 animate-pulse">
          FLOW STATE ACTIVATED // DISTRACTION BLOCKER ACTIVE
        </div>
        
        <h2 className="mb-6 text-6xl font-bold tracking-tight text-white animate-glow-pink">
          {formatTime(pomodoroTime)}
        </h2>

        <p className="mb-8 text-sm text-slate-400">
          Put away your notifications. Focus deeply on your selected task. The overlay will close once the focus block completes.
        </p>

        <button 
          onClick={handleExit}
          className="rounded-lg bg-rose-600 px-6 py-2 text-sm font-semibold text-white transition hover:bg-rose-700"
        >
          Exit Focus Mode
        </button>
      </div>
    </div>
  );
};

function AppContent() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      
      <Route path="/" element={
        <ProtectedRoute>
          <MainLayout>
            <Dashboard />
          </MainLayout>
        </ProtectedRoute>
      } />

      <Route path="/calendar" element={
        <ProtectedRoute>
          <MainLayout>
            <CalendarPage />
          </MainLayout>
        </ProtectedRoute>
      } />

      <Route path="/analytics" element={
        <ProtectedRoute>
          <MainLayout>
            <Analytics />
          </MainLayout>
        </ProtectedRoute>
      } />

      <Route path="/workspace" element={
        <ProtectedRoute>
          <MainLayout>
            <TeamWorkspace />
          </MainLayout>
        </ProtectedRoute>
      } />

      <Route path="/ai" element={
        <ProtectedRoute>
          <MainLayout>
            <AiAssistant />
          </MainLayout>
        </ProtectedRoute>
      } />

      <Route path="/profile" element={
        <ProtectedRoute>
          <MainLayout>
            <Profile />
          </MainLayout>
        </ProtectedRoute>
      } />

      <Route path="/settings" element={
        <ProtectedRoute>
          <MainLayout>
            <Settings />
          </MainLayout>
        </ProtectedRoute>
      } />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <ThemeProvider>
          <TaskProvider>
            <AppContent />
          </TaskProvider>
        </ThemeProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
