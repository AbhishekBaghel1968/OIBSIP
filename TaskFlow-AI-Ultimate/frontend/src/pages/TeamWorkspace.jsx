import React, { useState } from 'react';
import { useTasks } from '../context/TaskContext';
import { useAuth } from '../context/AuthContext';
import { 
  Users, 
  UserPlus, 
  Settings, 
  CheckCircle, 
  Clock, 
  AlertCircle,
  Plus,
  ArrowRight
} from 'lucide-react';

const TeamWorkspace = () => {
  const { 
    workspaces, 
    activeWorkspace, 
    tasks, 
    addWorkspaceMember, 
    updateTask 
  } = useTasks();
  const { user } = useAuth();

  const getInitials = (name) => {
    if (!name) return '';
    return name.split(/[_\-\s\.]+/).map(p => p[0]).join('').toUpperCase().slice(0, 2);
  };

  const [inviteValue, setInviteValue] = useState('');
  const [inviteRole, setInviteRole] = useState('member');
  const [inviteMessage, setInviteMessage] = useState('');

  // Find active workspace object
  const currentWorkspace = workspaces.find(w => w._id === activeWorkspace || w.id === activeWorkspace);
  const workspaceTasks = tasks.filter(t => t.workspaceId === activeWorkspace);

  // Group columns
  const backlogTasks = workspaceTasks.filter(t => !t.completed && t.priority === 'low');
  const inProgressTasks = workspaceTasks.filter(t => !t.completed && (t.priority === 'high' || t.priority === 'medium' || t.spentTime > 0));
  const completedTasks = workspaceTasks.filter(t => t.completed);

  // Handle invitation submission
  const handleInviteSubmit = async (e) => {
    e.preventDefault();
    setInviteMessage('');
    if (inviteValue.trim() && currentWorkspace) {
      const success = await addWorkspaceMember(
        currentWorkspace._id || currentWorkspace.id,
        inviteValue,
        inviteRole
      );
      if (success) {
        setInviteMessage('Team member added successfully!');
        setInviteValue('');
      } else {
        setInviteMessage('Could not find user username or email.');
      }
    }
  };

  // Assign task to member click
  const handleAssignTask = async (taskId, username) => {
    await updateTask(taskId, { assignedTo: username });
  };

  if (!activeWorkspace) {
    return (
      <div className="flex h-[75vh] flex-col items-center justify-center text-center font-sans">
        <Users className="mx-auto h-16 w-16 text-slate-400 mb-4 animate-pulse" />
        <h3 className="text-base font-bold">Personal Space Active</h3>
        <p className="text-xs text-slate-500 max-w-sm mt-1">
          To collaborate with team members, select a Workspace from the dropdown selector in the top menu bar, or create a new workspace using the '+' button!
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 font-sans">
      
      {/* Workspace Header details */}
      <section className="glass-panel p-4 rounded-xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 cyber:text-cyan-400 cyber-glow-text">
            {currentWorkspace?.name || 'Shared Board'}
          </h2>
          <p className="text-xs text-slate-500">
            Workspace ID: {currentWorkspace?._id || currentWorkspace?.id} // Collaborators: {currentWorkspace?.members?.length || 1}
          </p>
        </div>

        {/* Invite team member form */}
        <form onSubmit={handleInviteSubmit} className="flex flex-wrap gap-2 text-xs">
          <input
            type="text"
            value={inviteValue}
            onChange={(e) => setInviteValue(e.target.value)}
            placeholder="Teammate Email or Username"
            className="rounded-lg border bg-transparent p-2 outline-none dark:border-slate-800 focus:border-cyan-400 text-slate-800 dark:text-slate-100"
            required
          />
          <select
            value={inviteRole}
            onChange={(e) => setInviteRole(e.target.value)}
            className="rounded-lg border bg-transparent p-2 outline-none dark:border-slate-800 text-slate-700 dark:text-slate-300"
          >
            <option value="member">Member</option>
            <option value="admin">Admin</option>
          </select>
          <button
            type="submit"
            className="flex items-center gap-1 rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:opacity-90 cyber:bg-cyan-500/25 cyber:border cyber:border-cyan-400 cyber:text-cyan-400"
          >
            <UserPlus className="h-4 w-4" /> Add
          </button>
        </form>
      </section>

      {inviteMessage && (
        <div className="text-xs font-semibold text-cyan-400 font-mono animate-pulse">
          ⚡ SYSTEM MSG: {inviteMessage}
        </div>
      )}

      {/* Kanban columns board */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Column 1: Backlog / Low Priority */}
        <div className="flex flex-col bg-slate-50 dark:bg-slate-900/40 rounded-xl p-4 border dark:border-slate-800 min-h-[50vh]">
          <div className="flex justify-between items-center mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Clock className="h-4 w-4" /> Backlog
            </span>
            <span className="text-xs bg-slate-200 dark:bg-slate-800 px-2 py-0.5 rounded font-bold">
              {backlogTasks.length}
            </span>
          </div>

          <div className="space-y-3 flex-1 overflow-y-auto">
            {backlogTasks.map(t => (
              <div key={t._id || t.id} className="glass-panel p-3 rounded-lg border text-xs space-y-2">
                <h4 className="font-semibold text-slate-800 dark:text-slate-200">{t.title}</h4>
                <div className="flex justify-between items-center text-[10px] text-slate-450 dark:text-slate-400">
                  <div className="flex items-center gap-1">
                    {t.assignedTo ? (
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-cyan-500/10 border border-cyan-400/20 text-[9px] font-bold text-cyan-400 font-mono">
                        {getInitials(t.assignedTo)}
                      </span>
                    ) : (
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-[9px] text-slate-400 font-bold font-mono">
                        👤
                      </span>
                    )}
                    <span className="truncate max-w-[80px]">{t.assignedTo || 'Unassigned'}</span>
                  </div>
                  {currentWorkspace?.members?.length > 1 && (
                    <select
                      onChange={(e) => handleAssignTask(t._id || t.id, e.target.value)}
                      value={t.assignedTo || ''}
                      className="rounded border bg-transparent p-0.5 text-[9px] max-w-[80px] outline-none dark:border-slate-800"
                    >
                      <option value="">Assign...</option>
                      {currentWorkspace.members.map(m => (
                        <option key={m.userId} value={m.username || m.userId}>
                          {m.userId === user?.id ? 'Me' : (m.username || 'Teammate')}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Column 2: In Progress */}
        <div className="flex flex-col bg-slate-50 dark:bg-slate-900/40 rounded-xl p-4 border dark:border-slate-800 min-h-[50vh]">
          <div className="flex justify-between items-center mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-500 flex items-center gap-1.5">
              <AlertCircle className="h-4 w-4 animate-spin-slow" /> In Progress
            </span>
            <span className="text-xs bg-slate-200 dark:bg-slate-800 px-2 py-0.5 rounded font-bold">
              {inProgressTasks.length}
            </span>
          </div>

          <div className="space-y-3 flex-1 overflow-y-auto">
            {inProgressTasks.map(t => (
              <div key={t._id || t.id} className="glass-panel p-3 rounded-lg border text-xs space-y-2 border-l-4 border-l-amber-500">
                <h4 className="font-semibold text-slate-800 dark:text-slate-200">{t.title}</h4>
                <div className="flex justify-between items-center text-[10px] text-slate-450 dark:text-slate-400">
                  <div className="flex items-center gap-1">
                    {t.assignedTo ? (
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-cyan-500/10 border border-cyan-400/20 text-[9px] font-bold text-cyan-400 font-mono">
                        {getInitials(t.assignedTo)}
                      </span>
                    ) : (
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-[9px] text-slate-400 font-bold font-mono">
                        👤
                      </span>
                    )}
                    <span className="truncate max-w-[80px]">{t.assignedTo || 'Unassigned'}</span>
                  </div>
                  {currentWorkspace?.members?.length > 1 && (
                    <select
                      onChange={(e) => handleAssignTask(t._id || t.id, e.target.value)}
                      value={t.assignedTo || ''}
                      className="rounded border bg-transparent p-0.5 text-[9px] max-w-[80px] outline-none dark:border-slate-800"
                    >
                      <option value="">Assign...</option>
                      {currentWorkspace.members.map(m => (
                        <option key={m.userId} value={m.username || m.userId}>
                          {m.userId === user?.id ? 'Me' : (m.username || 'Teammate')}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Column 3: Complete */}
        <div className="flex flex-col bg-slate-50 dark:bg-slate-900/40 rounded-xl p-4 border dark:border-slate-800 min-h-[50vh]">
          <div className="flex justify-between items-center mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-500 flex items-center gap-1.5">
              <CheckCircle className="h-4 w-4" /> Complete
            </span>
            <span className="text-xs bg-slate-200 dark:bg-slate-800 px-2 py-0.5 rounded font-bold">
              {completedTasks.length}
            </span>
          </div>

          <div className="space-y-3 flex-1 overflow-y-auto opacity-75">
            {completedTasks.map(t => (
              <div key={t._id || t.id} className="glass-panel p-3 rounded-lg border text-xs space-y-2 border-l-4 border-l-emerald-500">
                <h4 className="font-semibold text-slate-400 line-through truncate">{t.title}</h4>
                <div className="flex justify-between items-center text-[10px] text-slate-400">
                  <div className="flex items-center gap-1">
                    {t.assignedTo && (
                      <span className="flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500/10 border border-emerald-400/20 text-[8px] font-bold text-emerald-500 font-mono">
                        {getInitials(t.assignedTo)}
                      </span>
                    )}
                    <span>{t.assignedTo ? `Completed (Assigned: ${t.assignedTo})` : 'Completed'}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

      </section>

    </div>
  );
};

export default TeamWorkspace;
