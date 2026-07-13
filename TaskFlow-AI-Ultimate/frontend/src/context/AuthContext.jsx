import React, { createContext, useContext, useState, useEffect } from 'react';
import confetti from 'canvas-confetti';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('taskflow_token') || '');
  const [loading, setLoading] = useState(true);

  // Load user profile on startup if token is available
  useEffect(() => {
    const loadUser = async () => {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const res = await fetch('/api/auth/me', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        if (res.ok) {
          const data = await res.json();
          setUser(data);
        } else {
          // Token expired or invalid
          logout();
        }
      } catch (err) {
        console.error('Error reloading user:', err);
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, [token]);

  const register = async (username, email, password) => {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ username, email, password })
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.message || 'Registration failed');
    }

    localStorage.setItem('taskflow_token', data.token);
    setToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const login = async (emailOrUsername, password) => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ email: emailOrUsername, password })
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.message || 'Login failed');
    }

    localStorage.setItem('taskflow_token', data.token);
    setToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem('taskflow_token');
    setToken('');
    setUser(null);
  };

  // Add user XP, handling levels and badges dynamically
  const addXp = async (amount) => {
    if (!user) return;
    
    let currentXp = user.xp + amount;
    let currentLevel = user.level;
    let badges = [...user.badges];
    let levelUp = false;

    // Level up math: 100 XP * Level = requirement to advance
    let xpNeeded = currentLevel * 100;
    while (currentXp >= xpNeeded) {
      currentXp -= xpNeeded;
      currentLevel += 1;
      xpNeeded = currentLevel * 100;
      levelUp = true;
    }

    // Award badges based on accomplishments
    if (currentLevel >= 2 && !badges.includes('Novice Scheduler')) {
      badges.push('Novice Scheduler');
    }
    if (currentLevel >= 5 && !badges.includes('Time Bender')) {
      badges.push('Time Bender');
    }
    if (currentLevel >= 10 && !badges.includes('Flow State Master')) {
      badges.push('Flow State Master');
    }

    try {
      const res = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ xp: currentXp, level: currentLevel, badges })
      });

      if (res.ok) {
        const data = await res.json();
        setUser(data);

        // Confetti explosion on level up!
        if (levelUp) {
          confetti({
            particleCount: 150,
            spread: 80,
            origin: { y: 0.6 },
            colors: ['#00f2fe', '#ec38bc', '#f4fe00']
          });
          
          // Try playing level up sound
          const soundOn = localStorage.getItem('sound_enabled') !== 'false';
          if (soundOn) {
            try {
              const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
              const osc = audioCtx.createOscillator();
              const gain = audioCtx.createGain();
              osc.connect(gain);
              gain.connect(audioCtx.destination);
              osc.type = 'triangle';
              osc.frequency.setValueAtTime(261.63, audioCtx.currentTime); // C4
              osc.frequency.setValueAtTime(329.63, audioCtx.currentTime + 0.1); // E4
              osc.frequency.setValueAtTime(392.00, audioCtx.currentTime + 0.2); // G4
              osc.frequency.setValueAtTime(523.25, audioCtx.currentTime + 0.3); // C5
              gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
              gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.6);
              osc.start();
              osc.stop(audioCtx.currentTime + 0.6);
            } catch (e) {
              console.log('Audio Context block:', e);
            }
          }
        }
      }
    } catch (err) {
      console.error('Error adding XP:', err);
    }
  };

  const updateProfileSettings = async (settings) => {
    const res = await fetch('/api/auth/profile', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(settings)
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.message || 'Profile update failed');
    }
    setUser(data);
    return data;
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      token, 
      loading, 
      register, 
      login, 
      logout, 
      addXp, 
      updateProfileSettings 
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
