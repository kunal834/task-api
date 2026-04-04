const express = require('express');
const router = express.Router();
const taskService = require('../services/taskService');
const { validateCreateTask, validateUpdateTask } = require('../utils/validators');

router.get('/stats', (req, res) => {
  const stats = taskService.getStats();
  res.json(stats);
});

router.get('/', (req, res) => {
  const { status, page, limit } = req.query;
  
  // Get base data (filtered or all)
  let tasks = status ? taskService.getByStatus(status) : taskService.getAll();

  // Apply pagination if requested
  if (page !== undefined || limit !== undefined) {
    const pageNum = parseInt(page) || 1; 
    const limitNum = parseInt(limit) || 10;
    
    // Slice the array or call a specific pagination helper
    const start = (pageNum - 1) * limitNum;
    tasks = tasks.slice(start, start + limitNum);
  }

  res.json(tasks);
});

router.post('/', (req, res) => {
  const error = validateCreateTask(req.body);
  if (error) {
    return res.status(400).json({ error });
  }

  const task = taskService.create(req.body);
  res.status(201).json(task);
});

router.put('/:id', (req, res) => {
  const error = validateUpdateTask(req.body);
  if (error) {
    return res.status(400).json({ error });
  }

  const task = taskService.update(req.params.id, req.body);
  if (!task) {
    return res.status(404).json({ error: 'Task not found' });
  }

  res.json(task);
});

router.delete('/:id', (req, res) => {
  const deleted = taskService.remove(req.params.id);
  if (!deleted) {
    return res.status(404).json({ error: 'Task not found' });
  }

  res.status(204).send();
});

router.patch('/:id/complete', (req, res) => {
  const task = taskService.completeTask(req.params.id);
  if (!task) {
    return res.status(404).json({ error: 'Task not found' });
  }

  res.json(task);
});

// Additional route to assign a task to a user
router.patch('/:id/assign', (req, res) => {
  const { assignee } = req.body;

  // Validation
  if (!assignee || typeof assignee !== 'string' || assignee.trim() === '') {
    return res.status(400).json({ error: 'Assignee is required' });
  }

  const task = taskService.assignTask(req.params.id, assignee);

  if (!task) {
    return res.status(404).json({ error: 'Task not found' });
  }

  res.json(task);
});
module.exports = router;
