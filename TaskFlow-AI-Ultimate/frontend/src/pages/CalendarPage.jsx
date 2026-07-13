import React, { useState } from 'react';
import { useTasks } from '../context/TaskContext';
import { 
  Calendar as CalendarIcon, 
  Clock, 
  Sparkles, 
  ChevronLeft, 
  ChevronRight, 
  LayoutGrid, 
  ListOrdered,
  AlertCircle
} from 'lucide-react';

const CalendarPage = () => {
  const { tasks, token, activeWorkspace } = useTasks();
  const [currentView, setCurrentView] = useState('month'); // month, week, timeline
  const [currentDate, setCurrentDate] = useState(new Date());
  
  // AI scheduling outputs
  const [aiSchedule, setAiSchedule] = useState([]);
  const [aiScheduleLoading, setAiScheduleLoading] = useState(false);
  const [aiMessage, setAiMessage] = useState('');

  const workspaceTasks = tasks.filter(t => t.workspaceId === activeWorkspace && !t.completed);

  // Month navigation calculations
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDayIndex = new Date(year, month, 1).getDay();
  const totalDays = new Date(year, month + 1, 0).getDate();

  const prevMonthTotalDays = new Date(year, month, 0).getDate();

  const monthsList = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  // Match tasks to date strings
  const getTasksForDate = (dateNum) => {
    const formattedMonth = (month + 1).toString().padStart(2, '0');
    const formattedDay = dateNum.toString().padStart(2, '0');
    const matchStr = `${year}-${formattedMonth}-${formattedDay}`;
    return workspaceTasks.filter(t => t.dueDate === matchStr);
  };

  // Fetch AI daily auto-schedule
  const runAiScheduler = async () => {
    setAiScheduleLoading(true);
    setAiMessage('');
    try {
      const res = await fetch('/api/ai/schedule', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.ok) {
        const data = await res.json();
        setAiSchedule(data.schedule);
        setAiMessage(data.message);
        setCurrentView('timeline'); // switch to timeline view to see optimized schedule
      } else {
        setAiMessage('Failed to trigger optimization algorithm.');
      }
    } catch (err) {
      console.error(err);
      setAiMessage('API connection error.');
    } finally {
      setAiScheduleLoading(false);
    }
  };

  return (
    <div className="space-y-6 font-sans">
      
      {/* 1. Header controls */}
      <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 cyber:text-cyan-400 cyber-glow-text">
            Smart Planner Calendar
          </h2>
          <p className="text-xs text-slate-500">
            Organize task milestones and execute AI daily scheduling optimizations
          </p>
        </div>

        <div className="flex flex-wrap gap-2 text-xs">
          
          {/* View togglers */}
          <div className="flex rounded-lg border bg-slate-100 p-0.5 dark:border-slate-800 dark:bg-slate-850">
            <button
              onClick={() => setCurrentView('month')}
              className={`rounded px-3 py-1 font-semibold ${
                currentView === 'month' ? 'bg-white shadow text-blue-600 dark:bg-slate-800' : 'text-slate-500'
              }`}
            >
              Month Grid
            </button>
            <button
              onClick={() => setCurrentView('week')}
              className={`rounded px-3 py-1 font-semibold ${
                currentView === 'week' ? 'bg-white shadow text-blue-600 dark:bg-slate-800' : 'text-slate-500'
              }`}
            >
              Weekly list
            </button>
            <button
              onClick={() => setCurrentView('timeline')}
              className={`rounded px-3 py-1 font-semibold ${
                currentView === 'timeline' ? 'bg-white shadow text-blue-600 dark:bg-slate-800' : 'text-slate-500'
              }`}
            >
              Timeline view
            </button>
          </div>

          {/* AI Auto Scheduler trigger */}
          <button
            onClick={runAiScheduler}
            disabled={aiScheduleLoading}
            className="flex items-center gap-1 rounded-lg bg-purple-600 px-4 py-2 font-semibold text-white shadow hover:opacity-90 disabled:opacity-50 cyber:bg-gradient-to-r cyber:from-purple-600 cyber:to-pink-500"
          >
            <Sparkles className="h-4 w-4 shrink-0" />
            {aiScheduleLoading ? 'Running Optimizer...' : 'AI Auto-Schedule'}
          </button>

        </div>

      </section>

      {/* AI Schedule Info Banner */}
      {aiMessage && (
        <section className="rounded-xl border border-purple-500/20 bg-purple-950/10 p-4 text-xs">
          <div className="flex items-start gap-2.5 text-purple-600 dark:text-purple-400">
            <Sparkles className="h-5 w-5 shrink-0 animate-pulse mt-0.5" />
            <div>
              <h4 className="font-bold">AI Scheduler Recommendation</h4>
              <p className="text-slate-500 mt-1">{aiMessage}</p>
            </div>
          </div>
        </section>
      )}

      {/* 2. Main calendar rendering block */}
      <section className="glass-panel rounded-2xl overflow-hidden border p-4 bg-white dark:bg-slate-900">
        
        {currentView === 'month' && (
          <div>
            {/* Header dates navigation */}
            <div className="flex items-center justify-between border-b pb-4 mb-4">
              <h3 className="font-bold text-slate-800 dark:text-slate-100">
                {monthsList[month]} {year}
              </h3>
              <div className="flex gap-1.5">
                <button 
                  onClick={handlePrevMonth}
                  className="rounded border p-1 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button 
                  onClick={handleNextMonth}
                  className="rounded border p-1 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Days grid headers */}
            <div className="grid grid-cols-7 text-center text-xs font-bold text-slate-400 py-1">
              <span>SUN</span><span>MON</span><span>TUE</span><span>WED</span><span>THU</span><span>FRI</span><span>SAT</span>
            </div>

            {/* Calendar grids */}
            <div className="grid grid-cols-7 border-t border-l dark:border-slate-800 mt-2">
              {/* Prev month offsets */}
              {Array.from({ length: firstDayIndex }).map((_, idx) => {
                const dayNum = prevMonthTotalDays - firstDayIndex + idx + 1;
                return (
                  <div key={`offset-${idx}`} className="min-h-24 p-1.5 border-r border-b dark:border-slate-800 opacity-30 text-slate-400 text-xs">
                    {dayNum}
                  </div>
                );
              })}

              {/* Active days */}
              {Array.from({ length: totalDays }).map((_, idx) => {
                const dayNum = idx + 1;
                const daysTasks = getTasksForDate(dayNum);
                
                return (
                  <div key={`day-${dayNum}`} className="min-h-24 p-1.5 border-r border-b dark:border-slate-800 text-xs flex flex-col justify-between hover:bg-slate-50/30 dark:hover:bg-slate-800/10">
                    <span className="font-bold text-slate-500">{dayNum}</span>
                    <div className="flex-1 mt-1 space-y-1 overflow-y-auto">
                      {daysTasks.slice(0, 3).map(t => (
                        <div 
                          key={t._id || t.id}
                          className={`rounded px-1.5 py-0.5 text-[9px] truncate font-medium ${
                            t.priority === 'high' 
                              ? 'bg-rose-500/10 text-rose-500 border border-rose-500/20' 
                              : 'bg-blue-500/10 text-blue-500 border border-blue-500/20'
                          }`}
                        >
                          {t.title}
                        </div>
                      ))}
                      {daysTasks.length > 3 && (
                        <div className="text-[8px] text-slate-400 text-center font-bold">
                          +{daysTasks.length - 3} more
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {currentView === 'week' && (
          <div className="space-y-4">
            <h3 className="font-bold mb-2">Upcoming Scheduled Tasks (Next 7 Days)</h3>
            <div className="space-y-2">
              {workspaceTasks.filter(t => t.dueDate).length === 0 ? (
                <p className="text-sm text-slate-400 italic">No tasks have due dates scheduled.</p>
              ) : (
                workspaceTasks
                  .filter(t => t.dueDate)
                  .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
                  .map(t => (
                    <div key={t._id || t.id} className="flex justify-between items-center rounded-lg border p-3 text-xs dark:border-slate-800">
                      <div>
                        <h4 className="font-semibold">{t.title}</h4>
                        <span className="text-[10px] text-slate-400">{t.category}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-[10px] bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded font-mono">
                          {t.dueDate}
                        </span>
                        <span className={`text-[10px] uppercase px-1.5 py-0.5 rounded font-bold ${
                          t.priority === 'high' ? 'bg-red-500/10 text-red-500' : 'text-slate-400'
                        }`}>
                          {t.priority}
                        </span>
                      </div>
                    </div>
                  ))
              )}
            </div>
          </div>
        )}

        {currentView === 'timeline' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold flex items-center gap-1.5">
                <ListOrdered className="h-4 w-4 text-purple-500" />
                AI Optimized Daily Agenda
              </h3>
              <span className="text-[10px] bg-purple-100 dark:bg-purple-950/20 text-purple-600 px-2 py-0.5 rounded font-bold font-mono">
                9:00 AM - 5:00 PM Timeline
              </span>
            </div>

            {aiSchedule.length === 0 ? (
              <div className="text-center py-10 border border-dashed rounded-xl dark:border-slate-850">
                <AlertCircle className="mx-auto h-8 w-8 text-slate-400 mb-2" />
                <p className="text-xs text-slate-500">No active AI timeline. Click "AI Auto-Schedule" above to synthesize!</p>
              </div>
            ) : (
              <div className="relative border-l border-slate-200 dark:border-slate-800 pl-4 ml-2 space-y-6">
                {aiSchedule.map((item, idx) => (
                  <div key={idx} className="relative">
                    {/* Circle markers */}
                    <div className="absolute -left-[21px] top-1 h-3.5 w-3.5 rounded-full border-2 border-purple-500 bg-white dark:bg-slate-900"></div>
                    
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-bold text-purple-600 dark:text-purple-400 font-mono">
                          {item.startTime} - {item.endTime} ({item.duration})
                        </span>
                        <h4 className="text-xs font-semibold text-slate-800 dark:text-slate-100 mt-0.5">
                          {item.title}
                        </h4>
                        <span className="text-[9px] uppercase bg-slate-100 dark:bg-slate-800 text-slate-400 px-1.5 py-0.2 rounded font-bold mt-1 inline-block">
                          {item.category}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`text-[9px] uppercase px-1.5 py-0.5 rounded font-bold border ${
                          item.priority === 'high' ? 'text-rose-500 border-rose-500/20' : 'text-slate-400 border-slate-700'
                        }`}>
                          {item.priority}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

      </section>

    </div>
  );
};

export default CalendarPage;
