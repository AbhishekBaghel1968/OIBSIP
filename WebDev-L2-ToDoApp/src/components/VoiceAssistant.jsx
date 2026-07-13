/* =============================================================
 * TASKFLOW AI - SPEECH VOICE RECOGNITION WIDGET
 * Enables verbal operations: "Add task...", "Show pending",
 * "Clear completed", "Go to Calendar", etc.
 * ============================================================= */

import React, { useState, useEffect, useContext } from 'react';
import { AppContext } from '../context/AppContext';
import { Mic, MicOff, AlertCircle } from 'lucide-react';
import { aiService } from '../services/aiService';

const VoiceAssistant = ({ setActivePage, setFilterTab }) => {
  const { addTask, clearCompleted, clearAllTasks, triggerToast } = useContext(AppContext);
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [recognition, setRecognition] = useState(null);

  useEffect(() => {
    // Initialize Web Speech API
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.lang = 'en-US';
      rec.interimResults = false;
      rec.maxAlternatives = 1;

      rec.onstart = () => {
        setIsListening(true);
        setTranscript('Listening for command...');
      };

      rec.onerror = (e) => {
        console.error('Speech recognition error', e);
        setIsListening(false);
        triggerToast('Voice recognition failed or timed out.', 'danger');
      };

      rec.onend = () => {
        setIsListening(false);
      };

      rec.onresult = (event) => {
        const speechToText = event.results[0][0].transcript;
        setTranscript(`"${speechToText}"`);
        processVoiceCommand(speechToText);
      };

      setRecognition(rec);
    }
  }, []);

  const toggleListening = () => {
    if (!recognition) {
      triggerToast('Speech Recognition not supported in this browser. Use Chrome/Edge.', 'warning');
      return;
    }

    if (isListening) {
      recognition.stop();
    } else {
      try {
        recognition.start();
      } catch (err) {
        console.error('Error starting speech recognition:', err);
      }
    }
  };

  const processVoiceCommand = (commandText) => {
    const cleanCommand = commandText.toLowerCase().trim();

    // 1. Navigation Commands: "go to calendar", "go to dashboard", "go to analytics", "go to settings"
    if (cleanCommand.includes('go to') || cleanCommand.includes('open page')) {
      if (cleanCommand.includes('dashboard') || cleanCommand.includes('workspace')) {
        setActivePage('dashboard');
        triggerToast('Navigating to Dashboard', 'info');
      } else if (cleanCommand.includes('calendar') || cleanCommand.includes('schedule')) {
        setActivePage('calendar');
        triggerToast('Navigating to Calendar Planner', 'info');
      } else if (cleanCommand.includes('analytics') || cleanCommand.includes('progress')) {
        setActivePage('analytics');
        triggerToast('Navigating to Analytics Dashboard', 'info');
      } else if (cleanCommand.includes('settings') || cleanCommand.includes('config')) {
        setActivePage('settings');
        triggerToast('Navigating to Settings', 'info');
      }
      return;
    }

    // 2. Filter Commands: "show pending", "show completed", "show all"
    if (cleanCommand.includes('show') || cleanCommand.includes('filter')) {
      if (cleanCommand.includes('pending')) {
        setActivePage('dashboard');
        setFilterTab('pending');
        triggerToast('Showing pending tasks only', 'info');
      } else if (cleanCommand.includes('completed')) {
        setActivePage('dashboard');
        setFilterTab('completed');
        triggerToast('Showing completed tasks only', 'info');
      } else if (cleanCommand.includes('all')) {
        setActivePage('dashboard');
        setFilterTab('all');
        triggerToast('Showing all tasks', 'info');
      }
      return;
    }

    // 3. Clear/Delete Actions
    if (cleanCommand.includes('clear completed')) {
      clearCompleted();
      return;
    }
    
    if (cleanCommand.includes('delete all tasks')) {
      clearAllTasks();
      return;
    }

    // 4. Create Task Action: "add task [content] [deadline]"
    if (cleanCommand.startsWith('add task') || cleanCommand.startsWith('create task')) {
      let rawTaskText = cleanCommand.replace(/^(add task|create task)\s+/i, '');
      
      if (!rawTaskText || rawTaskText.trim() === '') {
        triggerToast('Empty task command rejected', 'warning');
        return;
      }

      // Check dates offsets (e.g. "tomorrow", "today")
      let dueDate = '';
      if (rawTaskText.endsWith('tomorrow')) {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        dueDate = tomorrow.toISOString().split('T')[0];
        rawTaskText = rawTaskText.replace(/\s+tomorrow$/i, '');
      } else if (rawTaskText.endsWith('today')) {
        dueDate = new Date().toISOString().split('T')[0];
        rawTaskText = rawTaskText.replace(/\s+today$/i, '');
      }

      // Restore capitalization from voice input
      const matchIndex = commandText.toLowerCase().indexOf(rawTaskText);
      const originalText = matchIndex !== -1 
        ? commandText.substring(matchIndex, matchIndex + rawTaskText.length) 
        : rawTaskText;

      const priority = aiService.predictPriority(originalText);
      const subtasks = aiService.suggestSubtasks(originalText);

      addTask({
        text: originalText,
        priority: priority,
        category: 'Personal', // Default
        dueDate: dueDate,
        dueTime: '17:00',
        recurring: 'none',
        duration: 30,
        subtasks: subtasks
      });
      return;
    }

    // Command unrecognized
    triggerToast(`Speech command unrecognized: "${commandText}"`, 'warning');
  };

  return (
    <>
      <button 
        onClick={toggleListening}
        className={`voice-assistant-fab ${isListening ? 'listening' : ''}`}
        title={isListening ? 'Stop Listening' : 'Launch AI Voice Assistant'}
      >
        {isListening ? <MicOff size={24} /> : <Mic size={24} />}
      </button>

      {(isListening || transcript) && (
        <div className="voice-transcript-bubble">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--accent)', fontWeight: 600, fontSize: '0.8rem', marginBottom: '0.35rem' }}>
            <Mic size={14} className={isListening ? 'listening' : ''} />
            <span>AI Voice Command</span>
          </div>
          <p style={{ color: 'var(--text-main)', fontStyle: 'italic', wordBreak: 'break-word' }}>
            {transcript || 'Say "Add task learn React tomorrow" or "Go to Calendar"...'}
          </p>
          {transcript && (
            <button 
              onClick={() => setTranscript('')} 
              style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '0.4rem', cursor: 'pointer', float: 'right' }}
            >
              Dismiss
            </button>
          )}
        </div>
      )}
    </>
  );
};

export default VoiceAssistant;
