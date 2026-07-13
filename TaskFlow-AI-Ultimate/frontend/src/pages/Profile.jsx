import React, { useRef, useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTasks } from '../context/TaskContext';
import { 
  User, 
  Award, 
  Download, 
  UploadCloud, 
  CheckCircle2, 
  Zap, 
  Sparkles,
  Flame,
  FileText
} from 'lucide-react';

const Profile = () => {
  const { user, token } = useAuth();
  const { tasks, reorderTasks } = useTasks();
  const fileInputRef = useRef(null);

  const [leaderboard, setLeaderboard] = useState([]);
  const [leaderboardLoading, setLeaderboardLoading] = useState(false);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      if (!token) return;
      setLeaderboardLoading(true);
      try {
        const res = await fetch('/api/auth/leaderboard', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        if (res.ok) {
          const data = await res.json();
          setLeaderboard(data);
        }
      } catch (err) {
        console.error('Error fetching leaderboard:', err);
      } finally {
        setLeaderboardLoading(false);
      }
    };
    fetchLeaderboard();
  }, [token]);

  const totalTasksCount = tasks.length;
  const completedTasksCount = tasks.filter(t => t.completed).length;

  // Badges lists configuration
  const allBadges = [
    { name: 'Novice Scheduler', description: 'Unlock by leveling up to Level 2', icon: Award, color: 'text-amber-500 bg-amber-500/10' },
    { name: 'Time Bender', description: 'Unlock by leveling up to Level 5', icon: Zap, color: 'text-cyan-400 bg-cyan-400/10' },
    { name: 'Flow State Master', description: 'Unlock by leveling up to Level 10', icon: Sparkles, color: 'text-purple-500 bg-purple-500/10' }
  ];

  // ----------------------------------------------------
  // DATA EXPORTER UTILITIES
  // ----------------------------------------------------
  
  // JSON Exporter
  const handleExportJson = () => {
    const backupObj = {
      user: { username: user?.username, email: user?.email, level: user?.level, badges: user?.badges },
      tasks: tasks,
      exportedAt: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(backupObj, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `taskflow_backup_${Date.now()}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // CSV Exporter
  const handleExportCsv = () => {
    let csvContent = 'ID,Title,Category,Priority,Completed,DueDate,EstimatedTime\n';
    
    tasks.forEach(t => {
      const id = t._id || t.id;
      // Escape commas in title
      const title = t.title.replace(/"/g, '""');
      const escapedTitle = `"${title}"`;
      csvContent += `${id},${escapedTitle},${t.category},${t.priority},${t.completed},${t.dueDate || ''},${t.estimatedTime || 0}\n`;
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `taskflow_tasks_${Date.now()}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // PDF Exporter (Simulated text report document)
  const handleExportPdf = () => {
    let pdfText = `TASKFLOW AI ULTIMATE - SYSTEM STATUS SUMMARY\n`;
    pdfText += `==============================================\n`;
    pdfText += `Agent Profile: ${user?.username} (${user?.email})\n`;
    pdfText += `Level reached: Level ${user?.level} // Focus streak: ${user?.streak} days\n`;
    pdfText += `Total tasks logged: ${totalTasksCount} // Completed tasks: ${completedTasksCount}\n`;
    pdfText += `==============================================\n\n`;
    pdfText += `PENDING WORKSPACE TASKS:\n`;
    pdfText += `------------------------\n`;
    
    tasks.filter(t => !t.completed).forEach((t, i) => {
      pdfText += `${i+1}. ${t.title} [Priority: ${t.priority.toUpperCase()}] [Category: ${t.category}] [Due: ${t.dueDate || 'none'}]\n`;
    });

    const blob = new Blob([pdfText], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `taskflow_status_report_${Date.now()}.txt`; // Fallback txt file format
    link.click();
    URL.revokeObjectURL(url);
  };

  // JSON Restorer Input trigger
  const handleBackupRestore = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const parsed = JSON.parse(event.target.result);
        if (parsed.tasks && Array.isArray(parsed.tasks)) {
          // Bulk restore tasks into database via custom helper
          reorderTasks(parsed.tasks);
          alert('Database restored successfully! Overwrote local state.');
        } else {
          alert('Invalid backup schema definition.');
        }
      } catch (err) {
        alert('Failed parsing backup document file.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6 font-sans">
      
      {/* Profile summary Header */}
      <section className="glass-panel p-6 rounded-xl flex flex-col md:flex-row items-center gap-6 bg-white dark:bg-slate-900 border">
        <div className="rounded-full bg-slate-100 dark:bg-slate-800 p-4 border text-slate-400">
          <User className="h-16 w-16" />
        </div>
        <div className="text-center md:text-left space-y-1">
          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 cyber:text-cyan-400 cyber-glow-text">
            {user?.username || 'Agent Profile'}
          </h2>
          <p className="text-xs text-slate-400">{user?.email || 'email@domain.com'}</p>
          <div className="flex flex-wrap justify-center md:justify-start gap-2 pt-2">
            <span className="text-[10px] uppercase font-bold tracking-widest text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
              STATUS ACTIVE
            </span>
            <span className="text-[10px] uppercase font-bold tracking-widest text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/20">
              LEVEL {user?.level || 1} AGENT
            </span>
            <span className="text-[10px] uppercase font-bold tracking-widest text-orange-500 bg-orange-500/10 px-2 py-0.5 rounded border border-orange-500/20 flex items-center gap-1">
              <Flame className="h-3.5 w-3.5 text-orange-500 animate-pulse" /> {user?.streak || 0} DAY STREAK
            </span>
          </div>
        </div>
      </section>

      {/* Gamification Achievements badges grid */}
      <section className="glass-panel p-5 rounded-2xl bg-white dark:bg-slate-900 border">
        
        <h3 className="font-bold text-xs uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-1.5">
          <Award className="h-4 w-4 text-amber-500" />
          Earned Gamification Badges
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {allBadges.map((badge, idx) => {
            const isUnlocked = user?.badges?.includes(badge.name);
            const BadgeIcon = badge.icon;
            
            return (
              <div 
                key={idx}
                className={`p-4 rounded-xl border flex flex-col items-center text-center space-y-2 transition duration-200 ${
                  isUnlocked 
                    ? 'border-emerald-500/25 bg-emerald-950/5 text-slate-800 dark:text-slate-200' 
                    : 'border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/20 opacity-45'
                }`}
              >
                <div className={`rounded-full p-3 ${isUnlocked ? badge.color : 'text-slate-400 bg-slate-200'}`}>
                  <BadgeIcon className="h-6 w-6" />
                </div>
                <h4 className="text-xs font-bold">{badge.name}</h4>
                <p className="text-[10px] text-slate-500 leading-normal">{badge.description}</p>
                {isUnlocked ? (
                  <span className="text-[9px] font-bold text-emerald-500 flex items-center gap-0.5 mt-2">
                    <CheckCircle2 className="h-3.5 w-3.5" /> UNLOCKED
                  </span>
                ) : (
                  <span className="text-[9px] font-bold text-slate-400 mt-2">LOCKED</span>
                )}
              </div>
            );
          })}
        </div>

      </section>

      {/* Gamification Leaderboard Panel */}
      <section className="glass-panel p-5 rounded-2xl bg-white dark:bg-slate-900 border">
        
        <h3 className="font-bold text-xs uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-1.5">
          <Award className="h-4 w-4 text-cyan-400 animate-bounce" />
          Global Productivity Leaderboard
        </h3>

        {leaderboardLoading ? (
          <div className="py-8 text-center text-xs font-mono animate-pulse text-cyan-400">
            SYNCING SCOREBOARD VECTORS...
          </div>
        ) : leaderboard.length === 0 ? (
          <p className="text-xs text-slate-400 italic py-4 text-center">No rankings found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b dark:border-slate-800 text-[10px] text-slate-400 uppercase">
                  <th className="py-2.5">Rank</th>
                  <th className="py-2.5">Agent</th>
                  <th className="py-2.5 text-center">Level</th>
                  <th className="py-2.5 text-center">Streak</th>
                  <th className="py-2.5 text-right">XP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40">
                {leaderboard.map((u, index) => {
                  const isCurrentUser = u.username === user?.username;
                  const rank = index + 1;
                  
                  let rankColor = 'text-slate-500';
                  if (rank === 1) rankColor = 'text-yellow-500 font-extrabold';
                  else if (rank === 2) rankColor = 'text-slate-400 font-bold';
                  else if (rank === 3) rankColor = 'text-amber-600 font-bold';

                  return (
                    <tr 
                      key={u.id}
                      className={`hover:bg-slate-50/40 dark:hover:bg-slate-800/20 transition-colors ${
                        isCurrentUser ? 'bg-cyan-500/10 font-bold border-l-2 border-cyan-400' : ''
                      }`}
                    >
                      <td className="py-3 px-1">
                        <span className={`text-xs ${rankColor}`}>
                          {rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : `#${rank}`}
                        </span>
                      </td>
                      <td className="py-3 font-semibold text-slate-800 dark:text-slate-200">
                        <div className="flex items-center gap-1.5">
                          <span>{u.username}</span>
                          {isCurrentUser && (
                            <span className="text-[8px] bg-cyan-400 text-slate-950 font-bold px-1 rounded uppercase tracking-wider scale-90">
                              You
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 text-center font-mono">Lvl {u.level}</td>
                      <td className="py-3 text-center">
                        <div className="flex items-center justify-center gap-0.5">
                          <Flame className={`h-3.5 w-3.5 ${u.streak > 0 ? 'text-orange-500 animate-pulse' : 'text-slate-400 opacity-30'}`} />
                          <span className="font-mono text-xs">{u.streak || 0}d</span>
                        </div>
                      </td>
                      <td className="py-3 text-right font-mono text-cyan-400">{u.xp} XP</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

      </section>

      {/* Data Backup, Exporters & JSON Restorer */}
      <section className="glass-panel p-5 rounded-2xl bg-white dark:bg-slate-900 border space-y-4">
        
        <h3 className="font-bold text-xs uppercase tracking-wider text-slate-400">
          Data Export & Backup Services
        </h3>
        
        <p className="text-xs text-slate-500 leading-relaxed max-w-xl">
          Backup your workspace logs, export checklists as standard CSV spreadsheets for Excel, download summaries, or restore saved matrices configurations.
        </p>

        <div className="flex flex-wrap gap-2 text-xs pt-2">
          
          <button 
            onClick={handleExportJson}
            className="flex items-center gap-1.5 rounded bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 px-3 py-2 font-semibold"
          >
            <Download className="h-3.5 w-3.5" /> Export JSON Backup
          </button>

          <button 
            onClick={handleExportCsv}
            className="flex items-center gap-1.5 rounded bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 px-3 py-2 font-semibold"
          >
            <Download className="h-3.5 w-3.5" /> Export CSV Spreadsheet
          </button>

          <button 
            onClick={handleExportPdf}
            className="flex items-center gap-1.5 rounded bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 px-3 py-2 font-semibold"
          >
            <FileText className="h-3.5 w-3.5" /> Export Text Report
          </button>

          <button 
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 rounded bg-cyan-600 hover:bg-cyan-700 px-3 py-2 font-semibold text-white cyber:bg-cyan-500/25 cyber:border cyber:border-cyan-400/40 cyber:text-cyan-400"
          >
            <UploadCloud className="h-3.5 w-3.5" /> Restore JSON Backup
          </button>

          <input
            ref={fileInputRef}
            type="file"
            onChange={handleBackupRestore}
            className="hidden"
            accept=".json"
          />

        </div>

      </section>

    </div>
  );
};

export default Profile;
