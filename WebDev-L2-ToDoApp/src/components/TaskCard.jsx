/* =============================================================
 * TASKFLOW AI - TASKCARD COMPONENT
 * Renders individual tasks, handles priorities, category badges,
 * subtask checklists, metadata logs, edit states, and
 * HTML5 drag-and-drop reordering.
 * ============================================================= */

import React, { useState, useContext } from 'react';
import { AppContext } from '../context/AppContext';
import { 
  Trash2, 
  Edit3, 
  Check, 
  X, 
  Clock, 
  ChevronDown, 
  ChevronUp, 
  AlertTriangle,
  Calendar,
  Sparkles
} from 'lucide-react';
import { aiService } from '../services/aiService';

const TaskCard = ({ task, index }) => {
  const { updateTask, deleteTask, tasks, reorderTasks, triggerToast } = useContext(AppContext);

  const [isEditing, setIsEditing] = useState(false);
  const [editedText, setEditedText] = useState(task.text);
  const [editedPriority, setEditedPriority] = useState(task.priority);
  const [editedCategory, setEditedCategory] = useState(task.category || 'Personal');
  const [editedDueDate, setEditedDueDate] = useState(task.dueDate || '');
  const [editedDueTime, setEditedDueTime] = useState(task.dueTime || '12:00');
  const [editedDuration, setEditedDuration] = useState(task.duration || 30);
  
  const [isSubtasksExpanded, setIsSubtasksExpanded] = useState(false);

  // HTML5 Drag and Drop Handlers
  const handleDragStart = (e) => {
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', task.id.toString());
    e.currentTarget.classList.add('dragging');
  };

  const handleDragEnd = (e) => {
    e.currentTarget.classList.remove('dragging');
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const sourceId = parseInt(e.dataTransfer.getData('text/plain'));
    if (sourceId === task.id) return;

    const sourceIndex = tasks.findIndex((t) => t.id === sourceId);
    const targetIndex = tasks.findIndex((t) => t.id === task.id);

    if (sourceIndex !== -1 && targetIndex !== -1) {
      const reordered = [...tasks];
      const [dragged] = reordered.splice(sourceIndex, 1);
      reordered.splice(targetIndex, 0, dragged);
      reorderTasks(reordered);
    }
  };

  // Toggle single subtask
  const handleSubtaskToggle = (subtaskId) => {
    const updatedSubtasks = task.subtasks.map((st) => 
      st.id === subtaskId ? { ...st, completed: !st.completed } : st
    );
    updateTask({
      ...task,
      subtasks: updatedSubtasks
    });
  };

  // Toggle main task complete status
  const handleCompleteToggle = () => {
    updateTask({
      ...task,
      completed: !task.completed,
      completedAt: !task.completed ? new Date().toISOString() : null
    });
  };

  // Trigger Mock AI breakdown service
  const triggerAIBreakdown = () => {
    const suggested = aiService.suggestSubtasks(editedText);
    updateTask({
      ...task,
      subtasks: suggested
    });
    setIsSubtasksExpanded(true);
    triggerToast('AI generated subtask breakdown!', 'success');
  };

  // Trigger Mock AI priority suggestion
  const triggerAIPriority = () => {
    const predicted = aiService.predictPriority(editedText);
    setEditedPriority(predicted);
    triggerToast(`AI Urgency Urged: "${predicted.toUpperCase()}"`, 'info');
  };

  // Save edits
  const handleSave = () => {
    if (!editedText || editedText.trim() === '') {
      triggerToast('Task content cannot be empty!', 'warning');
      return;
    }

    updateTask({
      ...task,
      text: editedText,
      priority: editedPriority,
      category: editedCategory,
      dueDate: editedDueDate,
      dueTime: editedDueTime,
      duration: parseInt(editedDuration) || 30
    });
    setIsEditing(false);
    triggerToast('Changes saved successfully.', 'success');
  };

  const handleCancel = () => {
    setEditedText(task.text);
    setEditedPriority(task.priority);
    setEditedCategory(task.category || 'Personal');
    setEditedDueDate(task.dueDate || '');
    setEditedDueTime(task.dueTime || '12:00');
    setEditedDuration(task.duration || 30);
    setIsEditing(false);
  };

  // Format Helper
  const formatTime = (isoString) => {
    if (!isoString) return '';
    const date = new Date(isoString);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  // Check if task is overdue
  const isOverdue = () => {
    if (task.completed || !task.dueDate) return false;
    const dueStr = `${task.dueDate}T${task.dueTime || '23:59:59'}`;
    return new Date(dueStr) < new Date();
  };

  const subtasksCount = task.subtasks ? task.subtasks.length : 0;
  const completedSubtasksCount = task.subtasks 
    ? task.subtasks.filter((st) => st.completed).length 
    : 0;

  return (
    <div
      draggable={!isEditing}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      className={`task-card prio-${task.priority} ${task.completed ? 'completed' : ''}`}
    >
      {isEditing ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <input
            type="text"
            className="input-field"
            value={editedText}
            onChange={(e) => setEditedText(e.target.value)}
            placeholder="Edit task text..."
            autoFocus
          />

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '0.5rem' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
              <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>Priority</label>
              <select
                className="form-select"
                value={editedPriority}
                onChange={(e) => setEditedPriority(e.target.value)}
                aria-label="Edit Priority"
              >
                <option value="low">Low Priority</option>
                <option value="medium">Medium Priority</option>
                <option value="high">High Priority</option>
              </select>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
              <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>Category</label>
              <select
                className="form-select"
                value={editedCategory}
                onChange={(e) => setEditedCategory(e.target.value)}
                aria-label="Edit Category"
              >
                <option value="Study">Study</option>
                <option value="Work">Work</option>
                <option value="Personal">Personal</option>
                <option value="Urgent">Urgent</option>
                <option value="Health">Health</option>
              </select>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
              <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>Due Date</label>
              <input
                type="date"
                className="input-field"
                style={{ padding: '0.75rem' }}
                value={editedDueDate}
                onChange={(e) => setEditedDueDate(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
              <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>Due Time</label>
              <input
                type="time"
                className="input-field"
                style={{ padding: '0.75rem' }}
                value={editedDueTime}
                onChange={(e) => setEditedDueTime(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
              <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>Duration (mins)</label>
              <input
                type="number"
                className="input-field"
                style={{ padding: '0.75rem' }}
                value={editedDuration}
                onChange={(e) => setEditedDuration(e.target.value)}
                min="5"
                max="240"
              />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.4rem', gap: '0.5rem', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button 
                type="button" 
                onClick={triggerAIBreakdown} 
                className="btn btn-secondary btn-sm"
                style={{ color: 'var(--accent)', border: '1px solid var(--accent)' }}
              >
                <Sparkles size={14} /> <span>AI Breakdown</span>
              </button>
              <button 
                type="button" 
                onClick={triggerAIPriority} 
                className="btn btn-secondary btn-sm"
                style={{ color: 'var(--warning)', border: '1px solid var(--warning)' }}
              >
                <Sparkles size={14} /> <span>AI Predict Priority</span>
              </button>
            </div>
            
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button onClick={handleSave} className="btn btn-primary btn-sm">
                <Check size={14} /> <span>Save</span>
              </button>
              <button onClick={handleCancel} className="btn btn-secondary btn-sm">
                <X size={14} /> <span>Cancel</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* Normal Display Mode */
        <>
          <div className="task-card-header">
            <div className="task-card-title">
              <div className="task-checkbox-container">
                <input
                  type="checkbox"
                  checked={task.completed}
                  onChange={handleCompleteToggle}
                  className="task-cb"
                  aria-label="Mark task complete"
                />
              </div>
              <span className="task-card-text">{task.text}</span>
            </div>

            <div style={{ display: 'flex', gap: '0.35rem' }}>
              <button
                onClick={() => setIsEditing(true)}
                className="btn btn-secondary"
                style={{ padding: '0.4rem', minHeight: '30px', minWidth: '30px' }}
                title="Edit Task"
              >
                <Edit3 size={14} />
              </button>
              <button
                onClick={() => deleteTask(task.id)}
                className="btn btn-secondary"
                style={{ padding: '0.4rem', minHeight: '30px', minWidth: '30px', color: 'var(--danger)' }}
                title="Delete Task"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>

          {/* Metadata Row */}
          <div className="task-card-meta">
            <span className={`meta-tag meta-tag-prio-${task.priority}`}>{task.priority}</span>
            <span className="meta-tag meta-tag-cat">{task.category || 'Personal'}</span>
            
            {task.dueDate && (
              <span className={`meta-deadline ${isOverdue() ? 'overdue' : ''}`}>
                <Calendar size={12} />
                <span>
                  {task.dueDate} {task.dueTime ? `@ ${task.dueTime}` : ''}
                </span>
                {isOverdue() && (
                  <span className="badge" style={{ background: 'var(--danger-bg)', color: 'var(--danger)', fontSize: '0.6rem', border: '1px solid var(--danger)' }}>
                    Overdue
                  </span>
                )}
              </span>
            )}

            <span className="meta-time" style={{ display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
              <Clock size={12} />
              <span>Created {formatTime(task.createdAt)}</span>
            </span>

            {task.completedAt && (
              <span className="meta-completed-time" style={{ color: 'var(--success)', display: 'flex', alignItems: 'center', gap: '0.2rem', fontWeight: 600 }}>
                <Check size={12} />
                <span>Done {formatTime(task.completedAt)}</span>
              </span>
            )}

            {task.recurring && task.recurring !== 'none' && (
              <span className="badge" style={{ textTransform: 'capitalize' }}>🔄 {task.recurring}</span>
            )}
          </div>

          {/* Subtasks Checklist Panel */}
          {subtasksCount > 0 && (
            <div style={{ marginTop: '0.2rem' }}>
              <button
                onClick={() => setIsSubtasksExpanded(!isSubtasksExpanded)}
                className="subtask-summary"
                style={{ width: '100%', justifyContent: 'space-between', border: 'none', cursor: 'pointer', outline: 'none' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-sub)' }}>
                  <span>📋 Subtasks ({completedSubtasksCount}/{subtasksCount})</span>
                </div>
                {isSubtasksExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
              </button>

              {isSubtasksExpanded && (
                <div className="subtasks-list-panel">
                  {task.subtasks.map((subtask) => (
                    <label key={subtask.id} className="subtask-item" style={{ cursor: 'pointer', display: 'flex', gap: '0.5rem', color: subtask.completed ? 'var(--text-muted)' : 'var(--text-main)', textDecoration: subtask.completed ? 'line-through' : 'none' }}>
                      <input
                        type="checkbox"
                        checked={subtask.completed}
                        onChange={() => handleSubtaskToggle(subtask.id)}
                        style={{ cursor: 'pointer' }}
                        aria-label="Toggle subtask"
                      />
                      <span>{subtask.text}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default TaskCard;
