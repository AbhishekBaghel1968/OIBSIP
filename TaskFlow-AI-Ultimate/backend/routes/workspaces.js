const express = require('express');
const router = express.Router();
const { Workspace, User } = require('../db');
const authMiddleware = require('../middleware/auth');

// @route   GET /api/workspaces
// @desc    Get user workspaces
router.get('/', authMiddleware, async (req, res) => {
  try {
    // Find workspaces where user is creator or in members list
    const workspaces = await Workspace.find({
      $or: [
        { creatorId: req.user.id },
        { 'members.userId': req.user.id }
      ]
    });
    res.json(workspaces);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error fetching workspaces.' });
  }
});

// @route   POST /api/workspaces
// @desc    Create a workspace
router.post('/', authMiddleware, async (req, res) => {
  const { name } = req.body;
  if (!name) {
    return res.status(400).json({ message: 'Workspace name is required.' });
  }

  try {
    const newWorkspace = await Workspace.create({
      name,
      creatorId: req.user.id,
      members: [
        { userId: req.user.id, username: req.user.username, role: 'admin' }
      ]
    });
    res.status(201).json(newWorkspace);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error creating workspace.' });
  }
});

// @route   POST /api/workspaces/:id/members
// @desc    Add member to workspace
router.post('/:id/members', authMiddleware, async (req, res) => {
  const { memberEmailOrUsername, role } = req.body;
  if (!memberEmailOrUsername) {
    return res.status(400).json({ message: 'Email or Username of member is required.' });
  }

  try {
    const workspace = await Workspace.findById(req.params.id);
    if (!workspace) {
      return res.status(404).json({ message: 'Workspace not found.' });
    }

    // Check if requester is admin
    const requesterMember = workspace.members.find(m => m.userId === req.user.id);
    const isCreator = workspace.creatorId === req.user.id;
    if (!isCreator && (!requesterMember || requesterMember.role !== 'admin')) {
      return res.status(403).json({ message: 'Only workspace admins can add members.' });
    }

    // Find the member user in database
    let memberUser = await User.findOne({ email: memberEmailOrUsername });
    if (!memberUser) {
      memberUser = await User.findOne({ username: memberEmailOrUsername });
    }

    if (!memberUser) {
      return res.status(404).json({ message: 'User not found in system.' });
    }

    const memberUserId = memberUser._id || memberUser.id;

    // Check if already a member
    const alreadyMember = workspace.members.some(m => m.userId === memberUserId);
    if (alreadyMember) {
      return res.status(400).json({ message: 'User is already a member of this workspace.' });
    }

    workspace.members.push({
      userId: memberUserId,
      username: memberUser.username,
      role: role || 'member'
    });

    const updatedWorkspace = await Workspace.findByIdAndUpdate(
      req.params.id,
      { members: workspace.members },
      { new: true }
    );

    res.json(updatedWorkspace);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error adding member.' });
  }
});

// @route   DELETE /api/workspaces/:id
// @desc    Delete workspace
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const workspace = await Workspace.findById(req.params.id);
    if (!workspace) {
      return res.status(404).json({ message: 'Workspace not found.' });
    }

    if (workspace.creatorId !== req.user.id) {
      return res.status(403).json({ message: 'Only the creator can delete the workspace.' });
    }

    await Workspace.findByIdAndDelete(req.params.id);
    res.json({ message: 'Workspace deleted.', id: req.params.id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error deleting workspace.' });
  }
});

module.exports = router;
