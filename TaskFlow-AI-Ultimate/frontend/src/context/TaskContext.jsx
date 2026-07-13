import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';

const TaskContext = createContext();

// Web Audio API Focus Sound Synthesizer variables
let synthesizedAudioCtx = null;
let noiseNode = null;
let filterNode = null;
let gainNode = null;
let leftOsc = null;
let rightOsc = null;
let channelMerger = null;

const stopAmbientSound = () => {
  if (noiseNode) {
    try { noiseNode.stop(); } catch(e){}
    noiseNode = null;
  }
  if (leftOsc) {
    try { leftOsc.stop(); } catch(e){}
    leftOsc = null;
  }
  if (rightOsc) {
    try { rightOsc.stop(); } catch(e){}
    rightOsc = null;
  }
  if (synthesizedAudioCtx) {
    try { synthesizedAudioCtx.close(); } catch(e){}
    synthesizedAudioCtx = null;
  }
};

const playAmbientSound = (type, volume = 0.5) => {
  stopAmbientSound();
  if (type === 'none') return;

  try {
    synthesizedAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
    gainNode = synthesizedAudioCtx.createGain();
    gainNode.gain.setValueAtTime(volume * 0.1, synthesizedAudioCtx.currentTime); // keep it subtle
    gainNode.connect(synthesizedAudioCtx.destination);

    if (type === 'white' || type === 'rain') {
      const bufferSize = 2 * synthesizedAudioCtx.sampleRate;
      const noiseBuffer = synthesizedAudioCtx.createBuffer(1, bufferSize, synthesizedAudioCtx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      
      let lastOut = 0.0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        if (type === 'rain') {
          // Pink noise filter approximation
          lastOut = 0.99 * lastOut + 0.01 * white;
          output[i] = lastOut * 3.5;
        } else {
          output[i] = white;
        }
      }

      noiseNode = synthesizedAudioCtx.createBufferSource();
      noiseNode.buffer = noiseBuffer;
      noiseNode.loop = true;

      if (type === 'rain') {
        filterNode = synthesizedAudioCtx.createBiquadFilter();
        filterNode.type = 'lowpass';
        filterNode.frequency.value = 800;
        noiseNode.connect(filterNode);
        filterNode.connect(gainNode);
      } else {
        noiseNode.connect(gainNode);
      }

      noiseNode.start();
    } else if (type === 'drone') {
      channelMerger = synthesizedAudioCtx.createChannelMerger(2);

      leftOsc = synthesizedAudioCtx.createOscillator();
      leftOsc.type = 'sine';
      leftOsc.frequency.setValueAtTime(100, synthesizedAudioCtx.currentTime);

      rightOsc = synthesizedAudioCtx.createOscillator();
      rightOsc.type = 'sine';
      rightOsc.frequency.setValueAtTime(105, synthesizedAudioCtx.currentTime); // 5Hz beat

      const leftGain = synthesizedAudioCtx.createGain();
      const rightGain = synthesizedAudioCtx.createGain();
      leftGain.gain.value = 0.5;
      rightGain.gain.value = 0.5;

      leftOsc.connect(leftGain);
      rightOsc.connect(rightGain);

      leftGain.connect(channelMerger, 0, 0);
      rightGain.connect(channelMerger, 0, 1);

      filterNode = synthesizedAudioCtx.createBiquadFilter();
      filterNode.type = 'lowpass';
      filterNode.frequency.value = 150;

      channelMerger.connect(filterNode);
      filterNode.connect(gainNode);

      leftOsc.start();
      rightOsc.start();
    }
  } catch (e) {
    console.error('AudioContext synthesis failed:', e);
  }
};

export const TaskProvider = ({ children }) => {
  const { token, addXp } = useAuth();
  
  // Tasks state
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Workspaces state
  const [workspaces, setWorkspaces] = useState([]);
  const [activeWorkspace, setActiveWorkspace] = useState(''); // '' means general/personal

  // Filter/Sort state
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [filterPriority, setFilterPriority] = useState('');
  const [filterDueDate, setFilterDueDate] = useState('');
  const [filterOverdue, setFilterOverdue] = useState(false);
  const [savedFilters, setSavedFilters] = useState(() => {
    return JSON.parse(localStorage.getItem('saved_filters')) || [];
  });

  // Pomodoro state
  const [pomodoroTime, setPomodoroTime] = useState(25 * 60); // 25 minutes in seconds
  const [pomodoroRunning, setPomodoroRunning] = useState(false);
  const [pomodoroMode, setPomodoroMode] = useState('focus'); // focus, shortBreak, longBreak
  const [focusTask, setFocusTask] = useState(null);
  const [distractionBlocker, setDistractionBlocker] = useState(false);

  // Focus soundscapes states
  const [activeSound, setActiveSound] = useState(() => localStorage.getItem('focus_sound') || 'none');
  const [soundVolume, setSoundVolume] = useState(() => parseFloat(localStorage.getItem('focus_volume')) || 0.5);

  // Fetch all tasks
  const fetchTasks = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch('/api/tasks', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.ok) {
        const data = await res.json();
        setTasks(data);
      } else {
        setError('Failed to fetch tasks.');
      }
    } catch (err) {
      console.error(err);
      setError('Connection error.');
    } finally {
      setLoading(false);
    }
  }, [token]);

  // Fetch workspaces
  const fetchWorkspaces = useCallback(async () => {
    if (!token) return;
    try {
      const res = await fetch('/api/workspaces', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.ok) {
        const data = await res.json();
        setWorkspaces(data);
      }
    } catch (err) {
      console.error(err);
    }
  }, [token]);

  // Persistence of sound configurations
  useEffect(() => {
    localStorage.setItem('focus_sound', activeSound);
  }, [activeSound]);

  useEffect(() => {
    localStorage.setItem('focus_volume', soundVolume.toString());
  }, [soundVolume]);

  // Handle ambient Focus sound track playing
  useEffect(() => {
    if (pomodoroRunning && pomodoroMode === 'focus' && activeSound !== 'none') {
      playAmbientSound(activeSound, soundVolume);
    } else {
      stopAmbientSound();
    }
    return () => stopAmbientSound();
  }, [pomodoroRunning, pomodoroMode, activeSound, soundVolume]);

  // Workspace team automatic synchronization poll (every 10 seconds)
  useEffect(() => {
    let pollInterval = null;
    if (token && activeWorkspace) {
      pollInterval = setInterval(() => {
        fetchTasks();
      }, 10000);
    }
    return () => {
      if (pollInterval) clearInterval(pollInterval);
    };
  }, [token, activeWorkspace, fetchTasks]);

  // Load everything on token change
  useEffect(() => {
    if (token) {
      fetchTasks();
      fetchWorkspaces();
    } else {
      setTasks([]);
      setWorkspaces([]);
    }
  }, [token, fetchTasks, fetchWorkspaces]);

  // Save filters persistence
  useEffect(() => {
    localStorage.setItem('saved_filters', JSON.stringify(savedFilters));
  }, [savedFilters]);

  // ----------------------------------------------------
  // TASK CRUD HELPERS
  // ----------------------------------------------------
  const addTask = async (taskData) => {
    try {
      const res = await fetch('/api/tasks', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          ...taskData,
          workspaceId: activeWorkspace
        })
      });
      if (res.ok) {
        const newTask = await res.json();
        setTasks(prev => [...prev, newTask]);
        // Award XP for creation
        addXp(5);
        return newTask;
      }
    } catch (err) {
      console.error(err);
    }
  };

  const updateTask = async (taskId, updates) => {
    try {
      // Optimistic UI update
      setTasks(prev => prev.map(t => (t._id === taskId || t.id === taskId) ? { ...t, ...updates } : t));

      const res = await fetch(`/api/tasks/${taskId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(updates)
      });

      if (res.ok) {
        const updated = await res.json();
        
        // Award XP when task is newly marked complete
        if (updates.completed === true) {
          addXp(15); // Completion points
          playTaskCompleteSound();
        }

        // Keep local sync in case server calculated items
        setTasks(prev => prev.map(t => (t._id === taskId || t.id === taskId) ? updated : t));
        return updated;
      }
    } catch (err) {
      console.error(err);
    }
  };

  const deleteTask = async (taskId) => {
    try {
      // Optimistic delete
      setTasks(prev => prev.filter(t => t._id !== taskId && t.id !== taskId));

      const res = await fetch(`/api/tasks/${taskId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.ok) {
        return true;
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Bulk Actions
  const bulkDeleteTasks = async (ids) => {
    try {
      setTasks(prev => prev.filter(t => !ids.includes(t._id) && !ids.includes(t.id)));
      await fetch('/api/tasks/bulk-delete', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ ids })
      });
    } catch (err) {
      console.error(err);
    }
  };

  const bulkCompleteTasks = async (ids, completed) => {
    try {
      setTasks(prev => prev.map(t => (ids.includes(t._id) || ids.includes(t.id)) ? { ...t, completed } : t));
      await fetch('/api/tasks/bulk-complete', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ ids, completed })
      });
      if (completed) {
        addXp(ids.length * 10);
        playTaskCompleteSound();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Task Comments
  const addTaskComment = async (taskId, text) => {
    try {
      const res = await fetch(`/api/tasks/${taskId}/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ text })
      });
      if (res.ok) {
        const updated = await res.json();
        setTasks(prev => prev.map(t => (t._id === taskId || t.id === taskId) ? updated : t));
        addXp(2);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Upload Attachments
  const uploadTaskAttachment = async (taskId, file) => {
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch(`/api/tasks/${taskId}/upload`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });
      if (res.ok) {
        const updated = await res.json();
        setTasks(prev => prev.map(t => (t._id === taskId || t.id === taskId) ? updated : t));
        addXp(5);
        return updated;
      }
    } catch (err) {
      console.error(err);
    }
  };

  // ----------------------------------------------------
  // WORKSPACE HELPERS
  // ----------------------------------------------------
  const createWorkspace = async (name) => {
    try {
      const res = await fetch('/api/workspaces', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ name })
      });
      if (res.ok) {
        const data = await res.json();
        setWorkspaces(prev => [...prev, data]);
        setActiveWorkspace(data._id || data.id);
        addXp(10);
        return data;
      }
    } catch (err) {
      console.error(err);
    }
  };

  const addWorkspaceMember = async (workspaceId, usernameOrEmail, role = 'member') => {
    try {
      const res = await fetch(`/api/workspaces/${workspaceId}/members`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ memberEmailOrUsername: usernameOrEmail, role })
      });
      if (res.ok) {
        const updated = await res.json();
        setWorkspaces(prev => prev.map(w => (w._id === workspaceId || w.id === workspaceId) ? updated : w));
        return true;
      } else {
        const data = await res.json();
        alert(data.message || 'Failed to add member.');
      }
    } catch (err) {
      console.error(err);
    }
    return false;
  };

  // ----------------------------------------------------
  // AI ASSISTANT FEATURES
  // ----------------------------------------------------
  const triggerAiBreakdown = async (taskId) => {
    const task = tasks.find(t => t._id === taskId || t.id === taskId);
    if (!task) return;

    try {
      const res = await fetch('/api/ai/breakdown', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ title: task.title })
      });
      if (res.ok) {
        const data = await res.json();
        await updateTask(taskId, { subtasks: data.subtasks });
        addXp(8);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const triggerOcrImage = async (file) => {
    const formData = new FormData();
    formData.append('image', file);

    try {
      const res = await fetch('/api/smart/ocr', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });
      if (res.ok) {
        const data = await res.json();
        await fetchTasks(); // reload updated list
        addXp(15);
        return data.message;
      }
    } catch (err) {
      console.error(err);
    }
    return 'OCR Scan failed.';
  };

  // ----------------------------------------------------
  // POMODORO FOCUS LOGIC
  // ----------------------------------------------------
  useEffect(() => {
    let interval = null;
    if (pomodoroRunning && pomodoroTime > 0) {
      interval = setInterval(() => {
        setPomodoroTime(prev => prev - 1);
      }, 1000);
    } else if (pomodoroTime === 0) {
      handleTimerComplete();
    }
    return () => clearInterval(interval);
  }, [pomodoroRunning, pomodoroTime]);

  const handleTimerComplete = () => {
    setPomodoroRunning(false);
    playTimerAlarmSound();

    if (pomodoroMode === 'focus') {
      addXp(25); // Large XP bump for focusing
      if (focusTask) {
        // Increment task focused spent time
        const currSpent = focusTask.spentTime || 0;
        updateTask(focusTask._id || focusTask.id, { spentTime: currSpent + 25 });
      }
      alert('Focus Interval Complete! Time for a short break.');
      setPomodoroMode('shortBreak');
      setPomodoroTime(5 * 60);
    } else {
      alert('Break complete! Let\'s get back to work.');
      setPomodoroMode('focus');
      setPomodoroTime(25 * 60);
    }
  };

  // Sound generator
  const playTaskCompleteSound = () => {
    if (localStorage.getItem('sound_enabled') === 'false') return;
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.frequency.setValueAtTime(523.25, audioCtx.currentTime); // C5
      osc.frequency.setValueAtTime(659.25, audioCtx.currentTime + 0.1); // E5
      gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.35);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.35);
    } catch (e) {}
  };

  const playTimerAlarmSound = () => {
    if (localStorage.getItem('sound_enabled') === 'false') return;
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(880, audioCtx.currentTime);
      osc.frequency.setValueAtTime(440, audioCtx.currentTime + 0.15);
      osc.frequency.setValueAtTime(880, audioCtx.currentTime + 0.3);
      gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.5);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.5);
    } catch (e) {}
  };

  // Drag and drop task manual reordering updates
  const reorderTasks = async (reorderedList) => {
    setTasks(reorderedList);
    // Submit order updates to server asynchronously
    reorderedList.forEach(async (task, idx) => {
      await fetch(`/api/tasks/${task._id || task.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ order: idx })
      });
    });
  };

  return (
    <TaskContext.Provider value={{
      tasks,
      loading,
      error,
      workspaces,
      activeWorkspace,
      setActiveWorkspace,
      
      // Filters
      searchQuery,
      setSearchQuery,
      filterCategory,
      setFilterCategory,
      filterPriority,
      setFilterPriority,
      filterDueDate,
      setFilterDueDate,
      filterOverdue,
      setFilterOverdue,
      savedFilters,
      setSavedFilters,
      
      // CRUD Methods
      addTask,
      updateTask,
      deleteTask,
      bulkDeleteTasks,
      bulkCompleteTasks,
      reorderTasks,
      addTaskComment,
      uploadTaskAttachment,
      
      // Workspace Methods
      createWorkspace,
      addWorkspaceMember,

      // AI Methods
      triggerAiBreakdown,
      triggerOcrImage,

      // Pomodoro Methods
      pomodoroTime,
      setPomodoroTime,
      pomodoroRunning,
      setPomodoroRunning,
      pomodoroMode,
      setPomodoroMode,
      focusTask,
      setFocusTask,
      distractionBlocker,
      setDistractionBlocker,

      // Focus Sounds
      activeSound,
      setActiveSound,
      soundVolume,
      setSoundVolume
    }}>
      {children}
    </TaskContext.Provider>
  );
};

export const useTasks = () => useContext(TaskContext);
