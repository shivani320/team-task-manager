const express = require('express');
const mongoose = require('mongoose');
const { authenticate } = require('../middleware/auth');
const Project = require('../models/Project');
const Task = require('../models/Task');

const router = express.Router();
router.use(authenticate);

const isProjectMember = (project, userId) => project.members.some((member) => member.user.toString() === userId.toString());

router.post('/', async (req, res, next) => {
  try {
    const { title, description, dueDate, status, projectId, assignee } = req.body;
    if (!title || !projectId) return res.status(400).json({ message: 'Title and projectId are required' });
    if (!mongoose.Types.ObjectId.isValid(projectId)) return res.status(400).json({ message: 'Invalid project id' });

    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    if (!isProjectMember(project, req.user._id)) return res.status(403).json({ message: 'Access denied' });

    const task = await Task.create({
      title,
      description,
      dueDate: dueDate ? new Date(dueDate) : undefined,
      status: status || 'Todo',
      project: projectId,
      assignee,
      createdBy: req.user._id,
    });

    await task.populate('assignee', 'name email');
    res.status(201).json(task);
  } catch (err) {
    next(err);
  }
});

router.get('/', async (req, res, next) => {
  try {
    const filter = { $or: [{ assignee: req.user._id }, { createdBy: req.user._id }] };
    if (req.query.projectId) {
      if (!mongoose.Types.ObjectId.isValid(req.query.projectId)) return res.status(400).json({ message: 'Invalid project id' });
      filter.project = req.query.projectId;
    }
    const tasks = await Task.find(filter)
      .populate('project', 'name')
      .populate('assignee', 'name email');
    res.json(tasks);
  } catch (err) {
    next(err);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, description, dueDate, status, assignee } = req.body;
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ message: 'Invalid task id' });

    const task = await Task.findById(id);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    const project = await Project.findById(task.project);
    if (!project || !isProjectMember(project, req.user._id)) return res.status(403).json({ message: 'Access denied' });

    if (title !== undefined) task.title = title;
    if (description !== undefined) task.description = description;
    if (dueDate !== undefined) task.dueDate = dueDate ? new Date(dueDate) : null;
    if (status !== undefined) task.status = status;
    if (assignee !== undefined) task.assignee = assignee;
    await task.save();
    await task.populate('assignee', 'name email');
    res.json(task);
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ message: 'Invalid task id' });

    const task = await Task.findById(id);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    const project = await Project.findById(task.project);
    if (!project || !isProjectMember(project, req.user._id)) return res.status(403).json({ message: 'Access denied' });

    await task.deleteOne();
    res.json({ message: 'Task removed' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
