import React from 'react';
import { useTasks } from '../context/TaskContext';
import { useAuth } from '../context/AuthContext';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  AreaChart, Area, PieChart, Pie, Cell 
} from 'recharts';
import { 
  Flame, 
  Target, 
  Award, 
  Timer,
  TrendingUp
} from 'lucide-react';

const Analytics = () => {
  const { tasks, activeWorkspace } = useTasks();
  const { user } = useAuth();

  const workspaceTasks = tasks.filter(t => t.workspaceId === activeWorkspace);
  const completedTasks = workspaceTasks.filter(t => t.completed);
  const pendingTasks = workspaceTasks.filter(t => !t.completed);

  const totalCount = workspaceTasks.length;
  const completionRate = totalCount > 0 ? Math.round((completedTasks.length / totalCount) * 100) : 0;

  // 1. Task Category distribution formatting
  const categoriesMap = {};
  workspaceTasks.forEach(t => {
    categoriesMap[t.category] = (categoriesMap[t.category] || 0) + 1;
  });

  const categoryData = Object.keys(categoriesMap).map(key => ({
    name: key,
    value: categoriesMap[key]
  }));

  // Colors for charts
  const CHART_COLORS = ['#00f2fe', '#ec38bc', '#f4fe00', '#7303c0', '#a855f7', '#3b82f6'];

  // 2. Weekly focus duration charts data (Mocking historical progress)
  const focusTimeData = [
    { day: 'Mon', minutes: 25 },
    { day: 'Tue', minutes: 50 },
    { day: 'Wed', minutes: 120 },
    { day: 'Thu', minutes: 75 },
    { day: 'Fri', minutes: 150 },
    { day: 'Sat', minutes: 25 },
    { day: 'Sun', minutes: 0 }
  ];

  // 3. Weekly Task completion rates data
  const completionWeeklyData = [
    { week: 'Wk 23', rate: 45 },
    { week: 'Wk 24', rate: 60 },
    { week: 'Wk 25', rate: 85 },
    { week: 'Wk 26', rate: 70 },
    { week: 'Wk 27', rate: completionRate }
  ];

  // 4. GitHub Contribution Graph mock (7 days x 20 weeks)
  const contributionGrid = [];
  const daysOfWeek = 7;
  const totalWeeks = 24;

  for (let d = 0; d < daysOfWeek; d++) {
    const row = [];
    for (let w = 0; w < totalWeeks; w++) {
      // Simulate random level of completions (0 to 4)
      const val = Math.floor(Math.sin((d * w) / 4) * 2.5 + 2);
      row.push(Math.max(0, val));
    }
    contributionGrid.push(row);
  }

  // Level Up logic helper
  const nextLevelXp = user ? user.level * 100 : 100;
  const progressPercent = user ? (user.xp / nextLevelXp) * 100 : 0;

  return (
    <div className="space-y-6 font-sans">
      
      {/* Page Title */}
      <div>
        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 cyber:text-cyan-400 cyber-glow-text">
          Productivity Analytics
        </h2>
        <p className="text-xs text-slate-500">
          Monitor your task ratios, focus sprints, and level progress metrics
        </p>
      </div>

      {/* Gamification Streak & Score metrics */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        {/* Streak milestone card */}
        <div className="glass-panel p-4 rounded-xl flex items-center gap-4">
          <div className="rounded-full bg-orange-500/10 p-3 text-orange-500 animate-pulse">
            <Flame className="h-6 w-6 fill-orange-500" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400">Streak Record</span>
            <h4 className="text-lg font-bold text-slate-800 dark:text-slate-200">{user?.streak || 0} consecutive days</h4>
            <p className="text-[10px] text-slate-500">Complete one task daily to extend your streak.</p>
          </div>
        </div>

        {/* Focus Score rating */}
        <div className="glass-panel p-4 rounded-xl flex items-center gap-4">
          <div className="rounded-full bg-cyan-500/10 p-3 text-cyan-400">
            <Target className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400">Efficiency Grade</span>
            <h4 className="text-lg font-bold text-slate-800 dark:text-slate-200">
              {completionRate > 80 ? 'Elite (Grade S)' : completionRate > 50 ? 'Optimal (Grade A)' : 'Standard (Grade C)'}
            </h4>
            <p className="text-[10px] text-slate-500">Based on active vs finished task ratios.</p>
          </div>
        </div>

        {/* Level Up points metrics */}
        <div className="glass-panel p-4 rounded-xl flex flex-col justify-center">
          <div className="flex justify-between items-center text-xs mb-1.5">
            <span className="font-bold flex items-center gap-1"><Award className="h-4 w-4 text-purple-500" /> Level {user?.level}</span>
            <span className="text-slate-500">{user?.xp} / {nextLevelXp} XP</span>
          </div>
          <div className="h-3 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-cyan-400 to-pink-500 transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            ></div>
          </div>
        </div>

      </section>

      {/* Recharts Analytics Widgets */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Category count breakdown */}
        <div className="glass-panel p-4 rounded-xl flex flex-col bg-white dark:bg-slate-900 border lg:col-span-2">
          <h3 className="font-bold text-xs uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-1.5">
            <TrendingUp className="h-4 w-4 text-cyan-400" />
            Task Category Distribution
          </h3>
          <div className="h-56 w-full text-xs">
            {categoryData.length === 0 ? (
              <p className="text-slate-400 italic text-center py-20">Create tasks with categories to display statistics.</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryData} margin={{ left: -10, bottom: -10 }}>
                  <XAxis dataKey="name" stroke="#888888" />
                  <YAxis stroke="#888888" allowDecimals={false} />
                  <Tooltip contentStyle={{ background: '#120224', border: '1px solid #00f2fe' }} />
                  <Bar dataKey="value" fill="#ec38bc">
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Pomodoro Focus line graph */}
        <div className="glass-panel p-4 rounded-xl flex flex-col bg-white dark:bg-slate-900 border">
          <h3 className="font-bold text-xs uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-1.5">
            <Timer className="h-4 w-4 text-pink-400" />
            Weekly Focus Sprint Minutes
          </h3>
          <div className="h-56 w-full text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={focusTimeData} margin={{ left: -15, bottom: -10 }}>
                <XAxis dataKey="day" stroke="#888888" />
                <YAxis stroke="#888888" />
                <Tooltip contentStyle={{ background: '#120224', border: '1px solid #ec38bc' }} />
                <Area type="monotone" dataKey="minutes" stroke="#00f2fe" fill="rgba(0, 242, 254, 0.2)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

      </section>

      {/* GitHub Contribution Heatmap */}
      <section className="glass-panel p-5 rounded-2xl bg-white dark:bg-slate-900 border">
        
        <h3 className="font-bold text-xs uppercase tracking-wider text-slate-400 mb-4">
          Productivity Contribution Activity Grid
        </h3>

        <div className="overflow-x-auto pb-2">
          <div className="min-w-[600px] flex flex-col gap-1">
            {contributionGrid.map((row, rIdx) => (
              <div key={rIdx} className="flex gap-1">
                {row.map((cellVal, cIdx) => {
                  let colorClass = 'bg-slate-100 dark:bg-slate-800'; // level 0
                  
                  if (cellVal === 1) colorClass = 'bg-cyan-900/40';
                  else if (cellVal === 2) colorClass = 'bg-cyan-700/60';
                  else if (cellVal === 3) colorClass = 'bg-cyan-500/80';
                  else if (cellVal >= 4) colorClass = 'bg-cyan-400 animate-glow-cyan';

                  return (
                    <div
                      key={cIdx}
                      title={`Value rating: ${cellVal}`}
                      className={`h-3 w-3 rounded-[2px] transition duration-200 hover:scale-125 cursor-pointer ${colorClass}`}
                    ></div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {/* Heatmap Legend */}
        <div className="mt-3 flex items-center justify-end gap-1.5 text-[10px] text-slate-400">
          <span>Less</span>
          <div className="h-2.5 w-2.5 rounded-[1px] bg-slate-100 dark:bg-slate-800"></div>
          <div className="h-2.5 w-2.5 rounded-[1px] bg-cyan-900/40"></div>
          <div className="h-2.5 w-2.5 rounded-[1px] bg-cyan-700/60"></div>
          <div className="h-2.5 w-2.5 rounded-[1px] bg-cyan-500/80"></div>
          <div className="h-2.5 w-2.5 rounded-[1px] bg-cyan-400"></div>
          <span>More</span>
        </div>

      </section>

    </div>
  );
};

export default Analytics;
