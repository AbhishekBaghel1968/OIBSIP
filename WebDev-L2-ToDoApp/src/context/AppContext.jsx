/* =============================================================
 * TASKFLOW AI - GLOBAL STATE CONTEXT
 * Provides state and mutation functions for authentication,
 * tasks, activity logs, themes, and global utilities.
 * ============================================================= */

import React, { createContext, useState, useEffect } from 'react';

export const AppContext = createContext();

export const AppProvider = ({ children }) => {
  // Load initial states from LocalStorage
  const [users, setUsers] = useState(() => {
    const saved = localStorage.getItem('taskflow_users');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.length > 0) return parsed;
    }
    return [
      {
        username: "agent_neo",
        email: "neo@matrix.io",
        password: "password123",
        role: "admin",
        registeredAt: new Date().toISOString()
      },
      {
        username: "trinity",
        email: "trinity@matrix.io",
        password: "password123",
        role: "user",
        registeredAt: new Date().toISOString()
      }
    ];
  });

  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('taskflow_current_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem('taskflow_tasks');
    return saved ? JSON.parse(saved) : [];
  });

  const [activityLogs, setActivityLogs] = useState(() => {
    const saved = localStorage.getItem('taskflow_activity_logs');
    return saved ? JSON.parse(saved) : [];
  });

  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('taskflow_theme') || 'dark';
  });

  // Sync to LocalStorage whenever states update
  useEffect(() => {
    localStorage.setItem('taskflow_users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem('taskflow_current_user', JSON.stringify(currentUser));
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('taskflow_tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('taskflow_activity_logs', JSON.stringify(activityLogs));
  }, [activityLogs]);

  useEffect(() => {
    localStorage.setItem('taskflow_theme', theme);
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Toast Container State
  const [toasts, setToasts] = useState([]);
  const triggerToast = (message, type = 'success') => {
    const newToast = { id: Date.now(), message, type };
    setToasts((prev) => [...prev, newToast]);
    
    // Auto-remove toast after 3s
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== newToast.id));
    }, 3200);
  };

  // Activity Log Helper
  const addLog = (action, details) => {
    const newLog = {
      id: Date.now(),
      timestamp: new Date().toISOString(),
      action,
      details,
      userId: currentUser ? currentUser.username : 'system'
    };
    setActivityLogs((prev) => [newLog, ...prev]);
  };

  // 1. User Authentication Methods
  const registerUser = (username, password, email, role = 'user', adminKey = '') => {
    if (users.some((u) => u.username.toLowerCase() === username.toLowerCase())) {
      triggerToast('Username already taken!', 'danger');
      return false;
    }

    if (role === 'admin' && adminKey !== 'ADMIN123') {
      triggerToast('Access Denied: Invalid Admin Authentication Key.', 'danger');
      addLog('Admin Register Attempt Fail', `Unauthorized admin creation attempted for ${username}`);
      return false;
    }

    const newUser = {
      username,
      password,
      email: email || `${username}@taskflow.ai`,
      role,
      registeredAt: new Date().toISOString()
    };
    setUsers((prev) => [...prev, newUser]);
    addLog('Register', `New account created: ${username} (${role})`);
    triggerToast('Registration successful! Please log in.', 'success');
    return true;
  };

  const loginUser = (username, password) => {
    const matched = users.find(
      (u) => u.username.toLowerCase() === username.toLowerCase() && u.password === password
    );
    if (matched) {
      setCurrentUser({
        username: matched.username,
        email: matched.email || `${matched.username}@taskflow.ai`,
        role: matched.role || 'user'
      });
      addLog('Login', `User ${matched.username} logged in.`);
      triggerToast(`Welcome back, ${matched.username}!`, 'success');
      return true;
    } else {
      triggerToast('Invalid credentials!', 'danger');
      return false;
    }
  };

  const logoutUser = () => {
    if (currentUser) {
      addLog('Logout', `User ${currentUser.username} logged out.`);
      triggerToast('Logged out successfully.', 'info');
      setCurrentUser(null);
    }
  };

  // 2. Task Mutation Methods (Scoped to Current User)
  const userTasks = currentUser
    ? tasks.filter((t) => t.userId === currentUser.username)
    : [];

  const userLogs = currentUser
    ? activityLogs.filter((l) => l.userId === currentUser.username)
    : [];

  const addTask = (taskObj) => {
    if (!currentUser) return;
    const newTask = {
      ...taskObj,
      id: Date.now() + Math.floor(Math.random() * 10000),
      userId: currentUser.username,
      createdAt: new Date().toISOString(),
      completed: false,
      completedAt: null
    };
    setTasks((prev) => [newTask, ...prev]);
    addLog('Task Created', `Added task: "${newTask.text}"`);
    triggerToast('Task added successfully!', 'success');
  };

  const updateTask = (updatedTask) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id === updatedTask.id) {
          // Log completion differences
          if (updatedTask.completed !== t.completed) {
            addLog(
              updatedTask.completed ? 'Task Completed' : 'Task Incomplete',
              `"${updatedTask.text}" marked as ${updatedTask.completed ? 'completed' : 'pending'}`
            );
          } else {
            addLog('Task Edited', `Edited task: "${updatedTask.text}"`);
          }
          return updatedTask;
        }
        return t;
      })
    );
  };

  const deleteTask = (id) => {
    const target = tasks.find((t) => t.id === id);
    if (!target) return;
    setTasks((prev) => prev.filter((t) => t.id !== id));
    addLog('Task Deleted', `Removed task: "${target.text}"`);
    triggerToast('Task deleted permanently.', 'danger');
  };

  const clearCompleted = () => {
    if (!currentUser) return;
    const completedCount = userTasks.filter((t) => t.completed).length;
    if (completedCount === 0) {
      triggerToast('No completed tasks to clear!', 'warning');
      return;
    }
    setTasks((prev) => prev.filter((t) => !(t.userId === currentUser.username && t.completed)));
    addLog('Clear Completed', `Cleared ${completedCount} completed task(s)`);
    triggerToast('Completed tasks cleared.', 'success');
  };

  const clearAllTasks = () => {
    if (!currentUser) return;
    setTasks((prev) => prev.filter((t) => t.userId !== currentUser.username));
    addLog('Delete All Tasks', 'Cleared all user tasks');
    triggerToast('All tasks permanently deleted.', 'danger');
  };

  const reorderTasks = (newOrder) => {
    if (!currentUser) return;
    // Replace current user's tasks in the main list
    setTasks((prev) => {
      const rest = prev.filter((t) => t.userId !== currentUser.username);
      return [...newOrder, ...rest];
    });
  };

  // Helper to trigger custom prompt schedule calculations (overdue alerts)
  useEffect(() => {
    if (!currentUser) return;
    const interval = setInterval(() => {
      const now = new Date();
      userTasks.forEach((task) => {
        if (!task.completed && task.dueDate && !task.reminderAlerted) {
          const dueStr = `${task.dueDate}T${task.dueTime || '23:59:59'}`;
          const dueTimeMs = new Date(dueStr).getTime();
          const nowMs = now.getTime();
          // Alert if due within 5 minutes (300000ms) or overdue, and hasn't alerted yet
          if (dueTimeMs - nowMs <= 300000 && dueTimeMs - nowMs > 0) {
            triggerToast(`⏰ Reminder: "${task.text}" is due in less than 5 minutes!`, 'warning');
            
            // Send browser system notifications if allowed
            if (Notification.permission === 'granted') {
              new Notification('TaskFlow AI Reminder', {
                body: `"${task.text}" is due soon! Priority: ${task.priority.toUpperCase()}`,
                icon: '/favicon.svg'
              });
            }
            
            // Mark as alerted
            setTasks((prev) =>
              prev.map((t) => (t.id === task.id ? { ...t, reminderAlerted: true } : t))
            );
          }
        }
      });
    }, 20000); // check every 20s

    return () => clearInterval(interval);
  }, [currentUser, tasks]);

  // Admin operations
  const toggleUserRole = (targetUsername) => {
    if (!currentUser || currentUser.role !== 'admin') return;
    if (currentUser.username.toLowerCase() === targetUsername.toLowerCase()) {
      triggerToast('You cannot change your own role!', 'danger');
      return;
    }
    setUsers((prev) =>
      prev.map((u) => {
        if (u.username.toLowerCase() === targetUsername.toLowerCase()) {
          const newRole = u.role === 'admin' ? 'user' : 'admin';
          addLog('Role Swap', `Role of user ${u.username} changed to ${newRole} by admin ${currentUser.username}`);
          triggerToast(`Role for ${u.username} changed to ${newRole.toUpperCase()}.`, 'success');
          return { ...u, role: newRole };
        }
        return u;
      })
    );
  };

  const deleteUserAccount = (targetUsername) => {
    if (!currentUser || currentUser.role !== 'admin') return;
    if (currentUser.username.toLowerCase() === targetUsername.toLowerCase()) {
      triggerToast('You cannot delete your own account!', 'danger');
      return;
    }
    const target = users.find((u) => u.username.toLowerCase() === targetUsername.toLowerCase());
    if (!target) return;

    // Delete target user's tasks
    setTasks((prev) => prev.filter((t) => t.userId !== target.username));

    // Delete user profile
    setUsers((prev) => prev.filter((u) => u.username.toLowerCase() !== targetUsername.toLowerCase()));

    addLog('User Deleted', `Profile for ${target.username} DELETED by admin ${currentUser.username}`);
    triggerToast(`User ${target.username} has been permanently deleted.`, 'danger');
  };

  return (
    <AppContext.Provider
      value={{
        users,
        currentUser,
        theme,
        setTheme,
        toasts,
        triggerToast,
        registerUser,
        loginUser,
        logoutUser,
        tasks: userTasks,
        allTasks: tasks, // Expose all tasks for Admin statistics
        logs: userLogs,
        globalLogs: activityLogs, // Expose all activity logs for Admin Audit Logs
        addTask,
        updateTask,
        deleteTask,
        clearCompleted,
        clearAllTasks,
        reorderTasks,
        addLog,
        toggleUserRole,
        deleteUserAccount
      }}
    >
      {children}
    </AppContext.Provider>
  );
};
