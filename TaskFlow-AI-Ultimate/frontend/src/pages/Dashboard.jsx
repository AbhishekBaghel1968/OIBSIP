import React, { useState } from 'react';
import { useTasks } from '../context/TaskContext';
import { 
  CheckCircle, 
  Clock, 
  AlertTriangle, 
  Trash2, 
  Plus, 
  ChevronRight, 
  BrainCircuit, 
  Search, 
  Calendar,
  Filter,
  FileText,
  MessageSquare,
  Sparkles,
  Paperclip,
  CheckCircle2,
  Bookmark
} from 'lucide-react';

const Dashboard = () => {
  const {
    tasks,
    loading,
    activeWorkspace,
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
    addTask,
    updateTask,
    deleteTask,
    bulkDeleteTasks,
    bulkCompleteTasks,
    reorderTasks,
    addTaskComment,
    uploadTaskAttachment,
    triggerAiBreakdown
  } = useTasks();

  // Dialog / Edit states
  const [showAddModal, setShowAddModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);

  // New task form fields
  const [newTitle, setNewTitle] = useState('');
  const [newNotes, setNewNotes] = useState('');
  const [newPriority, setNewPriority] = useState('medium');
  const [newCategory, setNewCategory] = useState('Work');
  const [newDueDate, setNewDueDate] = useState('');
  const [newEstTime, setNewEstTime] = useState(30);

  // Comment input
  const [commentText, setCommentText] = useState('');
  // Saved filter input name
  const [newFilterName, setNewFilterName] = useState('');

  // Bulk actions selection
  const [selectedIds, setSelectedIds] = useState([]);

  // Drag and drop tracking
  const [draggedIndex, setDraggedIndex] = useState(null);

  // Workspace-specific filtering
  const workspaceTasks = tasks.filter(t => t.workspaceId === activeWorkspace);

  // Compute counters
  const totalTasks = workspaceTasks.length;
  const completedTasks = workspaceTasks.filter(t => t.completed).length;
  const pendingTasks = totalTasks - completedTasks;
  
  const todayStr = new Date().toISOString().split('T')[0];
  const overdueTasksCount = workspaceTasks.filter(t => t.dueDate && t.dueDate < todayStr && !t.completed).length;
  const totalFocusHours = workspaceTasks.reduce((acc, t) => acc + (t.spentTime || 0), 0);

  // Apply dashboard filters
  const filteredTasks = workspaceTasks.filter(task => {
    // Search
    if (searchQuery && !task.title.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    // Category
    if (filterCategory && task.category !== filterCategory) return false;
    // Priority
    if (filterPriority && task.priority !== filterPriority) return false;
    // Due Date
    if (filterDueDate && task.dueDate !== filterDueDate) return false;
    // Overdue
    if (filterOverdue) {
      if (!task.dueDate || task.dueDate >= todayStr || task.completed) return false;
    }
    return true;
  });

  // Handle Drag & Drop reorder
  const handleDragStart = (e, index) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e, index) => {
    e.preventDefault();
  };

  const handleDrop = (e, index) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === index) return;

    const list = [...filteredTasks];
    const draggedItem = list[draggedIndex];
    list.splice(draggedIndex, 1);
    list.splice(index, 0, draggedItem);

    setDraggedIndex(null);
    reorderTasks(list);
  };

  // Submit new task creation
  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (newTitle.trim()) {
      await addTask({
        title: newTitle,
        notes: newNotes,
        priority: newPriority,
        category: newCategory,
        dueDate: newDueDate,
        estimatedTime: parseInt(newEstTime) || 30
      });
      // Reset form
      setNewTitle('');
      setNewNotes('');
      setNewPriority('medium');
      setNewCategory('Work');
      setNewDueDate('');
      setNewEstTime(30);
      setShowAddModal(false);
    }
  };

  // Toggle subtask status check
  const handleToggleSubtask = async (task, subtaskId) => {
    const updatedSubtasks = task.subtasks.map(s => 
      s.id === subtaskId ? { ...s, completed: !s.completed } : s
    );
    await updateTask(task._id || task.id, { subtasks: updatedSubtasks });
    // Update active visual panel
    if (selectedTask && (selectedTask._id === task._id || selectedTask.id === task.id)) {
      setSelectedTask(prev => ({ ...prev, subtasks: updatedSubtasks }));
    }
  };

  // Upload attachment file handler
  const handleFileChange = async (e, taskId) => {
    const file = e.target.files[0];
    if (file) {
      const updated = await uploadTaskAttachment(taskId, file);
      if (updated) {
        setSelectedTask(updated);
      }
    }
  };

  // Add Comment click
  const handleAddCommentSubmit = async (e) => {
    e.preventDefault();
    if (commentText.trim() && selectedTask) {
      await addTaskComment(selectedTask._id || selectedTask.id, commentText);
      // Reload matching detail task item
      const updatedTask = tasks.find(t => t._id === selectedTask._id || t.id === selectedTask.id);
      setSelectedTask(updatedTask);
      setCommentText('');
    }
  };

  // Trigger subtask generation by AI
  const handleAiBreakdownClick = async (taskId) => {
    await triggerAiBreakdown(taskId);
    // Sync UI view details modal
    const updatedTask = tasks.find(t => t._id === taskId || t.id === taskId);
    setSelectedTask(updatedTask);
  };

  // Multi-select actions
  const toggleSelect = (id) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const handleBulkComplete = async () => {
    if (selectedIds.length > 0) {
      await bulkCompleteTasks(selectedIds, true);
      setSelectedIds([]);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length > 0 && confirm(`Delete ${selectedIds.length} tasks?`)) {
      await bulkDeleteTasks(selectedIds);
      setSelectedIds([]);
    }
  };

  // Save active filter configuration
  const handleSaveFilter = () => {
    if (newFilterName.trim()) {
      const newFilter = {
        name: newFilterName,
        category: filterCategory,
        priority: filterPriority,
        dueDate: filterDueDate,
        overdue: filterOverdue
      };
      setSavedFilters(prev => [...prev, newFilter]);
      setNewFilterName('');
    }
  };

  const loadSavedFilter = (f) => {
    setFilterCategory(f.category);
    setFilterPriority(f.priority);
    setFilterDueDate(f.dueDate);
    setFilterOverdue(f.overdue);
  };

  return (
    <div className="space-y-6 text-slate-800 dark:text-slate-200">
      
      {/* 1. Counter Statistics grid */}
      <section className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        
        <div className="glass-panel rounded-xl p-4 flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-500">Active Tasks</span>
            <h3 className="text-2xl font-extrabold cyber:text-cyan-400">{pendingTasks}</h3>
          </div>
          <Clock className="h-8 w-8 text-blue-500 opacity-80" />
        </div>

        <div className="glass-panel rounded-xl p-4 flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-500">Completed</span>
            <h3 className="text-2xl font-extrabold text-emerald-500">{completedTasks}</h3>
          </div>
          <CheckCircle className="h-8 w-8 text-emerald-500 opacity-80" />
        </div>

        <div className="glass-panel rounded-xl p-4 flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-500">Overdue</span>
            <h3 className="text-2xl font-extrabold text-rose-500">{overdueTasksCount}</h3>
          </div>
          <AlertTriangle className="h-8 w-8 text-rose-500 opacity-80 animate-pulse" />
        </div>

        <div className="glass-panel rounded-xl p-4 flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-500">Focus Hours</span>
            <h3 className="text-2xl font-extrabold text-amber-500">{(totalFocusHours / 60).toFixed(1)}h</h3>
          </div>
          <Sparkles className="h-8 w-8 text-amber-500 opacity-80" />
        </div>

      </section>

      {/* 2. Filter & Command Bar */}
      <section className="glass-panel rounded-xl p-4 space-y-4">
        
        {/* Search & Actions */}
        <div className="flex flex-col gap-3 sm:flex-row">
          
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search task titles..."
              className="w-full rounded-lg border bg-transparent py-2 pl-9 pr-4 text-sm outline-none dark:border-slate-800 focus:border-cyan-400 text-slate-800 dark:text-slate-100"
            />
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => setShowAddModal(true)}
              className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow hover:opacity-90 cyber:bg-gradient-to-r cyber:from-cyan-500 cyber:to-pink-500"
            >
              <Plus className="h-4 w-4" /> Create Task
            </button>

            {selectedIds.length > 0 && (
              <>
                <button
                  onClick={handleBulkComplete}
                  className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                >
                  Complete ({selectedIds.length})
                </button>
                <button
                  onClick={handleBulkDelete}
                  className="rounded-lg bg-rose-600 px-3 py-2 text-xs font-semibold text-white hover:bg-rose-700"
                >
                  Delete
                </button>
              </>
            )}
          </div>

        </div>

        {/* Dropdown Filters */}
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
          
          <div className="flex items-center gap-1">
            <Filter className="h-3.5 w-3.5 text-slate-400" />
            <span>Filter:</span>
          </div>

          {/* Category */}
          <select 
            value={filterCategory} 
            onChange={(e) => setFilterCategory(e.target.value)}
            className="rounded border bg-transparent p-1 outline-none dark:border-slate-800 text-slate-700 dark:text-slate-300"
          >
            <option value="">All Categories</option>
            <option value="Work">Work</option>
            <option value="Personal">Personal</option>
            <option value="Finance">Finance</option>
            <option value="Fitness">Fitness</option>
            <option value="Design">Design</option>
            <option value="Voice">Voice</option>
          </select>

          {/* Priority */}
          <select 
            value={filterPriority} 
            onChange={(e) => setFilterPriority(e.target.value)}
            className="rounded border bg-transparent p-1 outline-none dark:border-slate-800 text-slate-700 dark:text-slate-300"
          >
            <option value="">All Priorities</option>
            <option value="high">High Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="low">Low Priority</option>
          </select>

          {/* Due date */}
          <input
            type="date"
            value={filterDueDate}
            onChange={(e) => setFilterDueDate(e.target.value)}
            className="rounded border bg-transparent p-1 outline-none dark:border-slate-800 text-slate-700 dark:text-slate-300"
          />

          {/* Overdue checkbox */}
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={filterOverdue}
              onChange={(e) => setFilterOverdue(e.target.checked)}
              className="rounded"
            />
            <span>Overdue Tasks Only</span>
          </label>

          {/* Reset button */}
          {(filterCategory || filterPriority || filterDueDate || filterOverdue || searchQuery) && (
            <button
              onClick={() => {
                setFilterCategory('');
                setFilterPriority('');
                setFilterDueDate('');
                setFilterOverdue(false);
                setSearchQuery('');
              }}
              className="ml-auto text-rose-500 font-semibold hover:underline"
            >
              Clear filters
            </button>
          )}

        </div>

        {/* Saved Filters block */}
        <div className="border-t border-slate-100 dark:border-slate-800 pt-3 flex flex-wrap items-center gap-2 text-xs">
          
          <input
            type="text"
            value={newFilterName}
            onChange={(e) => setNewFilterName(e.target.value)}
            placeholder="Save current filters as..."
            className="rounded border bg-transparent p-1.5 text-[11px] outline-none dark:border-slate-800 text-slate-800 dark:text-slate-100"
          />
          <button
            onClick={handleSaveFilter}
            className="rounded bg-slate-200 dark:bg-slate-800 px-2 py-1 font-semibold hover:opacity-80"
          >
            Save view
          </button>

          {savedFilters.length > 0 && (
            <div className="flex gap-1.5 pl-2 items-center border-l dark:border-slate-800">
              <Bookmark className="h-3.5 w-3.5 text-slate-400" />
              {savedFilters.map((f, i) => (
                <button
                  key={i}
                  onClick={() => loadSavedFilter(f)}
                  className="rounded-full bg-blue-50 dark:bg-blue-950/20 px-2.5 py-0.5 text-blue-600 text-[10px] font-medium"
                >
                  {f.name}
                </button>
              ))}
            </div>
          )}

        </div>

      </section>

      {/* 3. Task Checklist Board */}
      <section className="glass-panel rounded-2xl overflow-hidden border">
        
        {loading ? (
          <div className="py-20 text-center font-mono text-xs animate-pulse text-cyan-400">
            DECRYPTING DATA MATRIX MODULES...
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="py-20 text-center text-slate-400">
            <CheckCircle2 className="mx-auto h-12 w-12 text-slate-300 mb-3" />
            <p className="font-semibold text-sm">No tasks match your filters</p>
            <p className="text-xs text-slate-500 mt-1">Try creating a task or resetting search filters.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {filteredTasks.map((task, index) => {
              const isOverdue = task.dueDate && task.dueDate < todayStr && !task.completed;
              const isChecked = selectedIds.includes(task._id || task.id);
              
              return (
                <div
                  key={task._id || task.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, index)}
                  onDragOver={(e) => handleDragOver(e, index)}
                  onDrop={(e) => handleDrop(e, index)}
                  className={`flex items-center gap-3 px-4 py-3.5 hover:bg-slate-50/50 dark:hover:bg-slate-800/40 cursor-grab active:cursor-grabbing transition duration-150 ${
                    task.completed ? 'opacity-65' : ''
                  }`}
                >
                  {/* Select Checkbox */}
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => toggleSelect(task._id || task.id)}
                    onClick={(e) => e.stopPropagation()}
                    className="rounded text-cyan-500 focus:ring-cyan-500 cursor-pointer"
                  />

                  {/* Complete Action */}
                  <button
                    onClick={() => updateTask(task._id || task.id, { completed: !task.completed })}
                    className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-slate-300 dark:border-slate-700 hover:border-emerald-500 transition duration-150"
                  >
                    {task.completed && <div className="h-2.5 w-2.5 rounded-full bg-emerald-500"></div>}
                  </button>

                  {/* Task details */}
                  <div 
                    onClick={() => {
                      setSelectedTask(task);
                      setShowDetailModal(true);
                    }}
                    className="flex-1 min-w-0 cursor-pointer"
                  >
                    <div className="flex items-center gap-2">
                      <h4 className={`text-sm font-semibold truncate ${
                        task.completed ? 'line-through text-slate-400 dark:text-slate-500' : 'text-slate-800 dark:text-slate-200'
                      }`}>
                        {task.title}
                      </h4>
                      {isOverdue && (
                        <span className="flex items-center gap-0.5 text-[9px] font-bold text-rose-500 bg-rose-500/10 px-1.5 py-0.5 rounded">
                          <AlertTriangle className="h-2.5 w-2.5" /> OVERDUE
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 mt-1 text-[10px] text-slate-400">
                      <span className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 px-1.5 py-0.5 rounded uppercase font-bold tracking-wider">
                        {task.category}
                      </span>
                      {task.dueDate && (
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" /> {task.dueDate}
                        </span>
                      )}
                      {task.subtasks?.length > 0 && (
                        <span>
                          {task.subtasks.filter(s => s.completed).length}/{task.subtasks.length} Subtasks
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Priority Tag and Details Button */}
                  <div className="flex items-center gap-3">
                    <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded border ${
                      task.priority === 'high' 
                        ? 'text-rose-500 border-rose-500/20 bg-rose-500/5'
                        : task.priority === 'medium'
                        ? 'text-amber-500 border-amber-500/20 bg-amber-500/5'
                        : 'text-slate-400 border-slate-300 dark:border-slate-800'
                    }`}>
                      {task.priority}
                    </span>

                    <button 
                      onClick={() => {
                        setSelectedTask(task);
                        setShowDetailModal(true);
                      }}
                      className="rounded p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>

                </div>
              );
            })}
          </div>
        )}

      </section>

      {/* 4. Add Task Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="glass-panel w-full max-w-md rounded-xl p-6 bg-white dark:bg-slate-900 border">
            <h3 className="text-base font-bold mb-4">Create New Productivity Task</h3>
            <form onSubmit={handleCreateTask} className="space-y-4 text-sm">
              
              <div>
                <label className="block text-xs font-semibold mb-1 text-slate-400">Task Title</label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Build API integration backend"
                  className="w-full rounded-lg border p-2 bg-transparent outline-none dark:border-slate-800 focus:border-cyan-400"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1 text-slate-400">Notes / Details</label>
                <textarea
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  placeholder="Enter details..."
                  className="w-full rounded-lg border p-2 bg-transparent outline-none dark:border-slate-800 h-20"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1 text-slate-400">Priority</label>
                  <select
                    value={newPriority}
                    onChange={(e) => setNewPriority(e.target.value)}
                    className="w-full rounded-lg border p-2 bg-transparent dark:border-slate-800"
                  >
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1 text-slate-400">Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full rounded-lg border p-2 bg-transparent dark:border-slate-800"
                  >
                    <option value="Work">Work</option>
                    <option value="Personal">Personal</option>
                    <option value="Finance">Finance</option>
                    <option value="Fitness">Fitness</option>
                    <option value="Design">Design</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1 text-slate-400">Due Date</label>
                  <input
                    type="date"
                    value={newDueDate}
                    onChange={(e) => setNewDueDate(e.target.value)}
                    className="w-full rounded-lg border p-2 bg-transparent dark:border-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1 text-slate-400">Time Estimate (mins)</label>
                  <input
                    type="number"
                    value={newEstTime}
                    onChange={(e) => setNewEstTime(e.target.value)}
                    className="w-full rounded-lg border p-2 bg-transparent dark:border-slate-800"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 text-xs pt-4">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="rounded-lg border px-4 py-2 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
                >
                  Create Task
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* 5. Detailed Task Modal View */}
      {showDetailModal && selectedTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-65">
          <div className="glass-panel w-full max-w-xl rounded-xl p-6 bg-white dark:bg-slate-900 border max-h-[85vh] overflow-y-auto">
            
            {/* Modal Header */}
            <div className="flex items-start justify-between border-b pb-3 mb-4">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">
                  {selectedTask.category}
                </span>
                <h3 className="text-lg font-bold mt-1 text-slate-800 dark:text-slate-100">{selectedTask.title}</h3>
              </div>
              <button 
                onClick={() => setShowDetailModal(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                ✕
              </button>
            </div>

            {/* AI Breakdown Button Callout */}
            <div className="mb-4 rounded-xl bg-purple-950/15 border border-purple-500/20 p-4 flex items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-1.5 text-purple-600 dark:text-purple-400 text-xs font-bold uppercase tracking-wider">
                  <BrainCircuit className="h-4 w-4" /> AI Operations Engine
                </div>
                <p className="text-[11px] text-slate-500 mt-1">
                  Instantly breakdown this goal into step-by-step modular subtasks.
                </p>
              </div>
              <button
                onClick={() => handleAiBreakdownClick(selectedTask._id || selectedTask.id)}
                className="flex items-center gap-1 rounded bg-purple-600 px-3 py-1.5 text-xs text-white hover:bg-purple-700 shadow shrink-0"
              >
                <Sparkles className="h-3 w-3" /> Breakdown
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-slate-600 dark:text-slate-400 mb-6">
              
              {/* Task Details panel */}
              <div className="md:col-span-2 space-y-4">
                <div>
                  <h5 className="font-bold text-slate-700 dark:text-slate-300 mb-1">Notes</h5>
                  <p className="text-slate-500 bg-slate-50 dark:bg-slate-950 p-2.5 rounded-lg border dark:border-slate-800">
                    {selectedTask.notes || 'No description notes.'}
                  </p>
                </div>

                {/* Subtasks Block */}
                <div>
                  <h5 className="font-bold text-slate-700 dark:text-slate-300 mb-2">Subtasks Checklist</h5>
                  {selectedTask.subtasks?.length === 0 ? (
                    <p className="text-xs italic text-slate-400">No subtasks created. Run AI Breakdown to construct them.</p>
                  ) : (
                    <div className="space-y-1.5 bg-slate-50 dark:bg-slate-950 p-3 rounded-lg border dark:border-slate-800">
                      {selectedTask.subtasks.map((sub) => (
                        <label key={sub.id} className="flex items-center gap-2 cursor-pointer py-0.5">
                          <input
                            type="checkbox"
                            checked={sub.completed}
                            onChange={() => handleToggleSubtask(selectedTask, sub.id)}
                            className="rounded text-cyan-500"
                          />
                          <span className={`text-[11px] ${sub.completed ? 'line-through text-slate-400' : 'text-slate-700 dark:text-slate-300'}`}>
                            {sub.title}
                          </span>
                        </label>
                      ))}
                    </div>
                  )}
                </div>

                {/* Comments Section */}
                <div>
                  <h5 className="font-bold text-slate-700 dark:text-slate-300 mb-2">Workspace Discussion</h5>
                  <div className="space-y-2 max-h-40 overflow-y-auto mb-3">
                    {selectedTask.comments?.length === 0 ? (
                      <p className="text-xs text-slate-400 italic">No comments added.</p>
                    ) : (
                      selectedTask.comments?.map((c, i) => (
                        <div key={i} className="bg-slate-100 dark:bg-slate-800/50 p-2 rounded text-[11px]">
                          <div className="flex justify-between font-semibold text-slate-500 dark:text-slate-400 mb-0.5">
                            <span>{c.user}</span>
                            <span>{new Date(c.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          </div>
                          <p className="text-slate-700 dark:text-slate-300">{c.text}</p>
                        </div>
                      ))
                    )}
                  </div>
                  <form onSubmit={handleAddCommentSubmit} className="flex gap-2">
                    <input
                      type="text"
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      placeholder="Add team feedback..."
                      className="flex-1 rounded border p-2 text-[11px] bg-transparent outline-none dark:border-slate-800"
                    />
                    <button type="submit" className="rounded bg-slate-200 dark:bg-slate-800 px-3 py-1 font-semibold hover:bg-slate-300">
                      Send
                    </button>
                  </form>
                </div>

              </div>

              {/* Sidebar meta details panel */}
              <div className="space-y-4 border-l pl-4 dark:border-slate-800">
                <div>
                  <span className="block text-[10px] text-slate-400 font-bold uppercase">Priority Level</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200 capitalize">{selectedTask.priority}</span>
                </div>
                <div>
                  <span className="block text-[10px] text-slate-400 font-bold uppercase">AI Risk Assessment</span>
                  <span className={`font-semibold ${
                    selectedTask.riskScore === 'High' ? 'text-rose-500' : selectedTask.riskScore === 'Medium' ? 'text-amber-500' : 'text-emerald-500'
                  }`}>{selectedTask.riskScore} Risk</span>
                </div>
                <div>
                  <span className="block text-[10px] text-slate-400 font-bold uppercase">Time Allocated</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{selectedTask.estimatedTime || 0} minutes</span>
                </div>
                <div>
                  <span className="block text-[10px] text-slate-400 font-bold uppercase">Time Focused</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{selectedTask.spentTime || 0} minutes</span>
                </div>

                {/* Attachments Section */}
                <div className="border-t pt-3 dark:border-slate-800">
                  <h5 className="font-bold text-slate-700 dark:text-slate-300 mb-2">Attachments</h5>
                  <div className="space-y-1.5 mb-3 text-[11px]">
                    {selectedTask.attachments?.length === 0 ? (
                      <span className="text-slate-400 italic">No uploads attached.</span>
                    ) : (
                      selectedTask.attachments?.map((file, idx) => (
                        <a 
                          key={idx} 
                          href={file.url} 
                          target="_blank" 
                          rel="noreferrer"
                          className="flex items-center gap-1.5 text-blue-600 dark:text-blue-400 hover:underline truncate"
                        >
                          <Paperclip className="h-3 w-3 shrink-0" />
                          <span>{file.name}</span>
                        </a>
                      ))
                    )}
                  </div>
                  <label className="block cursor-pointer text-center rounded border border-dashed border-slate-300 dark:border-slate-800 p-2 text-[10px] hover:bg-slate-50 dark:hover:bg-slate-900 font-semibold">
                    <span>Upload Attachment</span>
                    <input
                      type="file"
                      onChange={(e) => handleFileChange(e, selectedTask._id || selectedTask.id)}
                      className="hidden"
                    />
                  </label>
                </div>

                {/* Delete button */}
                <div className="border-t pt-3 dark:border-slate-800">
                  <button
                    onClick={async () => {
                      if (confirm('Are you sure you want to delete this task?')) {
                        await deleteTask(selectedTask._id || selectedTask.id);
                        setShowDetailModal(false);
                      }
                    }}
                    className="flex w-full items-center justify-center gap-1 rounded bg-rose-600/10 hover:bg-rose-600 px-3 py-1.5 text-rose-500 hover:text-white transition duration-150 text-[10px] font-bold uppercase tracking-wider"
                  >
                    <Trash2 className="h-3 w.5" /> Remove Task
                  </button>
                </div>

              </div>

            </div>

          </div>
        </div>
      )}

    </div>
  );
};

export default Dashboard;
