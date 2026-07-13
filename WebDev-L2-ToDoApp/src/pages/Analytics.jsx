/* =============================================================
 * TASKFLOW AI - ANALYTICS PAGE
 * Renders productivity scoring rings, daily streaks metrics,
 * dynamic weekly SVG bar graphs, and category workload bars.
 * ============================================================= */

import React, { useContext } from 'react';
import { AppContext } from '../context/AppContext';
import { BarChart3, TrendingUp, Award, Flame, CheckCircle2 } from 'lucide-react';

const Analytics = () => {
  const { tasks, logs } = useContext(AppContext);

  const totalCount = tasks.length;
  const completedCount = tasks.filter(t => t.completed).length;
  const pendingCount = totalCount - completedCount;
  
  // Calculate completion percentage
  const completionRate = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  // Calculate Productivity Score (weighted: High = 3pts, Med = 2pts, Low = 1pt)
  const calculateProductivityScore = () => {
    if (totalCount === 0) return 0;
    
    let totalWeight = 0;
    let earnedWeight = 0;

    tasks.forEach(t => {
      const weight = t.priority === 'high' ? 3 : t.priority === 'medium' ? 2 : 1;
      totalWeight += weight;
      if (t.completed) {
        earnedWeight += weight;
      }
    });

    return Math.round((earnedWeight / totalWeight) * 100);
  };

  const productivityScore = calculateProductivityScore();

  // Resolve productivity tier commentary
  const getProductivityTier = (score) => {
    if (score === 0) return 'Just Starting';
    if (score < 40) return 'Steady Progress';
    if (score < 75) return 'Focus Achiever';
    return 'Productivity Elite 👑';
  };

  // Calculate Daily Streak based on Log completions
  const calculateStreak = () => {
    // Collect unique completion dates
    const completionDates = tasks
      .filter(t => t.completed && t.completedAt)
      .map(t => t.completedAt.split('T')[0]);

    if (completionDates.length === 0) return 0;

    // Deduplicate and sort dates descending
    const uniqueDates = [...new Set(completionDates)].sort((a, b) => new Date(b) - new Date(a));
    
    let streak = 0;
    let checkDate = new Date();
    
    // Check if user completed a task today or yesterday
    const todayStr = checkDate.toISOString().split('T')[0];
    checkDate.setDate(checkDate.getDate() - 1);
    const yesterdayStr = checkDate.toISOString().split('T')[0];

    if (!uniqueDates.includes(todayStr) && !uniqueDates.includes(yesterdayStr)) {
      return 0; // Streak broken
    }

    let activeDate = uniqueDates.includes(todayStr) 
      ? new Date() 
      : new Date(new Date().setDate(new Date().getDate() - 1));

    while (true) {
      const dateStr = activeDate.toISOString().split('T')[0];
      if (uniqueDates.includes(dateStr)) {
        streak++;
        activeDate.setDate(activeDate.getDate() - 1); // move back 1 day
      } else {
        break;
      }
    }

    return streak;
  };

  const dailyStreak = calculateStreak();

  // Weekly Completion Chart Data calculations (Last 7 Days)
  const getWeeklyData = () => {
    const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const counts = [0, 0, 0, 0, 0, 0, 0];

    const today = new Date();
    
    tasks.forEach(task => {
      if (task.completed && task.completedAt) {
        const completedDate = new Date(task.completedAt);
        // Check if task was completed in the last 7 days
        const diffTime = Math.abs(today - completedDate);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        if (diffDays <= 7) {
          const dayIndex = completedDate.getDay();
          counts[dayIndex]++;
        }
      }
    });

    // Reorder array to end with Today
    const currentDay = today.getDay();
    const orderedLabels = [];
    const orderedCounts = [];

    for (let i = 6; i >= 0; i--) {
      const targetIndex = (currentDay - i + 7) % 7;
      orderedLabels.push(daysOfWeek[targetIndex]);
      orderedCounts.push(counts[targetIndex]);
    }

    return { labels: orderedLabels, values: orderedCounts };
  };

  const weeklyData = getWeeklyData();
  const maxWeeklyVal = Math.max(...weeklyData.values, 4); // minimum ceiling for nice scale

  // Category counts and progress calculations
  const categories = ['Study', 'Work', 'Personal', 'Urgent', 'Health'];
  const categoryStats = categories.map(cat => {
    const catTasks = tasks.filter(t => t.category === cat);
    const catTotal = catTasks.length;
    const catDone = catTasks.filter(t => t.completed).length;
    const catProgress = catTotal > 0 ? Math.round((catDone / catTotal) * 100) : 0;
    return { name: cat, total: catTotal, done: catDone, progress: catProgress };
  });

  // Calculate SVG circular parameters
  const circRadius = 50;
  const circCircum = 2 * Math.PI * circRadius;
  const strokeOffset = circCircum - (productivityScore / 100) * circCircum;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      
      {/* Analytics KPI Widgets Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem' }}>
        
        {/* Metric 1: Total progress */}
        <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: 0 }}>
          <div style={{ padding: '0.85rem', background: 'var(--accent-glow)', borderRadius: '12px', color: 'var(--accent)' }}>
            <TrendingUp size={24} />
          </div>
          <div>
            <h4 style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.2rem' }}>
              Completion Ratio
            </h4>
            <p style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--text-main)', fontFamily: 'Outfit', lineHeight: 1.1 }}>
              {completionRate}%
            </p>
            <span style={{ fontSize: '0.72rem', color: 'var(--text-sub)' }}>
              {completedCount} / {totalCount} Tasks Done
            </span>
          </div>
        </div>

        {/* Metric 2: Productivity Score (SVG circular meter) */}
        <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: 0 }}>
          <div style={{ position: 'relative', width: '60px', height: '60px' }}>
            <svg width="60" height="60" viewBox="0 0 120 120" style={{ transform: 'rotate(-90deg)' }}>
              {/* Back Circle */}
              <circle cx="60" cy="60" r={circRadius} fill="transparent" stroke="var(--bg-input)" strokeWidth="12" />
              {/* Progress Circle */}
              <circle 
                cx="60" 
                cy="60" 
                r={circRadius} 
                fill="transparent" 
                stroke="var(--accent)" 
                strokeWidth="12" 
                strokeDasharray={circCircum}
                strokeDashoffset={strokeOffset}
                strokeLinecap="round"
                style={{ transition: 'stroke-dashoffset var(--transition-slow)' }}
              />
            </svg>
            <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', fontSize: '0.95rem', fontWeight: 800, color: 'var(--text-main)' }}>
              {productivityScore}%
            </div>
          </div>
          <div>
            <h4 style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.2rem' }}>
              Productivity Index
            </h4>
            <p style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-main)' }}>
              {getProductivityTier(productivityScore)}
            </p>
            <span style={{ fontSize: '0.72rem', color: 'var(--text-sub)' }}>Weighted priority metrics</span>
          </div>
        </div>

        {/* Metric 3: Focus Streak */}
        <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: 0 }}>
          <div style={{ padding: '0.85rem', background: 'rgba(245, 158, 11, 0.15)', borderRadius: '12px', color: 'var(--warning)' }}>
            <Flame size={24} />
          </div>
          <div>
            <h4 style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.2rem' }}>
              Focus Streak
            </h4>
            <p style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--text-main)', fontFamily: 'Outfit', lineHeight: 1.1 }}>
              {dailyStreak} Days
            </p>
            <span style={{ fontSize: '0.72rem', color: 'var(--text-sub)' }}>
              {dailyStreak > 0 ? '🔥 Keep it burning!' : 'Complete a task to start'}
            </span>
          </div>
        </div>

        {/* Metric 4: Tasks count stats */}
        <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: 0 }}>
          <div style={{ padding: '0.85rem', background: 'rgba(16, 185, 129, 0.15)', borderRadius: '12px', color: 'var(--success)' }}>
            <Award size={24} />
          </div>
          <div>
            <h4 style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.2rem' }}>
              Active Load
            </h4>
            <p style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--text-main)', fontFamily: 'Outfit', lineHeight: 1.1 }}>
              {pendingCount} Tasks
            </p>
            <span style={{ fontSize: '0.72rem', color: 'var(--text-sub)' }}>
              Currently in workspace
            </span>
          </div>
        </div>

      </div>

      {/* SVG Bar Chart & Category Progress bars Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.5rem' }} className="charts-grid">
        <style>{`
          @media (min-width: 768px) {
            .charts-grid {
              grid-template-columns: 1.25fr 1fr !important;
            }
          }
        `}</style>

        {/* Weekly Completion Bar Chart Card */}
        <section className="glass-card" style={{ padding: '1.5rem', marginBottom: 0 }}>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontFamily: 'Outfit', fontSize: '1.15rem', fontWeight: 700, marginBottom: '1.5rem' }}>
            <BarChart3 size={16} style={{ color: 'var(--accent)' }} /> 7-Day Completion Velocity
          </h3>

          <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <svg width="100%" height="180" viewBox="0 0 450 180" preserveAspectRatio="none">
              {/* Grid Lines */}
              <line x1="40" y1="20" x2="430" y2="20" stroke="var(--border-color)" strokeWidth="1" strokeDasharray="4 4" />
              <line x1="40" y1="80" x2="430" y2="80" stroke="var(--border-color)" strokeWidth="1" strokeDasharray="4 4" />
              <line x1="40" y1="140" x2="430" y2="140" stroke="var(--border-color)" strokeWidth="1" strokeDasharray="4 4" />
              
              {/* Bottom Base Axis */}
              <line x1="30" y1="140" x2="430" y2="140" stroke="var(--text-muted)" strokeWidth="1.5" />

              {/* Loop and draw bars */}
              {weeklyData.values.map((val, idx) => {
                const barWidth = 28;
                const gap = 24;
                const startX = 60 + idx * (barWidth + gap);
                const barHeight = (val / maxWeeklyVal) * 110;
                const startY = 140 - barHeight;

                return (
                  <g key={idx}>
                    {/* Glowing bar gradient definitions */}
                    <defs>
                      <linearGradient id={`barGrad-${idx}`} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="var(--accent-secondary)" />
                        <stop offset="100%" stopColor="var(--accent)" />
                      </linearGradient>
                    </defs>
                    
                    {/* Hover text value */}
                    <text 
                      x={startX + barWidth / 2} 
                      y={startY - 6} 
                      textAnchor="middle" 
                      fill="var(--text-main)" 
                      fontSize="9" 
                      fontWeight="bold"
                    >
                      {val}
                    </text>
                    
                    {/* Vector Bar Rect */}
                    <rect
                      x={startX}
                      y={startY}
                      width={barWidth}
                      height={barHeight}
                      fill={`url(#barGrad-${idx})`}
                      rx="4"
                      ry="4"
                      style={{ transition: 'height 0.5s ease, y 0.5s ease' }}
                    />
                    
                    {/* Days Label text */}
                    <text 
                      x={startX + barWidth / 2} 
                      y="160" 
                      textAnchor="middle" 
                      fill="var(--text-sub)" 
                      fontSize="10" 
                      fontWeight="500"
                    >
                      {weeklyData.labels[idx]}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </section>

        {/* Category Workload Progress Card */}
        <section className="glass-card" style={{ padding: '1.5rem', marginBottom: 0 }}>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontFamily: 'Outfit', fontSize: '1.15rem', fontWeight: 700, marginBottom: '1.25rem' }}>
            <CheckCircle2 size={16} style={{ color: 'var(--accent)' }} /> Workspace Segment Focus
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
            {categoryStats.map((cat) => (
              <div key={cat.name} style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', fontWeight: 600 }}>
                  <span style={{ color: 'var(--text-main)' }}>{cat.name}</span>
                  <span style={{ color: 'var(--text-sub)' }}>
                    {cat.done}/{cat.total} tasks completed
                  </span>
                </div>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div style={{ flex: 1, height: '6px', background: 'var(--bg-input)', borderRadius: '3px', overflow: 'hidden' }}>
                    <div 
                      style={{ 
                        width: `${cat.progress}%`, 
                        height: '100%', 
                        background: 'var(--accent-gradient)',
                        borderRadius: '3px',
                        transition: 'width 0.5s ease'
                      }}
                    />
                  </div>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent)', minWidth: '32px', textAlign: 'right' }}>
                    {cat.progress}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

      </div>
    </div>
  );
};

export default Analytics;
