const { Op } = require('sequelize');
const Task = require('../models/Task');

// @desc    Get all tasks with search, filter, sort, and pagination
// @route   GET /api/tasks
// @access  Private
const getTasks = async (req, res) => {
  try {
    const { search, status, sort, page = 1, limit = 5 } = req.query;

    const queryOptions = {
      where: {
        userId: req.user.id
      }
    };

    // 1. Filter by status
    if (status && status !== 'All') {
      queryOptions.where.status = status;
    }

    // 2. Search by title or description
    if (search) {
      queryOptions.where[Op.or] = [
        { title: { [Op.like]: `%${search}%` } },
        { description: { [Op.like]: `%${search}%` } }
      ];
    }

    // 3. Sorting
    if (sort === 'oldest') {
      queryOptions.order = [['createdAt', 'ASC']];
    } else {
      // Default: Newest first
      queryOptions.order = [['createdAt', 'DESC']];
    }

    // 4. Pagination calculation
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const offset = (pageNum - 1) * limitNum;

    // Fetch matching tasks with pagination
    const { count, rows } = await Task.findAndCountAll({
      ...queryOptions,
      limit: limitNum,
      offset: offset
    });

    // 5. Calculate statistics (always based on ALL user tasks, not paginated/filtered ones)
    const allUserTasks = await Task.findAll({
      where: { userId: req.user.id }
    });

    const stats = {
      total: allUserTasks.length,
      pending: allUserTasks.filter(t => t.status === 'Pending').length,
      inProgress: allUserTasks.filter(t => t.status === 'In Progress').length,
      completed: allUserTasks.filter(t => t.status === 'Completed').length
    };

    res.json({
      tasks: rows,
      pagination: {
        totalItems: count,
        totalPages: Math.ceil(count / limitNum),
        currentPage: pageNum,
        limit: limitNum
      },
      stats
    });
  } catch (error) {
    console.error('Error fetching tasks:', error);
    res.status(500).json({ message: 'Server error while fetching tasks' });
  }
};

// @desc    Create a new task
// @route   POST /api/tasks
// @access  Private
const createTask = async (req, res) => {
  try {
    const { title, description, status } = req.body;

    // Simple validation (can also be handled by Sequelize validation, but check here for nice error message)
    if (!title) {
      return res.status(400).json({ message: 'Title is required' });
    }
    if (!description || description.length < 20) {
      return res.status(400).json({ message: 'Description is required and must be at least 20 characters' });
    }

    const task = await Task.create({
      title,
      description,
      status: status || 'Pending',
      userId: req.user.id
    });

    res.status(201).json(task);
  } catch (error) {
    console.error('Error creating task:', error);
    if (error.name === 'SequelizeValidationError') {
      const messages = error.errors.map(err => err.message);
      return res.status(400).json({ message: messages.join(', ') });
    }
    res.status(500).json({ message: 'Server error while creating task' });
  }
};

// @desc    Update task status
// @route   PUT /api/tasks/:id
// @access  Private
const updateTask = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, title, description } = req.body;

    const task = await Task.findOne({
      where: { id, userId: req.user.id }
    });

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Update fields if provided
    if (status) task.status = status;
    if (title) task.title = title;
    if (description) {
      if (description.length < 20) {
        return res.status(400).json({ message: 'Description must be at least 20 characters long' });
      }
      task.description = description;
    }

    await task.save();
    res.json(task);
  } catch (error) {
    console.error('Error updating task:', error);
    if (error.name === 'SequelizeValidationError') {
      const messages = error.errors.map(err => err.message);
      return res.status(400).json({ message: messages.join(', ') });
    }
    res.status(500).json({ message: 'Server error while updating task' });
  }
};

// @desc    Delete task
// @route   DELETE /api/tasks/:id
// @access  Private
const deleteTask = async (req, res) => {
  try {
    const { id } = req.params;

    const task = await Task.findOne({
      where: { id, userId: req.user.id }
    });

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    await task.destroy();
    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    console.error('Error deleting task:', error);
    res.status(500).json({ message: 'Server error while deleting task' });
  }
};

module.exports = {
  getTasks,
  createTask,
  updateTask,
  deleteTask
};
