const db = require('../config/db');

// GET /api/admin/stats
exports.getStats = async (req, res) => {
  try {
    const [[{ total_users }]] = await db.query('SELECT COUNT(*) AS total_users FROM users');
    const [[{ total_trips }]] = await db.query('SELECT COUNT(*) AS total_trips FROM trips');
    const [[{ trips_this_week }]] = await db.query(
      'SELECT COUNT(*) AS trips_this_week FROM trips WHERE created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)'
    );
    const [[{ active_users_30d }]] = await db.query(
      'SELECT COUNT(*) AS active_users_30d FROM users WHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)'
    );
    const [top_cities] = await db.query(
      `SELECT c.name, COUNT(s.id) AS count
       FROM stops s
       JOIN cities c ON s.city_id = c.id
       GROUP BY c.id, c.name
       ORDER BY count DESC
       LIMIT 5`
    );
    // Trips per week (last 8 weeks)
    const [trips_per_week] = await db.query(
      `SELECT DATE_FORMAT(created_at, '%Y-W%u') AS week, COUNT(*) AS count
       FROM trips
       WHERE created_at >= DATE_SUB(NOW(), INTERVAL 8 WEEK)
       GROUP BY week
       ORDER BY week ASC`
    );

    return res.status(200).json({
      total_users,
      total_trips,
      trips_this_week,
      active_users_30d,
      top_cities,
      trips_per_week,
    });
  } catch (err) {
    console.error('getStats error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// GET /api/admin/users
exports.getUsers = async (req, res) => {
  try {
    const { search } = req.query;
    let sql = `
      SELECT u.id, u.name, u.email, u.role, u.is_active, u.created_at,
             COUNT(t.id) AS trip_count
      FROM users u
      LEFT JOIN trips t ON u.id = t.user_id
      WHERE 1=1
    `;
    const params = [];
    if (search) {
      sql += ' AND (u.name LIKE ? OR u.email LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }
    sql += ' GROUP BY u.id ORDER BY u.created_at DESC';

    const [rows] = await db.query(sql, params);
    return res.status(200).json(rows);
  } catch (err) {
    console.error('getUsers error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// PUT /api/admin/users/:id/status
exports.updateUserStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { is_active } = req.body;

    await db.query('UPDATE users SET is_active = ? WHERE id = ?', [is_active ? 1 : 0, id]);
    return res.status(200).json({ message: 'User status updated' });
  } catch (err) {
    console.error('updateUserStatus error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// DELETE /api/admin/users/:id
exports.deleteUser = async (req, res) => {
  try {
    const userId = req.params.id;

    if (parseInt(userId) === req.user.id) {
      return res.status(400).json({ error: 'Cannot delete your own account via admin route' });
    }

    const [users] = await db.query('SELECT id FROM users WHERE id = ?', [userId]);
    if (users.length === 0) return res.status(404).json({ error: 'User not found' });

    await db.query('DELETE FROM users WHERE id = ?', [userId]);
    return res.status(200).json({ message: 'User deleted' });
  } catch (err) {
    console.error('deleteUser error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// GET /api/admin/trips
exports.getTrips = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    const [rows] = await db.query(
      `SELECT t.id, t.name, t.start_date, t.end_date, t.is_public, t.created_at,
              u.name AS user_name, u.email AS user_email,
              COUNT(s.id) AS stop_count
       FROM trips t
       JOIN users u ON t.user_id = u.id
       LEFT JOIN stops s ON t.id = s.trip_id
       GROUP BY t.id
       ORDER BY t.created_at DESC
       LIMIT ? OFFSET ?`,
      [parseInt(limit), offset]
    );

    const [[{ total }]] = await db.query('SELECT COUNT(*) AS total FROM trips');

    return res.status(200).json({ trips: rows, total, page: parseInt(page), limit: parseInt(limit) });
  } catch (err) {
    console.error('getAdminTrips error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};
