const db = require('../config/db');

// GET /api/activities/search
exports.searchActivities = async (req, res) => {
  try {
    const { city_id, type, search } = req.query;

    let sql = `
      SELECT a.*, s.city_id, c.name AS city_name
      FROM activities a
      JOIN stops s ON a.stop_id = s.id
      JOIN cities c ON s.city_id = c.id
      WHERE 1=1
    `;
    const params = [];

    if (city_id) {
      sql += ' AND s.city_id = ?';
      params.push(city_id);
    }
    if (type) {
      sql += ' AND a.type = ?';
      params.push(type);
    }
    if (search) {
      sql += ' AND (a.name LIKE ? OR a.description LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    sql += ' ORDER BY a.name ASC LIMIT 50';

    const [rows] = await db.query(sql, params);
    return res.status(200).json(rows);
  } catch (err) {
    console.error('searchActivities error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// POST /api/activities
exports.createActivity = async (req, res) => {
  try {
    const { stop_id, name, type, scheduled_date, start_time, duration_hrs, cost, description } = req.body;

    // Verify stop belongs to a trip owned by this user
    const [stops] = await db.query(
      `SELECT s.id FROM stops s
       JOIN trips t ON s.trip_id = t.id
       WHERE s.id = ? AND t.user_id = ?`,
      [stop_id, req.user.id]
    );
    if (stops.length === 0) return res.status(404).json({ error: 'Stop not found' });

    const [result] = await db.query(
      `INSERT INTO activities (stop_id, name, type, scheduled_date, start_time, duration_hrs, cost, description)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [stop_id, name, type || 'sight', scheduled_date || null, start_time || null, duration_hrs || null, cost || 0, description || null]
    );

    const [rows] = await db.query('SELECT * FROM activities WHERE id = ?', [result.insertId]);
    return res.status(201).json(rows[0]);
  } catch (err) {
    console.error('createActivity error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// PUT /api/activities/:id
exports.updateActivity = async (req, res) => {
  try {
    const actId = req.params.id;

    // Verify ownership
    const [acts] = await db.query(
      `SELECT a.* FROM activities a
       JOIN stops s ON a.stop_id = s.id
       JOIN trips t ON s.trip_id = t.id
       WHERE a.id = ? AND t.user_id = ?`,
      [actId, req.user.id]
    );
    if (acts.length === 0) return res.status(404).json({ error: 'Activity not found' });

    const act = acts[0];
    const { name, type, scheduled_date, start_time, duration_hrs, cost, description } = req.body;

    await db.query(
      `UPDATE activities SET name = ?, type = ?, scheduled_date = ?, start_time = ?,
       duration_hrs = ?, cost = ?, description = ? WHERE id = ?`,
      [
        name ?? act.name,
        type ?? act.type,
        scheduled_date ?? act.scheduled_date,
        start_time ?? act.start_time,
        duration_hrs ?? act.duration_hrs,
        cost ?? act.cost,
        description ?? act.description,
        actId,
      ]
    );

    const [updated] = await db.query('SELECT * FROM activities WHERE id = ?', [actId]);
    return res.status(200).json(updated[0]);
  } catch (err) {
    console.error('updateActivity error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// DELETE /api/activities/:id
exports.deleteActivity = async (req, res) => {
  try {
    const actId = req.params.id;

    const [acts] = await db.query(
      `SELECT a.id FROM activities a
       JOIN stops s ON a.stop_id = s.id
       JOIN trips t ON s.trip_id = t.id
       WHERE a.id = ? AND t.user_id = ?`,
      [actId, req.user.id]
    );
    if (acts.length === 0) return res.status(404).json({ error: 'Activity not found' });

    await db.query('DELETE FROM activities WHERE id = ?', [actId]);
    return res.status(200).json({ message: 'Activity deleted' });
  } catch (err) {
    console.error('deleteActivity error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};
