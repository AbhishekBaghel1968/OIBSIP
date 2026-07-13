/* =============================================================
 * TASKFLOW AI - DASHBOARD MAIN WORKSPACE
 * The primary dashboard incorporating task forms, category selects,
 * filter tabs, sorting selectors, AI schedules, and Pomodoro clocks.
 * ============================================================= */

import React, { useState, useContext, useEffect } from 'react';
import { AppContext } from '../context/AppContext';
import TaskCard from '../components/TaskCard';
import Timer from '../components/Timer';
import { aiService } from '../services/aiService';
import { 
  Plus, 
  Search, 
  SlidersHorizontal, 
  Sparkles, 
  CheckCircle,
  HelpCircle,
  Clock,
  Trash2,
  CalendarDays,
  ListTodo
} from 'lucide-react';

const Dashboard = ({ filterTab, setFilterTab }) => {
  const { 
    tasks, 
    addTask, 
    clearCompleted, 
    clearAllTasks, 
    triggerToast 
  } = useContext(AppContext);

  // Form State
  const [taskText, setTaskText] = useState('');
  const [priority, setPriority] = useState('medium');
  const [category, setCategory] = useState('Personal');
  const [dueDate, setDueDate] = useState('');
  const [dueTime, setDueTime] = useState('17:00');
  const [duration, setDuration] = useState('30');
  const [recurring, setRecurring] = useState('none');
  const [showAdvancedForm, setShowAdvancedForm] = useState(false);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('createdAt'); // 'createdAt' | 'priority' | 'dueDate'

  // AI Widget State
  const [aiSuggestions, setAiSuggestions] = useState([]);
  const [aiSchedule, setAiSchedule] = useState([]);
  const [showAiSchedule, setShowAiSchedule] = useState(false);

  // Re-generate AI insights whenever tasks change
  useEffect(() => {
    setAiSuggestions(aiService.generateSuggestions(tasks));
    setAiSchedule(aiService.generateDailyPlanner(tasks));
  }, [tasks]);

  // Form Submit
  const handleAddTask = (e) => {
    e.preventDefault();
    if (!taskText.trim()) {
      triggerToast('Task description cannot be empty!', 'warning');
      return;
    }

    // AI Predictions
    const finalPriority = priority === 'medium' && showAdvancedForm === false
      ? aiService.predictPriority(taskText)
      : priority;

    const subtasks = aiService.suggestSubtasks(taskText);

    addTask({
      text: taskText,
      priority: finalPriority,
      category,
      dueDate,
      dueTime,
      duration: parseInt(duration) || 30,
      recurring,
      subtasks
    });

    // Reset Form
    setTaskText('');
    setDueDate('');
    setRecurring('none');
    setPriority('medium');
    setCategory('Personal');
    setShowAdvancedForm(false);
  };

  // Check if overdue
  const isOverdue = (task) => {
    if (task.completed || !task.dueDate) return false;
    const dueStr = `${task.dueDate}T${task.dueTime || '23:59:59'}`;
    return new Date(dueStr) < new Date();
  };

  // Filter Tasks
  let filteredTasks = tasks.filter((task) => {
    const textMatch = task.text.toLowerCase().includes(searchQuery.toLowerCase()) ||
                      (task.category || '').toLowerCase().includes(searchQuery.toLowerCase());
    
    if (!textMatch) return false;

    if (filterTab === 'pending') return !task.completed;
    if (filterTab === 'completed') return task.completed;
    
    if (filterTab === 'today') {
      const todayStr = new Date().toISOString().split('T')[0];
      return !task.completed && task.dueDate === todayStr;
    }

    if (filterTab === 'overdue') {
      return isOverdue(task);
    }

    if (filterTab === 'high') {
      return !task.completed && task.priority === 'high';
    }

    return true; // 'all' filter
  });

  // Sort Tasks
  filteredTasks.sort((a, b) => {
    if (sortBy === 'priority') {
      const weight = { high: 3, medium: 2, low: 1 };
      return weight[b.priority] - weight[a.priority];
    }
    if (sortBy === 'dueDate') {
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      const aDue = `${a.dueDate}T${a.dueTime || '23:59'}`;
      const bDue = `${b.dueDate}T${b.dueTime || '23:59'}`;
      return new Date(aDue) - new Date(bDue);
    }
    // Default 'createdAt' - newest first
    return new Date(b.createdAt) - new Date(a.createdAt);
  });

  const pendingTasksList = filteredTasks.filter((t) => !t.completed);
  const completedTasksList = filteredTasks.filter((t) => t.completed);

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.5rem' }} className="dashboard-grid">
      <style>{`
        @media (min-width: 992px) {
          .dashboard-grid {
            grid-template-columns: 2fr 1fr !important;
          }
        }
      `}</style>
      
      {/* LEFT COLUMN: Input Form & Task Lists */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        
        {/* Task Input Card */}
        <section className="glass-card" style={{ padding: '1.5rem' }}>
          <form onSubmit={handleAddTask} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <input
                type="text"
                className="input-field"
                placeholder="Type a task description (e.g., Code OIBSIP React project asap)"
                value={taskText}
                onChange={(e) => setTaskText(e.target.value)}
                required
              />
              <button type="submit" className="btn btn-primary" style={{ padding: '0.85rem 1.25rem' }}>
                <Plus size={18} /> <span style={{ display: 'none' }} className="add-task-btn-text">Add</span>
              </button>
            </div>

            {/* Quick selectors row */}
            <div style={{ display: 'flex', gap: '0.50rem', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <select 
                  className="form-select" 
                  style={{ padding: '0.5rem 0.8rem', fontSize: '0.85rem' }}
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  aria-label="Select priority"
                >
                  <option value="low">Low Priority</option>
                  <option value="medium">Medium Priority</option>
                  <option value="high">High Priority</option>
                </select>

                <select 
                  className="form-select" 
                  style={{ padding: '0.5rem 0.8rem', fontSize: '0.85rem' }}
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  aria-label="Select category"
                >
                  <option value="Personal">Personal</option>
                  <option value="Study">Study</option>
                  <option value="Work">Work</option>
                  <option value="Urgent">Urgent</option>
                  <option value="Health">Health</option>
                </select>
              </div>

              <button 
                type="button" 
                onClick={() => setShowAdvancedForm(!showAdvancedForm)}
                style={{ background: 'transparent', border: 'none', color: 'var(--text-sub)', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.2rem' }}
              >
                <SlidersHorizontal size={14} />
                <span>{showAdvancedForm ? 'Hide Details' : 'Add Details'}</span>
              </button>
            </div>

            {/* Advanced configurations drawer */}
            {showAdvancedForm && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '0.75rem', padding: '1rem', background: 'var(--bg-input)', borderRadius: '10px', border: '1px solid var(--border-color)', animation: 'slideUp 0.2s ease' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                  <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>Due Date</label>
                  <input
                    type="date"
                    className="input-field"
                    style={{ padding: '0.5rem' }}
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                  />
                </div>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                  <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>Due Time</label>
                  <input
                    type="time"
                    className="input-field"
                    style={{ padding: '0.5rem' }}
                    value={dueTime}
                    onChange={(e) => setDueTime(e.target.value)}
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                  <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>Est. Duration (m)</label>
                  <input
                    type="number"
                    className="input-field"
                    style={{ padding: '0.5rem' }}
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    min="5"
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                  <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>Recurring</label>
                  <select
                    className="form-select"
                    style={{ padding: '0.5rem' }}
                    value={recurring}
                    onChange={(e) => setRecurring(e.target.value)}
                  >
                    <option value="none">Once</option>
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                  </select>
                </div>
              </div>
            )}
          </form>
        </section>

        {/* Search, Filter & Sort Controls Card */}
        <section className="glass-card" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', gap: '1rem', flexDirection: 'column' }}>
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
              
              {/* Search Bar */}
              <div style={{ position: 'relative', flex: 1, minWidth: '200px' }}>
                <Search size={16} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  type="text"
                  className="input-field"
                  style={{ paddingLeft: '2.25rem', paddingTop: '0.6rem', paddingBottom: '0.6rem' }}
                  placeholder="Search by text or category..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              {/* Sort selector */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Sort by:</span>
                <select
                  className="form-select"
                  style={{ padding: '0.5rem 1.8rem 0.5rem 0.8rem', fontSize: '0.8rem' }}
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  aria-label="Sort options"
                >
                  <option value="createdAt">Date Created</option>
                  <option value="priority">Priority weight</option>
                  <option value="dueDate">Due Deadline</option>
                </select>
              </div>
            </div>

            {/* Filter Tabs */}
            <div style={{ display: 'flex', overflowX: 'auto', gap: '0.4rem', paddingBottom: '0.2rem' }}>
              {[
                { id: 'all', name: 'All tasks' },
                { id: 'pending', name: 'Pending' },
                { id: 'completed', name: 'Completed' },
                { id: 'today', name: 'Due Today' },
                { id: 'overdue', name: 'Overdue' },
                { id: 'high', name: 'Urgent/High' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setFilterTab(tab.id)}
                  className={`btn btn-secondary btn-sm ${filterTab === tab.id ? 'active' : ''}`}
                  style={{ 
                    whiteSpace: 'nowrap',
                    background: filterTab === tab.id ? 'var(--bg-input)' : 'transparent',
                    borderColor: filterTab === tab.id ? 'var(--accent)' : 'var(--border-color)',
                    color: filterTab === tab.id ? 'var(--accent)' : 'var(--text-sub)'
                  }}
                >
                  {tab.name}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Task Lists sections */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* Pending tasks */}
          <div className="list-section">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', padding: '0 0.5rem' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <ListTodo size={18} style={{ color: 'var(--accent)' }} /> Pending Tasks
              </h3>
              <span className="badge" style={{ background: 'var(--bg-input)' }}>{pendingTasksList.length}</span>
            </div>

            {pendingTasksList.length === 0 ? (
              <div className="empty-state" style={{ padding: '2.5rem' }}>
                <CheckCircle size={36} style={{ color: 'var(--success)' }} />
                <p style={{ fontWeight: 600 }}>No pending tasks 🎉</p>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>You are completely caught up!</span>
              </div>
            ) : (
              <div className="tasks-list-container">
                {pendingTasksList.map((task, idx) => (
                  <TaskCard key={task.id} task={task} index={idx} />
                ))}
              </div>
            )}
          </div>

          {/* Completed tasks */}
          <div className="list-section">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', padding: '0 0.5rem' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <CheckCircle size={18} style={{ color: 'var(--success)' }} /> Completed Tasks
              </h3>
              <span className="badge bg-success">{completedTasksList.length}</span>
            </div>

            {completedTasksList.length === 0 ? (
              <div className="empty-state" style={{ padding: '2.5rem' }}>
                <HelpCircle size={36} style={{ color: 'var(--text-muted)' }} />
                <p style={{ fontWeight: 600 }}>No completed tasks yet</p>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Complete items to see achievements logs.</span>
              </div>
            ) : (
              <div className="tasks-list-container">
                {completedTasksList.map((task, idx) => (
                  <TaskCard key={task.id} task={task} index={idx} />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Clear/Delete footer operations */}
        <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
          <button onClick={clearCompleted} className="btn btn-secondary btn-sm" style={{ flex: 1 }}>
            <Trash2 size={14} /> <span>Clear Completed</span>
          </button>
          <button onClick={clearAllTasks} className="btn btn-danger btn-sm" style={{ flex: 1 }}>
            <Trash2 size={14} /> <span>Delete All Tasks</span>
          </button>
        </div>

      </div>

      {/* RIGHT COLUMN: AI Planning, Suggestions & Pomodoro clock */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        
        {/* AI Suggestions Card */}
        <section className="glass-card" style={{ padding: '1.5rem', border: '1px solid var(--accent)' }}>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontFamily: 'Outfit', fontSize: '1.15rem', fontWeight: 700, color: 'var(--accent)', marginBottom: '1rem' }}>
            <Sparkles size={16} /> AI Smart Suggestions
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {aiSuggestions.map((sug, idx) => (
              <div 
                key={idx} 
                style={{ 
                  padding: '0.75rem 1rem', 
                  borderRadius: '10px', 
                  fontSize: '0.85rem',
                  lineHeight: 1.4,
                  background: sug.type === 'danger' ? 'var(--danger-bg)' : sug.type === 'warning' ? 'var(--warning-bg)' : 'var(--bg-input)',
                  border: `1px solid ${sug.type === 'danger' ? 'var(--danger)' : sug.type === 'warning' ? 'var(--warning)' : 'var(--border-color)'}`,
                  color: sug.type === 'danger' ? 'var(--danger)' : sug.type === 'warning' ? 'var(--warning)' : 'var(--text-main)'
                }}
              >
                {sug.text}
              </div>
            ))}
          </div>
        </section>

        {/* AI Daily Planner Schedule Card */}
        <section className="glass-card" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontFamily: 'Outfit', fontSize: '1.15rem', fontWeight: 700 }}>
              <CalendarDays size={16} style={{ color: 'var(--accent)' }} /> AI Daily Planner
            </h3>
            <button 
              onClick={() => setShowAiSchedule(!showAiSchedule)}
              className="btn btn-secondary btn-sm"
              style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem' }}
            >
              {showAiSchedule ? 'Hide' : 'Show'}
            </button>
          </div>

          {showAiSchedule ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', animation: 'fadeIn 0.2s ease' }}>
              {aiSchedule.length === 0 ? (
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textAlign: 'center' }}>No pending tasks available for scheduling.</p>
              ) : (
                aiSchedule.map((slot, idx) => (
                  <div key={idx} style={{ display: 'flex', gap: '0.75rem', padding: '0.6rem 0.85rem', background: 'var(--bg-input)', borderRadius: '8px', border: '1px solid var(--border-color)', alignItems: 'center' }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--accent)', fontWeight: 700, width: '90px', display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                      <Clock size={12} />
                      <span>{slot.timeSlot}</span>
                    </div>
                    <div style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-main)' }}>
                      {slot.task.text}
                    </div>
                    <span className="badge" style={{ fontSize: '0.65rem', padding: '0.15rem 0.4rem' }}>{slot.duration}</span>
                  </div>
                ))
              )}
            </div>
          ) : (
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: 1.35 }}>
              Automatically arrange tasks in a timeline starting at 9:00 AM based on importance, deadline weights, and expected duration.
            </p>
          )}
        </section>

        {/* Pomodoro Timer widget */}
        <Timer />

      </div>

      {/* Hide Add task btn text via CSS on mobile */}
      <style>{`
        @media (min-width: 480px) {
          .add-task-btn-text {
            display: inline !important;
          }
        }
      `}</style>
    </div>
  );
};

export default Dashboard;
