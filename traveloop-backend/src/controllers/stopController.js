const db = require('../config/db');

// POST /api/stops
exports.createStop = async (req, res) => {
  try {
    const { trip_id, city_id, arrival_date, departure_date, order_index, notes } = req.body;

    // Verify trip ownership
    const [trips] = await db.query(
      'SELECT id FROM trips WHERE id = ? AND user_id = ?',
      [trip_id, req.user.id]
    );
    if (trips.length === 0) return res.status(404).json({ error: 'Trip not found' });

    const [result] = await db.query(
      `INSERT INTO stops (trip_id, city_id, order_index, arrival_date, departure_date, notes)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [trip_id, city_id, order_index || 0, arrival_date || null, departure_date || null, notes || null]
    );

    const [rows] = await db.query(
      `SELECT s.*, c.name AS city_name, c.country AS city_country
       FROM stops s JOIN cities c ON s.city_id = c.id
       WHERE s.id = ?`,
      [result.insertId]
    );
    return res.status(201).json(rows[0]);
  } catch (err) {
    console.error('createStop error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// PUT /api/stops/:id
exports.updateStop = async (req, res) => {
  try {
    const stopId = req.params.id;

    // Verify ownership via trip
    const [stops] = await db.query(
      `SELECT s.* FROM stops s
       JOIN trips t ON s.trip_id = t.id
       WHERE s.id = ? AND t.user_id = ?`,
      [stopId, req.user.id]
    );
    if (stops.length === 0) return res.status(404).json({ error: 'Stop not found' });

    const stop = stops[0];
    const { arrival_date, departure_date, order_index, notes } = req.body;

    await db.query(
      `UPDATE stops SET arrival_date = ?, departure_date = ?, order_index = ?, notes = ?
       WHERE id = ?`,
      [
        arrival_date ?? stop.arrival_date,
        departure_date ?? stop.departure_date,
        order_index ?? stop.order_index,
        notes ?? stop.notes,
        stopId,
      ]
    );

    const [updated] = await db.query(
      `SELECT s.*, c.name AS city_name, c.country AS city_country
       FROM stops s JOIN cities c ON s.city_id = c.id
       WHERE s.id = ?`,
      [stopId]
    );
    return res.status(200).json(updated[0]);
  } catch (err) {
    console.error('updateStop error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// DELETE /api/stops/:id
exports.deleteStop = async (req, res) => {
  try {
    const stopId = req.params.id;

    const [stops] = await db.query(
      `SELECT s.id FROM stops s
       JOIN trips t ON s.trip_id = t.id
       WHERE s.id = ? AND t.user_id = ?`,
      [stopId, req.user.id]
    );
    if (stops.length === 0) return res.status(404).json({ error: 'Stop not found' });

    await db.query('DELETE FROM stops WHERE id = ?', [stopId]);
    return res.status(200).json({ message: 'Stop deleted' });
  } catch (err) {
    console.error('deleteStop error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};
