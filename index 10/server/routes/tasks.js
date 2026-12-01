const express  = require('express');
const mongoose = require('mongoose');
const Task     = require('../models/Task');
const { protect } = require('../middleware/auth');

const router = express.Router();

/* Every task route below requires a valid JWT */
router.use(protect);

/* ---------- READ ALL (only this user's tasks) ---------- */
router.get('/', async (req, res) => {
  try {
    const tasks = await Task.find({ owner: req.user.id }).sort({ createdAt: -1 });
    res.status(200).json({ count: tasks.length, data: tasks });
  } catch (err) {
    res.status(500).json({ error: 'Could not fetch tasks' });
  }
});

/* ---------- CREATE ---------- */
router.post('/', async (req, res) => {
  try {
    const { title, priority } = req.body || {};

    if (!title || typeof title !== 'string' || title.trim().length < 3) {
      return res.status(400).json({ error: 'Title must be at least 3 characters.' });
    }

    const task = await Task.create({
      title:    title.trim(),
      priority: ['High', 'Medium', 'Low'].includes(priority) ? priority : 'Medium',
      owner:    req.user.id
    });
    res.status(201).json({ data: task });
  } catch (err) {
    res.status(500).json({ error: 'Could not create task' });
  }
});

/* ---------- UPDATE ---------- */
router.put('/:id', async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: 'Invalid task id.' });
    }

    // owner condition prevents editing someone else's task
    const task = await Task.findOne({ _id: req.params.id, owner: req.user.id });
    if (!task) {
      return res.status(404).json({ error: 'Task not found.' });
    }

    if (req.body.title !== undefined)     task.title     = req.body.title.trim();
    if (req.body.priority !== undefined)  task.priority  = req.body.priority;
    if (req.body.completed !== undefined) task.completed = req.body.completed;

    await task.save();
    res.status(200).json({ data: task });
  } catch (err) {
    res.status(500).json({ error: 'Could not update task' });
  }
});

/* ---------- DELETE ---------- */
router.delete('/:id', async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: 'Invalid task id.' });
    }

    const task = await Task.findOneAndDelete({ _id: req.params.id, owner: req.user.id });
    if (!task) {
      return res.status(404).json({ error: 'Task not found.' });
    }
    res.status(200).json({ data: task });
  } catch (err) {
    res.status(500).json({ error: 'Could not delete task' });
  }
});

module.exports = router;