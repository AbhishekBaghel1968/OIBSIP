/* =============================================================
 * TASKFLOW AI - CALENDAR SCHEDULER PAGE
 * Renders monthly planner grid, maps task deadline badges,
 * and allows direct date cell task creations.
 * ============================================================= */

import React, { useState, useContext } from 'react';
import { AppContext } from '../context/AppContext';
import { ChevronLeft, ChevronRight, Plus, X, Calendar as CalendarIcon } from 'lucide-react';
import { aiService } from '../services/aiService';

const Calendar = () => {
  const { tasks, addTask, triggerToast } = useContext(AppContext);

  const [currentDate, setCurrentDate] = useState(new Date());
  
  // Modal states for direct calendar additions
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedDateStr, setSelectedDateStr] = useState('');
  const [taskText, setTaskText] = useState('');
  const [priority, setPriority] = useState('medium');
  const [category, setCategory] = useState('Personal');

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  // Calendar calculations
  const firstDayIndex = new Date(year, month, 1).getDay();
  const totalDaysInMonth = new Date(year, month + 1, 0).getDate();
  const totalDaysInPrevMonth = new Date(year, month, 0).getDate();

  const daysGrid = [];

  // 1. Padding cells from previous month
  for (let i = firstDayIndex - 1; i >= 0; i--) {
    daysGrid.push({
      day: totalDaysInPrevMonth - i,
      monthOffset: -1, // previous month
      date: new Date(year, month - 1, totalDaysInPrevMonth - i)
    });
  }

  // 2. Cells for current month
  for (let i = 1; i <= totalDaysInMonth; i++) {
    daysGrid.push({
      day: i,
      monthOffset: 0, // current month
      date: new Date(year, month, i)
    });
  }

  // 3. Padding cells from next month
  const totalCells = 42; // standard 6 rows
  const remainingCells = totalCells - daysGrid.length;
  for (let i = 1; i <= remainingCells; i++) {
    daysGrid.push({
      day: i,
      monthOffset: 1, // next month
      date: new Date(year, month + 1, i)
    });
  }

  const navigateMonth = (direction) => {
    setCurrentDate(new Date(year, month + direction, 1));
  };

  const handleCellClick = (cellDate) => {
    // Format date string as YYYY-MM-DD local time
    const y = cellDate.getFullYear();
    const m = (cellDate.getMonth() + 1).toString().padStart(2, '0');
    const d = cellDate.getDate().toString().padStart(2, '0');
    
    setSelectedDateStr(`${y}-${m}-${d}`);
    setShowAddModal(true);
  };

  const handleModalSubmit = (e) => {
    e.preventDefault();
    if (!taskText.trim()) {
      triggerToast('Task description cannot be empty!', 'warning');
      return;
    }

    const predictedPriority = priority === 'medium' 
      ? aiService.predictPriority(taskText) 
      : priority;
      
    const subtasks = aiService.suggestSubtasks(taskText);

    addTask({
      text: taskText,
      priority: predictedPriority,
      category: category,
      dueDate: selectedDateStr,
      dueTime: '17:00',
      duration: 30,
      recurring: 'none',
      subtasks: subtasks
    });

    // Reset fields
    setTaskText('');
    setPriority('medium');
    setCategory('Personal');
    setShowAddModal(false);
  };

  // Get tasks matching calendar cell dates
  const getTasksForDate = (dateObj) => {
    const y = dateObj.getFullYear();
    const m = (dateObj.getMonth() + 1).toString().padStart(2, '0');
    const d = dateObj.getDate().toString().padStart(2, '0');
    const dateStr = `${y}-${m}-${d}`;
    return tasks.filter(t => t.dueDate === dateStr);
  };

  const isToday = (dateObj) => {
    const today = new Date();
    return dateObj.getDate() === today.getDate() &&
           dateObj.getMonth() === today.getMonth() &&
           dateObj.getFullYear() === today.getFullYear();
  };

  const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className="calendar-grid-wrapper">
      <div className="calendar-header glass-card" style={{ padding: '1rem 1.5rem', marginBottom: '0.5rem' }}>
        <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontFamily: 'Outfit', fontSize: '1.25rem', fontWeight: 700 }}>
          <CalendarIcon size={18} style={{ color: 'var(--accent)' }} />
          <span>{monthNames[month]} {year}</span>
        </h3>
        
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button onClick={() => navigateMonth(-1)} className="btn btn-secondary btn-sm" style={{ padding: '0.4rem' }}>
            <ChevronLeft size={16} />
          </button>
          <button onClick={() => setCurrentDate(new Date())} className="btn btn-secondary btn-sm">
            Today
          </button>
          <button onClick={() => navigateMonth(1)} className="btn btn-secondary btn-sm" style={{ padding: '0.4rem' }}>
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      <div className="glass-card" style={{ padding: '1.25rem' }}>
        {/* Weekday headers */}
        <div className="calendar-grid" style={{ marginBottom: '0.5rem' }}>
          {weekdays.map((day) => (
            <div key={day} className="calendar-day-header">{day}</div>
          ))}
        </div>

        {/* Days grid cells */}
        <div className="calendar-grid">
          {daysGrid.map((cell, index) => {
            const dayTasks = getTasksForDate(cell.date);
            const isCurrentMonth = cell.monthOffset === 0;
            const isTodayCell = isToday(cell.date);

            return (
              <div
                key={index}
                onClick={() => handleCellClick(cell.date)}
                className={`calendar-day-cell ${isCurrentMonth ? '' : 'inactive'} ${isTodayCell ? 'today' : ''}`}
              >
                <div className="cell-number">{cell.day}</div>
                
                {/* Task badges list */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', overflowY: 'auto', flex: 1 }}>
                  {dayTasks.slice(0, 3).map((task) => (
                    <div
                      key={task.id}
                      className={`calendar-task-badge cal-badge-prio-${task.priority}`}
                      style={{ 
                        textDecoration: task.completed ? 'line-through' : 'none',
                        opacity: task.completed ? 0.6 : 1
                      }}
                      title={task.text}
                    >
                      {task.text}
                    </div>
                  ))}
                  {dayTasks.length > 3 && (
                    <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)', fontWeight: 600, textAlign: 'center' }}>
                      +{dayTasks.length - 3} more
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Add Task Modal overlay */}
      {showAddModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.6)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1.5rem', animation: 'fadeIn 0.2s ease' }}>
          <div className="glass-card" style={{ width: '100%', maxWidth: '400px', marginBottom: 0, border: '1px solid var(--accent)', padding: '1.75rem', animation: 'slideUp 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h3 style={{ fontFamily: 'Outfit', fontSize: '1.2rem', fontWeight: 800 }}>Schedule Task</h3>
              <button onClick={() => setShowAddModal(false)} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }} aria-label="Close modal">
                <X size={18} />
              </button>
            </div>
            
            <p style={{ fontSize: '0.85rem', color: 'var(--text-sub)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
              <CalendarIcon size={14} /> Scheduled for: <strong>{selectedDateStr}</strong>
            </p>

            <form onSubmit={handleModalSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-sub)' }}>Task Description</label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="Task title..."
                  value={taskText}
                  onChange={(e) => setTaskText(e.target.value)}
                  required
                  autoFocus
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-sub)' }}>Priority</label>
                <select
                  className="form-select"
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  aria-label="Select priority"
                >
                  <option value="low">Low Priority</option>
                  <option value="medium">Medium Priority</option>
                  <option value="high">High Priority</option>
                </select>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-sub)' }}>Category</label>
                <select
                  className="form-select"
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

              <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '0.5rem' }}>
                <Plus size={16} /> <span>Create Task</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Calendar;
