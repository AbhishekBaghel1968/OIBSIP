/* =============================================================
 * TASKFLOW AI - CLIENT-SIDE AI ENGINE
 * Handles Priority Prediction, Task Breakdowns, Daily Schedules,
 * and Productivity Insights.
 * ============================================================= */

export const aiService = {
  /**
   * AI Smart Task Breakdown
   * Generates a checklist of subtasks based on keywords in the main task title.
   */
  suggestSubtasks(taskTitle) {
    if (!taskTitle) return [];
    
    const title = taskTitle.toLowerCase();
    
    // Coding / Software Development keywords
    if (title.match(/\b(build|develop|code|create|app|website|software|programming|make)\b/)) {
      return [
        { id: 1, text: "Define project requirements & design database schema", completed: false },
        { id: 2, text: "Set up development workspace & initialize repository", completed: false },
        { id: 3, text: "Design modern responsive wireframes / layout screens", completed: false },
        { id: 4, text: "Implement core business logic & state managers", completed: false },
        { id: 5, text: "Write testing logs and validate all UI flows", completed: false }
      ];
    }
    
    // Academic / Study keywords
    if (title.match(/\b(study|learn|read|exam|test|homework|assignment|prepare|quiz)\b/)) {
      return [
        { id: 1, text: "Gather reference materials, textbooks & notes", completed: false },
        { id: 2, text: "Read chapters & summarize core themes in a journal", completed: false },
        { id: 3, text: "Solve practical textbook questions & assignments", completed: false },
        { id: 4, text: "Create flashcards for key terms & active recall", completed: false },
        { id: 5, text: "Take a mock review test under strict time constraints", completed: false }
      ];
    }
    
    // Cleaning / Household keywords
    if (title.match(/\b(clean|wash|tidy|laundry|dishes|house|room|organize|cook|kitchen)\b/)) {
      return [
        { id: 1, text: "Gather necessary cleaning tools & supplies", completed: false },
        { id: 2, text: "Declutter surfaces & organize misplaced items", completed: false },
        { id: 3, text: "Wipe down desks, tables, and counters", completed: false },
        { id: 4, text: "Sweep, vacuum, or mop the floors", completed: false },
        { id: 5, text: "Empty trash bins & sanitize containers", completed: false }
      ];
    }

    // Work / Business keywords
    if (title.match(/\b(work|meeting|presentation|report|client|office|project|slides|email)\b/)) {
      return [
        { id: 1, text: "Collect raw metrics & draft key points", completed: false },
        { id: 2, text: "Outline deck slides & format visual themes", completed: false },
        { id: 3, text: "Write out presentation scripts / talking briefs", completed: false },
        { id: 4, text: "Rehearse delivery speech twice to refine timing", completed: false },
        { id: 5, text: "Distribute slides & request peer suggestions", completed: false }
      ];
    }

    // Purchase / Shopping keywords
    if (title.match(/\b(buy|shop|get|purchase|grocery|groceries|mall)\b/)) {
      return [
        { id: 1, text: "Create a list of required items & quantities", completed: false },
        { id: 2, text: "Research pricing & online availability", completed: false },
        { id: 3, text: "Check for available discounts or coupons", completed: false },
        { id: 4, text: "Purchase items & verify receipts", completed: false }
      ];
    }

    // Generic defaults
    return [
      { id: 1, text: "Deconstruct major objectives into milestones", completed: false },
      { id: 2, text: "Allocate a focused 30-minute time block", completed: false },
      { id: 3, text: "Execute initial phase & review details", completed: false },
      { id: 4, text: "Conduct post-completion checks", completed: false }
    ];
  },

  /**
   * AI Urgency & Priority Predictor
   * Predicts priority based on keyword flags.
   */
  predictPriority(taskTitle) {
    if (!taskTitle) return 'medium';
    
    const title = taskTitle.toLowerCase();
    
    // High Urgency triggers
    const highKeywords = ['asap', 'urgent', 'exam', 'deadline', 'now', 'critical', 'boss', 'client', 'immediately', 'due today', 'important'];
    
    // Low Urgency triggers
    const lowKeywords = ['someday', 'maybe', 'later', 'eventually', 'optional', 'whenever', 'backlog', 'idea'];
    
    for (const word of highKeywords) {
      if (title.includes(word)) return 'high';
    }
    
    for (const word of lowKeywords) {
      if (title.includes(word)) return 'low';
    }
    
    return 'medium';
  },

  /**
   * AI Productivity Insights
   * Analyzes tasks lists and yields tailored suggestions.
   */
  generateSuggestions(tasks) {
    const suggestions = [];
    const pending = tasks.filter(t => !t.completed);
    const completed = tasks.filter(t => t.completed);
    
    // Analyze overdue tasks
    const now = new Date();
    const overdueCount = pending.filter(t => {
      if (!t.dueDate) return false;
      const dueStr = `${t.dueDate}T${t.dueTime || '23:59:59'}`;
      return new Date(dueStr) < now;
    }).length;

    // Check count of high priorities
    const highPrioCount = pending.filter(t => t.priority === 'high').length;

    // Generate insights
    if (overdueCount > 0) {
      suggestions.push({
        type: 'danger',
        text: `⚠️ Critical: You have ${overdueCount} overdue task(s). Prioritize these first to stay on track!`
      });
    }

    if (highPrioCount >= 3) {
      suggestions.push({
        type: 'warning',
        text: `🔥 High Load: You have ${highPrioCount} high-priority tasks open. Try tackling them using the Pomodoro timer.`
      });
    }

    if (pending.length > 7) {
      suggestions.push({
        type: 'warning',
        text: `⚖️ Overload Alert: You have ${pending.length} pending items. Consider breaking down or delegating smaller milestones.`
      });
    }

    if (completed.length > 0 && pending.length === 0) {
      suggestions.push({
        type: 'success',
        text: `🏆 Inbox Zero! Excellent job completing your workload. Take a break or set your next goals!`
      });
    }

    // Default suggestions
    if (suggestions.length === 0) {
      suggestions.push({
        type: 'info',
        text: "💡 Tip: Break large tasks into subtasks to build momentum and track progress more easily."
      });
      suggestions.push({
        type: 'info',
        text: "🧠 Habit: Keep a 3-day completion streak going to lock in high focus levels."
      });
    }

    return suggestions;
  },

  /**
   * AI Daily Planner
   * Schedules active tasks into chronological hourly slots starting at 9:00 AM.
   */
  generateDailyPlanner(tasks) {
    const pending = tasks.filter(t => !t.completed);
    if (pending.length === 0) return [];

    // Sort pending tasks: High priority first, then medium, then low.
    // Secondary sort: Closest due dates first.
    const sortedTasks = [...pending].sort((a, b) => {
      const priorityWeight = { high: 3, medium: 2, low: 1 };
      const weightDiff = priorityWeight[b.priority] - priorityWeight[a.priority];
      if (weightDiff !== 0) return weightDiff;
      
      // Compare due dates
      if (a.dueDate && b.dueDate) {
        return new Date(a.dueDate) - new Date(b.dueDate);
      }
      if (a.dueDate) return -1;
      if (b.dueDate) return 1;
      return 0;
    });

    let currentHour = 9;
    let currentMinute = 0;
    const schedule = [];

    sortedTasks.slice(0, 5).forEach(task => {
      // Estimate time duration: High priority = 60m, Med = 40m, Low = 30m
      const duration = task.duration || (task.priority === 'high' ? 60 : task.priority === 'medium' ? 45 : 30);
      
      // Calculate display times
      const startHourStr = currentHour.toString().padStart(2, '0');
      const startMinStr = currentMinute.toString().padStart(2, '0');
      const startTime = `${startHourStr}:${startMinStr}`;

      // Advance clock
      currentMinute += duration;
      if (currentMinute >= 60) {
        currentHour += Math.floor(currentMinute / 60);
        currentMinute = currentMinute % 60;
      }

      const endHourStr = currentHour.toString().padStart(2, '0');
      const endMinStr = currentMinute.toString().padStart(2, '0');
      const endTime = `${endHourStr}:${endMinStr}`;

      schedule.push({
        timeSlot: `${startTime} - ${endTime}`,
        duration: `${duration}m`,
        task: task
      });
    });

    return schedule;
  }
};
