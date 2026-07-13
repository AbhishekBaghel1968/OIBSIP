/* =============================================================
 * TASKFLOW AI - POMODORO FOCUS TIMER WIDGET
 * Provides focus sessions, break timers, synthesized beep
 * alarms, and desktop system notifications.
 * ============================================================= */

import React, { useState, useEffect, useRef, useContext } from 'react';
import { AppContext } from '../context/AppContext';
import { Play, Pause, RotateCcw, AlertTriangle } from 'lucide-react';

const Timer = () => {
  const { triggerToast, addLog } = useContext(AppContext);

  const [mode, setMode] = useState('focus'); // 'focus' | 'break' | 'custom'
  const [minutes, setMinutes] = useState(25);
  const [seconds, setSeconds] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [customInput, setCustomInput] = useState('25');

  const timerRef = useRef(null);

  // Play synthesized audio beep on alarm completion
  const playAlarm = () => {
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      const audioCtx = new AudioContextClass();
      
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(880, audioCtx.currentTime); // High pitch beep
      gainNode.gain.setValueAtTime(0.3, audioCtx.currentTime);
      
      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      
      oscillator.start();
      oscillator.stop(audioCtx.currentTime + 1.0); // Stop after 1s
    } catch (e) {
      console.warn('AudioContext alarm synthesis blocked by browser auto-play policies.', e);
    }
  };

  const requestNotificationPermission = () => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  };

  useEffect(() => {
    requestNotificationPermission();
  }, []);

  // Timer Tick Logic
  useEffect(() => {
    if (isActive) {
      timerRef.current = setInterval(() => {
        if (seconds > 0) {
          setSeconds(seconds - 1);
        } else if (seconds === 0) {
          if (minutes > 0) {
            setMinutes(minutes - 1);
            setSeconds(59);
          } else {
            // Timer Finished!
            setIsActive(false);
            playAlarm();
            
            const finishedMode = mode === 'focus' ? 'Focus Session' : 'Break';
            triggerToast(`🔔 Timer Alert: Your ${finishedMode} is complete!`, 'success');
            addLog('Pomodoro Timer', `${finishedMode} completed.`);

            // Send desktop notification
            if ('Notification' in window && Notification.permission === 'granted') {
              new Notification('TaskFlow AI Timer Alert', {
                body: `Your ${finishedMode} has ended! Time to transition.`,
                icon: '/favicon.svg'
              });
            }

            // Automatically switch modes
            if (mode === 'focus') {
              setMode('break');
              setMinutes(5);
            } else {
              setMode('focus');
              setMinutes(25);
            }
            setSeconds(0);
          }
        }
      }, 1000);
    } else {
      clearInterval(timerRef.current);
    }

    return () => clearInterval(timerRef.current);
  }, [isActive, minutes, seconds, mode]);

  const toggleTimer = () => {
    setIsActive(!isActive);
  };

  const resetTimer = () => {
    setIsActive(false);
    if (mode === 'focus') {
      setMinutes(25);
    } else if (mode === 'break') {
      setMinutes(5);
    } else {
      const parsed = parseInt(customInput) || 25;
      setMinutes(parsed);
    }
    setSeconds(0);
  };

  const handleModeChange = (newMode) => {
    setIsActive(false);
    setMode(newMode);
    setSeconds(0);
    if (newMode === 'focus') {
      setMinutes(25);
    } else if (newMode === 'break') {
      setMinutes(5);
    } else {
      const parsed = parseInt(customInput) || 25;
      setMinutes(parsed);
    }
  };

  const handleCustomTimeSubmit = (e) => {
    e.preventDefault();
    setIsActive(false);
    const parsed = parseInt(customInput);
    if (parsed > 0 && parsed <= 180) {
      setMode('custom');
      setMinutes(parsed);
      setSeconds(0);
      triggerToast(`Custom focus timer configured to ${parsed}m.`, 'info');
    } else {
      triggerToast('Please enter a duration between 1 and 180 minutes.', 'warning');
    }
  };

  return (
    <div className="glass-card pomodoro-container">
      <h3 style={{ fontFamily: 'Outfit', fontSize: '1.2rem', fontWeight: 700, marginBottom: '1rem', alignSelf: 'flex-start' }}>
        Pomodoro focus timer
      </h3>

      <div className="timer-modes">
        <button 
          onClick={() => handleModeChange('focus')} 
          className={`timer-mode-btn ${mode === 'focus' ? 'active' : ''}`}
        >
          25m Focus
        </button>
        <button 
          onClick={() => handleModeChange('break')} 
          className={`timer-mode-btn ${mode === 'break' ? 'active' : ''}`}
        >
          5m Break
        </button>
        <button 
          onClick={() => handleModeChange('custom')} 
          className={`timer-mode-btn ${mode === 'custom' ? 'active' : ''}`}
        >
          Custom
        </button>
      </div>

      <div className="timer-clock">
        {minutes.toString().padStart(2, '0')}:{seconds.toString().padStart(2, '0')}
      </div>

      {mode === 'custom' && (
        <form onSubmit={handleCustomTimeSubmit} style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.25rem', justifyContent: 'center', width: '100%', maxWidth: '240px' }}>
          <input 
            type="number" 
            className="input-field" 
            style={{ padding: '0.4rem 0.6rem', fontSize: '0.85rem', textAlign: 'center' }} 
            value={customInput} 
            onChange={(e) => setCustomInput(e.target.value)} 
            placeholder="Mins" 
            min="1" 
            max="180"
          />
          <button type="submit" className="btn btn-secondary btn-sm" style={{ whiteSpace: 'nowrap' }}>Set</button>
        </form>
      )}

      <div className="timer-actions">
        <button onClick={toggleTimer} className="btn btn-primary" style={{ padding: '0.6rem 1.2rem' }}>
          {isActive ? <Pause size={16} /> : <Play size={16} />}
          <span>{isActive ? 'Pause' : 'Start'}</span>
        </button>
        <button onClick={resetTimer} className="btn btn-secondary" style={{ padding: '0.6rem 1.2rem' }}>
          <RotateCcw size={16} />
          <span>Reset</span>
        </button>
      </div>
    </div>
  );
};

export default Timer;
