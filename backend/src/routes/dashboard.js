const express = require('express');
const { authenticate } = require('../middleware/auth');
const Task = require('../models/Task');
const Project = require('../models/Project');

const router = express.Router();
router.use(authenticate);

router.get('/', async (req, res, next) => {
  try {
    const projects = await Project.find({ 'members.user': req.user._id });
    const projectIds = projects.map((project) => project._id);

    const tasks = await Task.find({ project: { $in: projectIds } }).populate('assignee', 'name email project');
    const now = new Date();
    const summary = {
      total: tasks.length,
      byStatus: tasks.reduce((acc, task) => {
        acc[task.status] = (acc[task.status] || 0) + 1;
        return acc;
      }, {}),
      overdue: tasks.filter((task) => task.dueDate && task.dueDate < now && task.status !== 'Done').length,
      myTasks: tasks.filter((task) => task.assignee && task.assignee._id.toString() === req.user._id.toString()).length,
    };

    res.json({ summary, tasks: tasks.slice(0, 50) });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
