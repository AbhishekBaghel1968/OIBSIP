const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const { Task } = require('../db');
const { GoogleGenerativeAI } = require('@google/generative-ai');

// Helper sleep to simulate AI processing lag for fallback mock responses
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Helper to initialize Gemini API
const getGeminiModel = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'YOUR_KEY_HERE' || apiKey.trim() === '') {
    return null;
  }
  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    return genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
  } catch (error) {
    console.error('Error initializing GoogleGenerativeAI:', error);
    return null;
  }
};

// Helper function to extract clean JSON from Gemini markdown code block
const parseGeminiJson = (text) => {
  try {
    // Strip markdown formatting if the model wrapped the JSON in backticks
    let cleaned = text.replace(/```json/gi, '').replace(/```/g, '').trim();
    return JSON.parse(cleaned);
  } catch (e) {
    console.error('Failed to parse Gemini response as JSON. Raw text was:', text);
    throw e;
  }
};

// @route   POST /api/ai/breakdown
// @desc    Break down a task into subtasks using Gemini or local rules
router.post('/breakdown', authMiddleware, async (req, res) => {
  const { title } = req.body;
  if (!title) {
    return res.status(400).json({ message: 'Task title is required.' });
  }

  const model = getGeminiModel();
  if (model) {
    try {
      const prompt = `Break down the task titled "${title}" into a list of 4-6 small, actionable subtasks. Provide the response as a JSON array of objects, where each object has a unique string "id" (like 'sb-1', 'sb-2', etc.), a string "title" representing the subtask action, and a boolean "completed" set to false. Do not include any markdown styling, tags, or extra text. Only return the JSON. Example: [{"id": "sb-1", "title": "Subtask title", "completed": false}]`;
      const result = await model.generateContent({
        contents: prompt,
        generationConfig: { responseMimeType: 'application/json' }
      });
      const responseText = result.response.text();
      const subtasks = parseGeminiJson(responseText);
      return res.json({ title, subtasks, source: 'gemini' });
    } catch (err) {
      console.error('Gemini breakdown error, falling back to rules:', err.message);
    }
  }

  // FALLBACK: Rule-based breakdown
  await delay(800);
  const titleLower = title.toLowerCase();
  let subtasks = [];

  if (titleLower.includes('project') || titleLower.includes('app') || titleLower.includes('website')) {
    subtasks = [
      { id: 'sb-1', title: 'Requirement gathering & planning', completed: false },
      { id: 'sb-2', title: 'Figma UI/UX mockups', completed: false },
      { id: 'sb-3', title: 'Frontend components layout', completed: false },
      { id: 'sb-4', title: 'Backend API endpoints integration', completed: false },
      { id: 'sb-5', title: 'Testing, QA, and deployment configuration', completed: false }
    ];
  } else if (titleLower.includes('study') || titleLower.includes('learn') || titleLower.includes('course') || titleLower.includes('exam')) {
    subtasks = [
      { id: 'sb-1', title: 'Review lecture notes & syllabus', completed: false },
      { id: 'sb-2', title: 'Read textbook chapters / documentation', completed: false },
      { id: 'sb-3', title: 'Write summary cheat-sheets', completed: false },
      { id: 'sb-4', title: 'Complete practice questions', completed: false },
      { id: 'sb-5', title: 'Take self-assessment quiz', completed: false }
    ];
  } else if (titleLower.includes('clean') || titleLower.includes('house') || titleLower.includes('room')) {
    subtasks = [
      { id: 'sb-1', title: 'Sort items and discard trash', completed: false },
      { id: 'sb-2', title: 'Dust surfaces and windows', completed: false },
      { id: 'sb-3', title: 'Vacuum or sweep floors', completed: false },
      { id: 'sb-4', title: 'Mop floor tile boards', completed: false },
      { id: 'sb-5', title: 'Organize items in closets and shelves', completed: false }
    ];
  } else if (titleLower.includes('trip') || titleLower.includes('travel') || titleLower.includes('vacation')) {
    subtasks = [
      { id: 'sb-1', title: 'Book flights and accommodations', completed: false },
      { id: 'sb-2', title: 'Research top sights and daily activities', completed: false },
      { id: 'sb-3', title: 'Create packing check-list', completed: false },
      { id: 'sb-4', title: 'Check passport validity and visa requirements', completed: false },
      { id: 'sb-5', title: 'Convert currency / arrange mobile data', completed: false }
    ];
  } else if (titleLower.includes('fitness') || titleLower.includes('workout') || titleLower.includes('gym')) {
    subtasks = [
      { id: 'sb-1', title: 'Warm-up stretching (5-10 mins)', completed: false },
      { id: 'sb-2', title: 'Core heavy compound lifting sets', completed: false },
      { id: 'sb-3', title: 'High-intensity accessory exercises', completed: false },
      { id: 'sb-4', title: 'Cardio cooling sets (15 mins)', completed: false },
      { id: 'sb-5', title: 'Post-workout protein meal', completed: false }
    ];
  } else {
    subtasks = [
      { id: 'sb-1', title: 'Research reference materials', completed: false },
      { id: 'sb-2', title: 'Draft initial outline / task steps', completed: false },
      { id: 'sb-3', title: 'Execute primary implementation work', completed: false },
      { id: 'sb-4', title: 'Review and refine work outputs', completed: false },
      { id: 'sb-5', title: 'Finalize submission / mark complete', completed: false }
    ];
  }

  res.json({ title, subtasks, source: 'fallback' });
});

// @route   POST /api/ai/priority
// @desc    Predict task priority based on terms using Gemini or local rules
router.post('/priority', authMiddleware, async (req, res) => {
  const { title, notes } = req.body;
  if (!title) {
    return res.status(400).json({ message: 'Title is required.' });
  }

  const model = getGeminiModel();
  if (model) {
    try {
      const prompt = `Analyze the task title: "${title}" and notes: "${notes || ''}". Predict its priority ("high", "medium", or "low") and its deadline risk assessment score ("High", "Medium", or "Low"). Provide a short, one-sentence reasoning for the predicted priority. Return the response as a JSON object of this structure: { "priority": "high"|"medium"|"low", "riskScore": "High"|"Medium"|"Low", "reasoning": "Reasoning text..." }. Do not include markdown code block syntax.`;
      const result = await model.generateContent({
        contents: prompt,
        generationConfig: { responseMimeType: 'application/json' }
      });
      const data = parseGeminiJson(result.response.text());
      return res.json({
        priority: data.priority || 'medium',
        riskScore: data.riskScore || 'Low',
        reasoning: data.reasoning || 'AI analyzed priority score.',
        source: 'gemini'
      });
    } catch (err) {
      console.error('Gemini priority error, falling back to rules:', err.message);
    }
  }

  // FALLBACK: Rule-based priority
  await delay(400);
  const text = `${title} ${notes || ''}`.toLowerCase();
  let priority = 'medium';
  let reasoning = 'Neutral priority detected based on standard timelines.';

  if (text.includes('urgent') || text.includes('deadline') || text.includes('asap') || text.includes('critical') || text.includes('emergency') || text.includes('boss')) {
    priority = 'high';
    reasoning = 'Urgent terms like "urgent", "asap", or "critical" were detected.';
  } else if (text.includes('whenever') || text.includes('someday') || text.includes('low') || text.includes('backlog') || text.includes('chill')) {
    priority = 'low';
    reasoning = 'Relaxed phrasing or "low/someday" priority markers detected.';
  }

  res.json({ priority, reasoning, source: 'fallback' });
});

// @route   POST /api/ai/schedule
// @desc    Generate an optimized daily schedule from active tasks
router.post('/schedule', authMiddleware, async (req, res) => {
  try {
    const tasks = await Task.find({ creatorId: req.user.id, completed: false });
    
    if (tasks.length === 0) {
      return res.json({
        message: 'No pending tasks found to auto-schedule. Try adding some tasks first!',
        schedule: []
      });
    }

    const model = getGeminiModel();
    if (model) {
      try {
        const tasksJson = JSON.stringify(tasks.map(t => ({
          id: t._id || t.id,
          title: t.title,
          priority: t.priority,
          category: t.category,
          estimatedTime: t.estimatedTime || 45,
          dueDate: t.dueDate || 'None'
        })));

        const prompt = `You are a productivity scheduling assistant. Given the following array of pending tasks: ${tasksJson}, generate an optimized daily schedule starting at 9:00 AM. Estimate order based on priority (High should generally come first) and urgency (due dates). Allow a 15-minute break between tasks. Provide the schedule as a JSON object containing:
        1. "message": A encouraging summary explaining the schedule structure.
        2. "schedule": An array of schedule items, where each item has: "taskId", "title", "priority", "category", "startTime", "endTime", and "duration" (e.g. "45 mins"). Start times must be formatted as "9:00 AM", "9:45 AM", etc.
        Only output the JSON object. Do not include markdown wraps.`;

        const result = await model.generateContent({
          contents: prompt,
          generationConfig: { responseMimeType: 'application/json' }
        });
        const data = parseGeminiJson(result.response.text());
        return res.json({
          message: data.message,
          schedule: data.schedule,
          source: 'gemini'
        });
      } catch (err) {
        console.error('Gemini scheduling error, falling back to algorithm:', err.message);
      }
    }

    // FALLBACK: Algorithmic scheduling
    await delay(1200);
    const sortedTasks = [...tasks].sort((a, b) => {
      const pLevel = { high: 3, medium: 2, low: 1 };
      const priorityDiff = pLevel[b.priority] - pLevel[a.priority];
      if (priorityDiff !== 0) return priorityDiff;
      
      if (a.dueDate && b.dueDate) {
        return new Date(a.dueDate) - new Date(b.dueDate);
      }
      return a.dueDate ? -1 : 1;
    });

    let currentHour = 9;
    let currentMinute = 0;
    const schedule = [];

    sortedTasks.forEach((task) => {
      const duration = task.estimatedTime || 45;
      
      const formatTime = (h, m) => {
        const ampm = h >= 12 ? 'PM' : 'AM';
        const displayHour = h % 12 === 0 ? 12 : h % 12;
        const displayMinute = m < 10 ? `0${m}` : m;
        return `${displayHour}:${displayMinute} ${ampm}`;
      };

      const startTimeStr = formatTime(currentHour, currentMinute);
      
      currentMinute += duration;
      currentHour += Math.floor(currentMinute / 60);
      currentMinute = currentMinute % 60;

      const endTimeStr = formatTime(currentHour, currentMinute);

      schedule.push({
        taskId: task._id || task.id,
        title: task.title,
        priority: task.priority,
        category: task.category,
        startTime: startTimeStr,
        endTime: endTimeStr,
        duration: `${duration} mins`
      });

      currentMinute += 15;
      currentHour += Math.floor(currentMinute / 60);
      currentMinute = currentMinute % 60;
    });

    res.json({
      message: 'AI has analyzed your pending tasks. Here is an optimized daily timeline starting at 9:00 AM, with built-in 15-minute breaks.',
      schedule,
      source: 'fallback'
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error during auto-scheduling.' });
  }
});

// @route   POST /api/ai/suggestions
// @desc    Get smart workload optimization advice
router.post('/suggestions', authMiddleware, async (req, res) => {
  try {
    const tasks = await Task.find({ creatorId: req.user.id, completed: false });
    const completedTasksCount = await Task.countDocuments({ creatorId: req.user.id, completed: true });
    const totalCount = tasks.length + completedTasksCount;
    const completionRate = totalCount > 0 ? (completedTasksCount / totalCount) * 100 : 0;

    const highPriorityTasks = tasks.filter(t => t.priority === 'high');
    const overdueTasks = tasks.filter(t => {
      if (!t.dueDate) return false;
      return new Date(t.dueDate) < new Date() && !t.completed;
    });

    const model = getGeminiModel();
    if (model) {
      try {
        const statsStr = `Total Tasks: ${totalCount}, Pending: ${tasks.length}, Completed: ${completedTasksCount}, Completion Rate: ${completionRate.toFixed(1)}%, High Priority Pending: ${highPriorityTasks.length}, Overdue: ${overdueTasks.length}`;
        const prompt = `Analyze the user's workload statistics: "${statsStr}". Generate exactly 3 highly personalized, motivational, and actionable productivity tips/warnings. Return the response as a JSON array of objects with the structure: [{"type": "danger"|"warning"|"success"|"info", "text": "advice description string"}]. Do not include markdown code block tags.`;
        
        const result = await model.generateContent({
          contents: prompt,
          generationConfig: { responseMimeType: 'application/json' }
        });
        const suggestions = parseGeminiJson(result.response.text());
        return res.json({ suggestions, source: 'gemini' });
      } catch (err) {
        console.error('Gemini suggestions error, falling back to static suggestions:', err.message);
      }
    }

    // FALLBACK: Rule-based static suggestions
    const suggestions = [];

    if (overdueTasks.length > 0) {
      suggestions.push({
        type: 'danger',
        text: `Urgent: You have ${overdueTasks.length} overdue task(s). AI recommends postponing low-priority tasks to resolve these immediately.`
      });
    }

    if (highPriorityTasks.length > 3) {
      suggestions.push({
        type: 'warning',
        text: `Workload overload: You have ${highPriorityTasks.length} high-priority tasks pending. Split them using AI Breakdown and delegate where possible.`
      });
    }

    if (completionRate > 80 && totalCount > 5) {
      suggestions.push({
        type: 'success',
        text: `Exceptional pace! You are maintaining an 80%+ completion rate. Time to schedule a recovery focus block.`
      });
    }

    if (tasks.length > 8) {
      suggestions.push({
        type: 'info',
        text: `Task backlog is growing. Try activating 'Focus Mode' and working through small subtasks to build momentum.`
      });
    }

    if (suggestions.length === 0) {
      suggestions.push({
        type: 'info',
        text: 'Workload stable. Use the Floating AI assistant to plan ahead or practice Pomodoro focus sprints.'
      });
    }

    res.json({ suggestions, source: 'fallback' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error generating suggestions.' });
  }
});

// @route   POST /api/ai/chat
// @desc    Interact with the floating AI chatbot
router.post('/chat', authMiddleware, async (req, res) => {
  const { message } = req.body;
  if (!message) {
    return res.status(400).json({ message: 'Message is required.' });
  }

  const model = getGeminiModel();
  if (model) {
    try {
      // Fetch active tasks to provide context to Gemini
      const activeTasks = await Task.find({ creatorId: req.user.id, completed: false }).limit(10);
      const tasksStr = activeTasks.map(t => `- [${t.priority} Priority] ${t.title} (${t.category})`).join('\n');

      const systemContext = `You are the TaskFlow AI Neural Node productivity assistant companion. The user has the following active tasks pending:\n${tasksStr || 'None'}.\nAnswer their questions warmly, intelligently, and offer concrete, actionable productivity/time management advice based on their queries. Keep your response brief, helpful, and concise (max 3-4 sentences).`;
      
      const prompt = `${systemContext}\n\nUser Question: ${message}`;
      const result = await model.generateContent(prompt);
      const reply = result.response.text().trim();
      return res.json({ reply, source: 'gemini' });
    } catch (err) {
      console.error('Gemini chat error, falling back to keyword responses:', err.message);
    }
  }

  // FALLBACK: Rule-based chatbot
  await delay(600);
  const msgLower = message.toLowerCase();
  let reply = '';

  if (msgLower.includes('work on next') || msgLower.includes('what should i do') || msgLower.includes('priority')) {
    try {
      const highTasks = await Task.find({ creatorId: req.user.id, completed: false, priority: 'high' });
      if (highTasks.length > 0) {
        reply = `You have high priority tasks pending. I recommend focusing on "${highTasks[0].title}" first. It's marked as urgent.`;
      } else {
        const anyTasks = await Task.find({ creatorId: req.user.id, completed: false });
        if (anyTasks.length > 0) {
          reply = `No high-priority tasks are active. You could make progress on "${anyTasks[0].title}" (${anyTasks[0].category}) to stay productive.`;
        } else {
          reply = 'Your workspace is empty! How about creating a new task and letting me break it down for you?';
        }
      }
    } catch (e) {
      reply = 'I suggest looking at your highest priority pending task in the main dashboard.';
    }
  } else if (msgLower.includes('pomodoro') || msgLower.includes('focus')) {
    reply = 'Focus Mode runs on 25-minute sprints followed by a 5-minute break. I have a timer built into the top dashboard bar to guide you!';
  } else if (msgLower.includes('gamification') || msgLower.includes('xp') || msgLower.includes('badge') || msgLower.includes('level')) {
    reply = 'You earn 10 XP points for every task you complete! Accumulate XP to level up and unlock exclusive digital badges displayed on your Profile page.';
  } else if (msgLower.includes('hello') || msgLower.includes('hi ') || msgLower.includes('hey')) {
    reply = 'Hello! I am your TaskFlow AI companion. I can help break down tasks, generate optimized schedules, predict priorities, or suggest focus workflows. What can I do for you today?';
  } else {
    reply = `Interesting query! As your productivity assistant, I suggest checking your Calendar schedule, completing pending high-priority actions, or utilizing Voice commands to command the dashboard hands-free.`;
  }

  res.json({ reply, source: 'fallback' });
});

// @route   GET /api/ai/status
// @desc    Check Gemini API Key status
router.get('/status', authMiddleware, (req, res) => {
  const apiKey = process.env.GEMINI_API_KEY;
  const isConfigured = !!(apiKey && apiKey !== 'YOUR_KEY_HERE' && apiKey.trim() !== '');
  res.json({ configured: isConfigured });
});

module.exports = router;
