const { pool } = require('../config/database');

// GET /api/v1/tasks - Get tasks (user sees own, admin sees all)
const getTasks = async (req, res) => {
  try {
    const { status, priority, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    let query = `SELECT t.*, u.name as user_name, u.email as user_email 
                 FROM tasks t JOIN users u ON t.user_id = u.id WHERE 1=1`;
    const params = [];

    if (req.user.role !== 'admin') {
      query += ' AND t.user_id = ?';
      params.push(req.user.id);
    }
    if (status) { query += ' AND t.status = ?'; params.push(status); }
    if (priority) { query += ' AND t.priority = ?'; params.push(priority); }

    query += ' ORDER BY t.created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));

    const [tasks] = await pool.execute(query, params);

    // Count total
    let countQuery = 'SELECT COUNT(*) as total FROM tasks WHERE 1=1';
    const countParams = [];
    if (req.user.role !== 'admin') { countQuery += ' AND user_id = ?'; countParams.push(req.user.id); }
    if (status) { countQuery += ' AND status = ?'; countParams.push(status); }
    if (priority) { countQuery += ' AND priority = ?'; countParams.push(priority); }

    const [countResult] = await pool.execute(countQuery, countParams);
    const total = countResult[0].total;

    res.status(200).json({
      success: true,
      data: tasks,
      pagination: { total, page: parseInt(page), limit: parseInt(limit), pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('Get tasks error:', error);
    res.status(500).json({ success: false, message: 'Internal server error.' });
  }
};

// GET /api/v1/tasks/:id
const getTaskById = async (req, res) => {
  try {
    const [rows] = await pool.execute(
      'SELECT t.*, u.name as user_name FROM tasks t JOIN users u ON t.user_id = u.id WHERE t.id = ?',
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ success: false, message: 'Task not found.' });

    const task = rows[0];
    if (req.user.role !== 'admin' && task.user_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    res.status(200).json({ success: true, data: task });
  } catch (error) {
    console.error('Get task error:', error);
    res.status(500).json({ success: false, message: 'Internal server error.' });
  }
};

// POST /api/v1/tasks
const createTask = async (req, res) => {
  try {
    const { title, description, status, priority } = req.body;
    const [result] = await pool.execute(
      'INSERT INTO tasks (title, description, status, priority, user_id) VALUES (?, ?, ?, ?, ?)',
      [title, description || null, status || 'pending', priority || 'medium', req.user.id]
    );
    const [task] = await pool.execute('SELECT * FROM tasks WHERE id = ?', [result.insertId]);
    res.status(201).json({ success: true, message: 'Task created successfully.', data: task[0] });
  } catch (error) {
    console.error('Create task error:', error);
    res.status(500).json({ success: false, message: 'Internal server error.' });
  }
};

// PUT /api/v1/tasks/:id
const updateTask = async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM tasks WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ success: false, message: 'Task not found.' });

    const task = rows[0];
    if (req.user.role !== 'admin' && task.user_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    const { title, description, status, priority } = req.body;
    await pool.execute(
      'UPDATE tasks SET title = ?, description = ?, status = ?, priority = ? WHERE id = ?',
      [title || task.title, description ?? task.description, status || task.status, priority || task.priority, req.params.id]
    );

    const [updated] = await pool.execute('SELECT * FROM tasks WHERE id = ?', [req.params.id]);
    res.status(200).json({ success: true, message: 'Task updated successfully.', data: updated[0] });
  } catch (error) {
    console.error('Update task error:', error);
    res.status(500).json({ success: false, message: 'Internal server error.' });
  }
};

// DELETE /api/v1/tasks/:id
const deleteTask = async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM tasks WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ success: false, message: 'Task not found.' });

    const task = rows[0];
    if (req.user.role !== 'admin' && task.user_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    await pool.execute('DELETE FROM tasks WHERE id = ?', [req.params.id]);
    res.status(200).json({ success: true, message: 'Task deleted successfully.' });
  } catch (error) {
    console.error('Delete task error:', error);
    res.status(500).json({ success: false, message: 'Internal server error.' });
  }
};

module.exports = { getTasks, getTaskById, createTask, updateTask, deleteTask };
