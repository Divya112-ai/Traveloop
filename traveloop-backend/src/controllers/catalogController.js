const db = require('../config/db');

// GET /api/catalog/activities
exports.searchCatalog = async (req, res) => {
  try {
    const { type, maxCost, duration, search, city } = req.query;

    let sql = 'SELECT * FROM activity_catalog WHERE 1=1';
    const params = [];

    if (type) {
      sql += ' AND type = ?';
      params.push(type);
    }
    if (maxCost) {
      sql += ' AND cost <= ?';
      params.push(parseFloat(maxCost));
    }
    if (duration) {
      sql += ' AND duration = ?';
      params.push(duration);
    }
    if (search) {
      sql += ' AND (name LIKE ? OR description LIKE ? OR city LIKE ?)';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }
    if (city) {
      sql += ' AND city LIKE ?';
      params.push(`%${city}%`);
    }

    sql += ' ORDER BY name ASC LIMIT 50';

    const [rows] = await db.query(sql, params);
    return res.status(200).json(rows);
  } catch (err) {
    console.error('searchCatalog error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// POST /api/catalog/trips/:tripId/add
exports.addToTrip = async (req, res) => {
  try {
    const { tripId } = req.params;
    const { activity_id } = req.body;

    // Verify trip ownership
    const [trips] = await db.query(
      'SELECT id FROM trips WHERE id = ? AND user_id = ?',
      [tripId, req.user.id]
    );
    if (trips.length === 0) return res.status(404).json({ error: 'Trip not found' });

    // Check if already added
    const [existing] = await db.query(
      'SELECT id FROM trip_activity_catalog WHERE trip_id = ? AND activity_id = ?',
      [tripId, activity_id]
    );
    if (existing.length > 0) {
      return res.status(409).json({ error: 'Activity already added to this trip' });
    }

    await db.query(
      'INSERT INTO trip_activity_catalog (trip_id, activity_id) VALUES (?, ?)',
      [tripId, activity_id]
    );

    return res.status(201).json({ message: 'Activity added to trip' });
  } catch (err) {
    console.error('addToTrip error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// GET /api/catalog/trips/:tripId
exports.getTripCatalogActivities = async (req, res) => {
  try {
    const { tripId } = req.params;

    const [rows] = await db.query(
      `SELECT ac.*, tac.added_at
       FROM trip_activity_catalog tac
       JOIN activity_catalog ac ON tac.activity_id = ac.id
       WHERE tac.trip_id = ?
       ORDER BY tac.added_at DESC`,
      [tripId]
    );
    return res.status(200).json(rows);
  } catch (err) {
    console.error('getTripCatalogActivities error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// DELETE /api/catalog/trips/:tripId/:activityId
exports.removeFromTrip = async (req, res) => {
  try {
    const { tripId, activityId } = req.params;

    await db.query(
      'DELETE FROM trip_activity_catalog WHERE trip_id = ? AND activity_id = ?',
      [tripId, activityId]
    );
    return res.status(200).json({ message: 'Activity removed from trip' });
  } catch (err) {
    console.error('removeFromTrip error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};
