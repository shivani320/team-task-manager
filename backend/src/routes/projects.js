const express = require('express');
const mongoose = require('mongoose');
const { authenticate } = require('../middleware/auth');
const Project = require('../models/Project');
const Task = require('../models/Task');
const User = require('../models/User');

const router = express.Router();
router.use(authenticate);

const findMember = (project, userId) => project.members.find((member) => member.user.toString() === userId.toString());

router.post('/', async (req, res, next) => {
  try {
    const { name, description, members = [] } = req.body;
    if (!name) return res.status(400).json({ message: 'Project name is required' });

    const project = await Project.create({
      name,
      description,
      owner: req.user._id,
      members: [{ user: req.user._id, role: 'Admin' }, ...members.map((member) => ({ user: member.user, role: member.role || 'Member' }))],
    });

    await project.populate('members.user', 'name email role');
    res.status(201).json(project);
  } catch (err) {
    next(err);
  }
});

router.get('/', async (req, res, next) => {
  try {
    const projects = await Project.find({ 'members.user': req.user._id }).populate('members.user', 'name email role');
    res.json(projects);
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ message: 'Invalid project id' });

    const project = await Project.findById(id).populate('members.user', 'name email role');
    if (!project) return res.status(404).json({ message: 'Project not found' });
    if (!findMember(project, req.user._id)) return res.status(403).json({ message: 'Access denied' });

    const tasks = await Task.find({ project: project._id }).populate('assignee', 'name email');
    res.json({ project, tasks });
  } catch (err) {
    next(err);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, description } = req.body;
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ message: 'Invalid project id' });

    const project = await Project.findById(id);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    const member = findMember(project, req.user._id);
    if (!member || member.role !== 'Admin') return res.status(403).json({ message: 'Admin-only action' });

    if (name) project.name = name;
    if (description !== undefined) project.description = description;
    await project.save();
    await project.populate('members.user', 'name email role');
    res.json(project);
  } catch (err) {
    next(err);
  }
});

router.post('/:id/members', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { email, role = 'Member' } = req.body;
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ message: 'Invalid project id' });
    if (!email) return res.status(400).json({ message: 'Email is required' });

    const project = await Project.findById(id);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    const member = findMember(project, req.user._id);
    if (!member || member.role !== 'Admin') return res.status(403).json({ message: 'Admin-only action' });

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (findMember(project, user._id)) return res.status(409).json({ message: 'User already on project' });

    project.members.push({ user: user._id, role });
    await project.save();
    await project.populate('members.user', 'name email role');
    res.status(201).json(project);
  } catch (err) {
    next(err);
  }
});

router.delete('/:id/members/:memberId', async (req, res, next) => {
  try {
    const { id, memberId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id) || !mongoose.Types.ObjectId.isValid(memberId)) return res.status(400).json({ message: 'Invalid id' });

    const project = await Project.findById(id);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    const caller = findMember(project, req.user._id);
    if (!caller || caller.role !== 'Admin') return res.status(403).json({ message: 'Admin-only action' });

    project.members = project.members.filter((m) => m.user.toString() !== memberId.toString());
    await project.save();
    await project.populate('members.user', 'name email role');
    res.json(project);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
