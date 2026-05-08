const { pool } = require('../config/database');

// GET /api/v1/admin/users - Admin only: get all users
const getAllUsers = async (req, res) => {
  try {
    const [users] = await pool.execute(
      'SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC'
    );
    res.status(200).json({ success: true, data: users, total: users.length });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ success: false, message: 'Internal server error.' });
  }
};

// DELETE /api/v1/admin/users/:id - Admin only: delete a user
const deleteUser = async (req, res) => {
  try {
    if (parseInt(req.params.id) === req.user.id) {
      return res.status(400).json({ success: false, message: 'Cannot delete your own account.' });
    }
    const [rows] = await pool.execute('SELECT id FROM users WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ success: false, message: 'User not found.' });

    await pool.execute('DELETE FROM users WHERE id = ?', [req.params.id]);
    res.status(200).json({ success: true, message: 'User deleted successfully.' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ success: false, message: 'Internal server error.' });
  }
};

// GET /api/v1/admin/stats
const getStats = async (req, res) => {
  try {
    const [[{ totalUsers }]] = await pool.execute('SELECT COUNT(*) as totalUsers FROM users');
    const [[{ totalTasks }]] = await pool.execute('SELECT COUNT(*) as totalTasks FROM tasks');
    const [[{ completedTasks }]] = await pool.execute("SELECT COUNT(*) as completedTasks FROM tasks WHERE status = 'completed'");
    const [[{ pendingTasks }]] = await pool.execute("SELECT COUNT(*) as pendingTasks FROM tasks WHERE status = 'pending'");

    res.status(200).json({
      success: true,
      data: { totalUsers, totalTasks, completedTasks, pendingTasks },
    });
  } catch (error) {
    console.error('Stats error:', error);
    res.status(500).json({ success: false, message: 'Internal server error.' });
  }
};

module.exports = { getAllUsers, deleteUser, getStats };
