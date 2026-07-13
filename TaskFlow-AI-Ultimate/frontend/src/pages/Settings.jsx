import React, { useState, useEffect } from 'react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useTasks } from '../context/TaskContext';
import { 
  Settings as SettingsIcon, 
  Eye, 
  Volume2, 
  Bell, 
  Globe,
  Check,
  BrainCircuit
} from 'lucide-react';

const Settings = () => {
  const { 
    theme, 
    setTheme, 
    glassmorphism, 
    setGlassmorphism,
    soundEnabled,
    setSoundEnabled
  } = useTheme();

  const { user, token, updateProfileSettings } = useAuth();
  const { activeSound, setActiveSound, soundVolume, setSoundVolume } = useTasks();

  const [aiConfigured, setAiConfigured] = useState(false);

  useEffect(() => {
    const checkAiStatus = async () => {
      if (!token) return;
      try {
        const res = await fetch('/api/ai/status', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        if (res.ok) {
          const data = await res.json();
          setAiConfigured(data.configured);
        }
      } catch (err) {
        console.error(err);
      }
    };
    checkAiStatus();
  }, [token]);
  
  // Local settings fields
  const [activeLanguage, setActiveLanguage] = useState(() => {
    return user?.languages || 'en';
  });

  const [notificationGranted, setNotificationGranted] = useState(() => {
    return Notification.permission === 'granted';
  });

  // Handle HTML5 Notification Permission Request
  const requestNotificationPermission = async () => {
    if (!('Notification' in window)) {
      alert('This browser does not support browser desktop notifications.');
      return;
    }

    try {
      const permission = await Notification.requestPermission();
      if (permission === 'granted') {
        setNotificationGranted(true);
        new Notification('TaskFlow AI Ultimate', {
          body: 'System notification link successfully established.',
          icon: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="%252300f2fe" stroke-width="2"%3E%3Ccircle cx="12" cy="12" r="10"/%3E%3C/svg%3E'
        });
      } else {
        setNotificationGranted(false);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Update language settings on server
  const handleLanguageChange = async (lang) => {
    setActiveLanguage(lang);
    try {
      await updateProfileSettings({ languages: lang });
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-6 font-sans max-w-2xl">
      
      {/* Settings Title */}
      <div>
        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 cyber:text-cyan-400 cyber-glow-text">
          Control Panel Settings
        </h2>
        <p className="text-xs text-slate-500">
          Customize UI aesthetics, configure audio focus alarms, and choose portal languages
        </p>
      </div>

      {/* 1. Theme and Display customizer */}
      <section className="glass-panel p-5 rounded-2xl bg-white dark:bg-slate-900 border space-y-4">
        
        <h3 className="font-bold text-xs uppercase tracking-wider text-slate-400 flex items-center gap-1.5 border-b pb-2 dark:border-slate-800">
          <Eye className="h-4 w-4 text-cyan-400" />
          Aesthetics Customizer
        </h3>

        <div className="space-y-4 text-xs">
          
          {/* Theme selectors */}
          <div>
            <label className="block text-slate-400 font-semibold mb-2">Workspace Theme Layout</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {['light', 'dark', 'cyber', 'synthwave', 'glass-dark', 'emerald', 'sakura'].map((t) => (
                <button
                  key={t}
                  onClick={() => setTheme(t)}
                  className={`border rounded-xl p-3 text-center capitalize font-semibold transition duration-150 text-[10px] ${
                    theme === t
                      ? 'border-cyan-400 bg-cyan-400/10 text-cyan-400 font-bold shadow'
                      : 'border-slate-200 dark:border-slate-850 hover:bg-slate-50 dark:hover:bg-slate-800/40 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {t === 'glass-dark' ? 'Obsidian' : t === 'cyber' ? 'Cyberpunk' : t}
                </button>
              ))}
            </div>
          </div>

          {/* Glassmorphism toggle checkbox */}
          <label className="flex items-center justify-between py-2 border-t dark:border-slate-800 cursor-pointer">
            <div>
              <span className="font-semibold text-slate-700 dark:text-slate-300">Glassmorphism Panels Backdrop</span>
              <p className="text-[10px] text-slate-400 mt-0.5">Toggle blurring backgrounds dynamic rendering</p>
            </div>
            <input
              type="checkbox"
              checked={glassmorphism}
              onChange={(e) => setGlassmorphism(e.target.checked)}
              className="rounded text-cyan-500"
            />
          </label>

        </div>

      </section>

      {/* 2. Audio & Notifications preferences */}
      <section className="glass-panel p-5 rounded-2xl bg-white dark:bg-slate-900 border space-y-4">
        
        <h3 className="font-bold text-xs uppercase tracking-wider text-slate-400 flex items-center gap-1.5 border-b pb-2 dark:border-slate-800">
          <Volume2 className="h-4 w-4 text-pink-400" />
          Audio & Notification Links
        </h3>

        <div className="space-y-4 text-xs">
          
          {/* Sounds effects toggle */}
          <label className="flex items-center justify-between cursor-pointer">
            <div>
              <span className="font-semibold text-slate-700 dark:text-slate-300">Gamification Sound Effects</span>
              <p className="text-[10px] text-slate-400 mt-0.5">Play synths during level ups or complete actions</p>
            </div>
            <input
              type="checkbox"
              checked={soundEnabled}
              onChange={(e) => setSoundEnabled(e.target.checked)}
              className="rounded text-cyan-500"
            />
          </label>

          {/* Focus sounds track and volume controls */}
          <div className="border-t dark:border-slate-800 pt-3 space-y-3">
            <div>
              <span className="font-semibold text-slate-700 dark:text-slate-300">Pomodoro Focus Soundscapes</span>
              <p className="text-[10px] text-slate-400 mt-0.5">Play synthesised ambient background tracks during focus intervals</p>
            </div>
            
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { id: 'none', label: 'None' },
                { id: 'white', label: 'White Noise' },
                { id: 'rain', label: 'Pink Rain' },
                { id: 'drone', label: 'Binaural Drone' }
              ].map((sound) => (
                <button
                  type="button"
                  key={sound.id}
                  onClick={() => setActiveSound(sound.id)}
                  className={`border rounded-lg p-2 text-center text-[10px] font-semibold transition duration-150 ${
                    activeSound === sound.id
                      ? 'border-pink-500 bg-pink-500/10 text-pink-500 font-bold'
                      : 'border-slate-200 dark:border-slate-850 hover:bg-slate-50 dark:hover:bg-slate-800/40 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {sound.label}
                </button>
              ))}
            </div>

            {activeSound !== 'none' && (
              <div className="space-y-1.5 pt-1">
                <div className="flex justify-between text-[10px] text-slate-400">
                  <span>Sound volume</span>
                  <span>{Math.round(soundVolume * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={soundVolume}
                  onChange={(e) => setSoundVolume(parseFloat(e.target.value))}
                  className="w-full h-1 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-pink-500"
                />
              </div>
            )}
          </div>

          {/* Browser Desktop Push notifications */}
          <div className="flex items-center justify-between border-t dark:border-slate-800 pt-3">
            <div>
              <span className="font-semibold text-slate-700 dark:text-slate-300">Browser System Push Alerts</span>
              <p className="text-[10px] text-slate-400 mt-0.5">Request desktop alerts for timer alarms and due items</p>
            </div>
            {notificationGranted ? (
              <span className="text-[10px] uppercase font-bold text-emerald-500 bg-emerald-500/10 px-2 py-1 rounded border border-emerald-500/20">
                Connected
              </span>
            ) : (
              <button
                onClick={requestNotificationPermission}
                className="rounded bg-slate-200 dark:bg-slate-800 px-3 py-1.5 font-semibold hover:bg-slate-300"
              >
                Enable Permission
              </button>
            )}
          </div>

        </div>

      </section>

      {/* 3. International language choices */}
      <section className="glass-panel p-5 rounded-2xl bg-white dark:bg-slate-900 border space-y-4">
        
        <h3 className="font-bold text-xs uppercase tracking-wider text-slate-400 flex items-center gap-1.5 border-b pb-2 dark:border-slate-800">
          <Globe className="h-4 w-4 text-purple-400" />
          Portal Language Settings
        </h3>

        <div className="text-xs space-y-2">
          <label className="block text-slate-400 font-semibold">Choose Preferred Interface Language</label>
          <div className="flex gap-2">
            <button
              onClick={() => handleLanguageChange('en')}
              className={`flex items-center gap-1.5 rounded-lg border px-4 py-2 font-semibold ${
                activeLanguage === 'en'
                  ? 'border-blue-600 bg-blue-50 text-blue-600 dark:border-blue-500 dark:bg-blue-950/20 dark:text-blue-400'
                  : 'hover:bg-slate-50 dark:hover:bg-slate-800/40 text-slate-600 dark:text-slate-400'
              }`}
            >
              English (US) {activeLanguage === 'en' && <Check className="h-3.5 w-3.5" />}
            </button>
            <button
              onClick={() => handleLanguageChange('hi')}
              className={`flex items-center gap-1.5 rounded-lg border px-4 py-2 font-semibold ${
                activeLanguage === 'hi'
                  ? 'border-blue-600 bg-blue-50 text-blue-600 dark:border-blue-500 dark:bg-blue-950/20 dark:text-blue-400'
                  : 'hover:bg-slate-50 dark:hover:bg-slate-800/40 text-slate-600 dark:text-slate-400'
              }`}
            >
              Hindi (हिन्दी) {activeLanguage === 'hi' && <Check className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>

      </section>

      {/* 4. AI Engine Status Indicator */}
      <section className="glass-panel p-5 rounded-2xl bg-white dark:bg-slate-900 border space-y-4">
        
        <h3 className="font-bold text-xs uppercase tracking-wider text-slate-400 flex items-center gap-1.5 border-b pb-2 dark:border-slate-800">
          <BrainCircuit className="h-4 w-4 text-purple-400" />
          AI Processing Node Status
        </h3>

        <div className="flex items-center justify-between text-xs">
          <div>
            <span className="font-semibold text-slate-700 dark:text-slate-300">Google Gemini API Link</span>
            <p className="text-[10px] text-slate-400 mt-0.5">
              {aiConfigured 
                ? 'Hyper-core active. Using real-time Gemini LLM intelligence' 
                : 'Offline emulation mode active. Using local rule-based mapping heuristics'}
            </p>
          </div>
          <span className={`text-[10px] uppercase font-bold px-2 py-1 rounded border ${
            aiConfigured 
              ? 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20' 
              : 'text-amber-500 bg-amber-500/10 border-amber-500/20'
          }`}>
            {aiConfigured ? 'GEMINI ACTIVE' : 'EMULATION FALLBACK'}
          </span>
        </div>

      </section>

    </div>
  );
};

export default Settings;
