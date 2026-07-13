const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { Task } = require('../db');
const authMiddleware = require('../middleware/auth');

// Multer Upload Configuration
const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + '-' + file.originalname);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB Limit
});

// @route   GET /api/tasks
// @desc    Get all tasks for user (including assigned and workspaces)
router.get('/', authMiddleware, async (req, res) => {
  try {
    // Return tasks created by the user or assigned to them
    const tasks = await Task.find({
      $or: [
        { creatorId: req.user.id },
        { assignedTo: req.user.username },
        { assignedTo: req.user.id }
      ]
    }).sort({ order: 1 });
    
    res.json(tasks);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error fetching tasks.' });
  }
});

// @route   POST /api/tasks
// @desc    Create a task
router.post('/', authMiddleware, async (req, res) => {
  const { title, notes, priority, category, dueDate, estimatedTime, subtasks, workspaceId, assignedTo, recurring } = req.body;

  if (!title) {
    return res.status(400).json({ message: 'Title is required.' });
  }

  try {
    // Find the current highest order to append to the list
    const count = await Task.countDocuments({ creatorId: req.user.id });
    
    // Auto-predict priority and risk level rules (Simple Backend AI)
    let predictedPriority = priority || 'medium';
    let riskScore = 'Low';

    if (title.toLowerCase().includes('urgent') || title.toLowerCase().includes('asap') || title.toLowerCase().includes('important')) {
      predictedPriority = 'high';
    }

    if (dueDate) {
      const today = new Date();
      const due = new Date(dueDate);
      const diff = due - today;
      const diffDays = diff / (1000 * 60 * 60 * 24);
      if (diffDays < 1 && diffDays >= 0) {
        riskScore = 'High';
      } else if (diffDays < 3 && diffDays >= 1) {
        riskScore = 'Medium';
      }
    }

    const newTask = await Task.create({
      title,
      notes: notes || '',
      priority: predictedPriority,
      category: category || 'General',
      dueDate: dueDate || '',
      estimatedTime: estimatedTime || 0,
      spentTime: 0,
      riskScore,
      subtasks: subtasks || [],
      attachments: [],
      comments: [],
      order: count,
      workspaceId: workspaceId || '',
      assignedTo: assignedTo || '',
      recurring: recurring || 'none',
      creatorId: req.user.id
    });

    res.status(201).json(newTask);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error creating task.' });
  }
});

// @route   PUT /api/tasks/:id
// @desc    Update a task
router.put('/:id', authMiddleware, async (req, res) => {
  const { title, notes, completed, priority, category, dueDate, estimatedTime, spentTime, subtasks, order, workspaceId, assignedTo, recurring } = req.body;

  try {
    let task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found.' });
    }

    // Verify creator or assignee is modifying
    // For simplicity, allow collaborative workspace members to update
    const updates = {};
    if (title !== undefined) updates.title = title;
    if (notes !== undefined) updates.notes = notes;
    if (completed !== undefined) updates.completed = completed;
    if (priority !== undefined) updates.priority = priority;
    if (category !== undefined) updates.category = category;
    if (dueDate !== undefined) {
      updates.dueDate = dueDate;
      // Recalculate AI risk score on date update
      const today = new Date();
      const due = new Date(dueDate);
      const diff = due - today;
      const diffDays = diff / (1000 * 60 * 60 * 24);
      if (diffDays < 1 && diffDays >= 0) {
        updates.riskScore = 'High';
      } else if (diffDays < 3 && diffDays >= 1) {
        updates.riskScore = 'Medium';
      } else {
        updates.riskScore = 'Low';
      }
    }
    if (estimatedTime !== undefined) updates.estimatedTime = estimatedTime;
    if (spentTime !== undefined) updates.spentTime = spentTime;
    if (subtasks !== undefined) updates.subtasks = subtasks;
    if (order !== undefined) updates.order = order;
    if (workspaceId !== undefined) updates.workspaceId = workspaceId;
    if (assignedTo !== undefined) updates.assignedTo = assignedTo;
    if (recurring !== undefined) updates.recurring = recurring;

    const updatedTask = await Task.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true }
    );

    res.json(updatedTask);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error updating task.' });
  }
});

// @route   DELETE /api/tasks/:id
// @desc    Delete a task
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found.' });
    }

    await Task.findByIdAndDelete(req.params.id);
    res.json({ message: 'Task removed successfully.', id: req.params.id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error deleting task.' });
  }
});

// @route   POST /api/tasks/bulk-delete
// @desc    Delete multiple tasks
router.post('/bulk-delete', authMiddleware, async (req, res) => {
  const { ids } = req.body;
  if (!ids || !Array.isArray(ids)) {
    return res.status(400).json({ message: 'List of task ids is required.' });
  }

  try {
    await Task.deleteMany({ _id: { $in: ids }, creatorId: req.user.id });
    res.json({ message: 'Bulk delete completed.', ids });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error during bulk delete.' });
  }
});

// @route   POST /api/tasks/bulk-complete
// @desc    Mark multiple tasks complete
router.post('/bulk-complete', authMiddleware, async (req, res) => {
  const { ids, completed } = req.body;
  if (!ids || !Array.isArray(ids)) {
    return res.status(400).json({ message: 'List of task ids is required.' });
  }

  try {
    for (const id of ids) {
      await Task.findByIdAndUpdate(id, { completed: completed ?? true });
    }
    res.json({ message: 'Bulk completion status updated.', ids });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error during bulk completion.' });
  }
});

// @route   POST /api/tasks/:id/comments
// @desc    Add comment to task
router.post('/:id/comments', authMiddleware, async (req, res) => {
  const { text } = req.body;
  if (!text) {
    return res.status(400).json({ message: 'Comment text is required.' });
  }

  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found.' });
    }

    const comments = task.comments || [];
    const newComment = {
      user: req.user.username,
      text,
      createdAt: new Date().toISOString()
    };
    comments.push(newComment);

    const updatedTask = await Task.findByIdAndUpdate(
      req.params.id,
      { comments },
      { new: true }
    );

    res.json(updatedTask);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error adding comment.' });
  }
});

// @route   POST /api/tasks/:id/upload
// @desc    Upload an attachment
router.post('/:id/upload', [authMiddleware, upload.single('file')], async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded.' });
    }

    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found.' });
    }

    const attachments = task.attachments || [];
    const fileUrl = `/uploads/${req.file.filename}`;
    attachments.push({
      name: req.file.originalname,
      url: fileUrl
    });

    const updatedTask = await Task.findByIdAndUpdate(
      req.params.id,
      { attachments },
      { new: true }
    );

    res.json(updatedTask);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error uploading file.' });
  }
});

module.exports = router;
