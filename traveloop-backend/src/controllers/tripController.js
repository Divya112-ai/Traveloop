const db = require('../config/db');
const crypto = require('crypto');

// GET /api/trips
exports.getTrips = async (req, res) => {
  try {
    const { limit } = req.query;
    let sql = `
      SELECT t.*, COUNT(s.id) AS stop_count
      FROM trips t
      LEFT JOIN stops s ON t.id = s.trip_id
      WHERE t.user_id = ?
      GROUP BY t.id
      ORDER BY t.created_at DESC
    `;
    const params = [req.user.id];
    if (limit) {
      sql += ' LIMIT ?';
      params.push(parseInt(limit));
    }
    const [rows] = await db.query(sql, params);
    return res.status(200).json(rows);
  } catch (err) {
    console.error('getTrips error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// GET /api/trips/:id
exports.getTripById = async (req, res) => {
  try {
    const tripId = req.params.id;

    // Fetch trip and verify ownership
    const [trips] = await db.query(
      'SELECT * FROM trips WHERE id = ? AND user_id = ?',
      [tripId, req.user.id]
    );
    if (trips.length === 0) return res.status(404).json({ error: 'Trip not found' });

    const trip = trips[0];

    // Fetch stops with city info
    const [stops] = await db.query(
      `SELECT s.*, c.id AS city_id, c.name AS city_name, c.country AS city_country, c.image_url AS city_image
       FROM stops s
       JOIN cities c ON s.city_id = c.id
       WHERE s.trip_id = ?
       ORDER BY s.order_index ASC`,
      [tripId]
    );

    // Fetch activities for each stop
    for (const stop of stops) {
      const [activities] = await db.query(
        'SELECT * FROM activities WHERE stop_id = ? ORDER BY start_time ASC',
        [stop.id]
      );
      stop.city = {
        id: stop.city_id,
        name: stop.city_name,
        country: stop.city_country,
        image_url: stop.city_image,
      };
      stop.activities = activities;
      // Clean up flat city fields
      delete stop.city_id;
      delete stop.city_name;
      delete stop.city_country;
      delete stop.city_image;
    }

    trip.stops = stops;
    return res.status(200).json(trip);
  } catch (err) {
    console.error('getTripById error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// POST /api/trips
exports.createTrip = async (req, res) => {
  try {
    const { name, description, start_date, end_date, total_budget, cover_photo } = req.body;
    const [result] = await db.query(
      `INSERT INTO trips (user_id, name, description, start_date, end_date, total_budget, cover_photo)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [req.user.id, name, description || null, start_date || null, end_date || null, total_budget || 0, cover_photo || null]
    );
    const [rows] = await db.query('SELECT * FROM trips WHERE id = ?', [result.insertId]);
    return res.status(201).json(rows[0]);
  } catch (err) {
    console.error('createTrip error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// PUT /api/trips/:id
exports.updateTrip = async (req, res) => {
  try {
    const tripId = req.params.id;
    const [existing] = await db.query(
      'SELECT * FROM trips WHERE id = ? AND user_id = ?',
      [tripId, req.user.id]
    );
    if (existing.length === 0) return res.status(404).json({ error: 'Trip not found' });

    const { name, description, start_date, end_date, total_budget, cover_photo, is_public } = req.body;
    const trip = existing[0];

    await db.query(
      `UPDATE trips SET
        name = ?, description = ?, start_date = ?, end_date = ?,
        total_budget = ?, cover_photo = ?, is_public = ?
       WHERE id = ?`,
      [
        name ?? trip.name,
        description ?? trip.description,
        start_date ?? trip.start_date,
        end_date ?? trip.end_date,
        total_budget ?? trip.total_budget,
        cover_photo ?? trip.cover_photo,
        is_public ?? trip.is_public,
        tripId,
      ]
    );

    const [updated] = await db.query('SELECT * FROM trips WHERE id = ?', [tripId]);
    return res.status(200).json(updated[0]);
  } catch (err) {
    console.error('updateTrip error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// DELETE /api/trips/:id
exports.deleteTrip = async (req, res) => {
  try {
    const tripId = req.params.id;
    const [existing] = await db.query(
      'SELECT id FROM trips WHERE id = ? AND user_id = ?',
      [tripId, req.user.id]
    );
    if (existing.length === 0) return res.status(404).json({ error: 'Trip not found' });

    await db.query('DELETE FROM trips WHERE id = ?', [tripId]);
    return res.status(200).json({ message: 'Trip deleted' });
  } catch (err) {
    console.error('deleteTrip error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// POST /api/trips/copy
exports.copyTrip = async (req, res) => {
  try {
    const { trip_id } = req.body;

    // Source trip must be public
    const [trips] = await db.query(
      'SELECT * FROM trips WHERE id = ? AND is_public = 1',
      [trip_id]
    );
    if (trips.length === 0) return res.status(404).json({ error: 'Trip not found or not public' });

    const source = trips[0];

    // Create new trip for current user
    const [newTrip] = await db.query(
      `INSERT INTO trips (user_id, name, description, start_date, end_date, total_budget, cover_photo)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [req.user.id, `${source.name} (copy)`, source.description, source.start_date, source.end_date, source.total_budget, source.cover_photo]
    );
    const newTripId = newTrip.insertId;

    // Copy stops
    const [stops] = await db.query('SELECT * FROM stops WHERE trip_id = ?', [trip_id]);
    for (const stop of stops) {
      const [newStop] = await db.query(
        `INSERT INTO stops (trip_id, city_id, order_index, arrival_date, departure_date, notes)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [newTripId, stop.city_id, stop.order_index, stop.arrival_date, stop.departure_date, stop.notes]
      );
      // Copy activities for this stop
      const [activities] = await db.query('SELECT * FROM activities WHERE stop_id = ?', [stop.id]);
      for (const act of activities) {
        await db.query(
          `INSERT INTO activities (stop_id, name, type, scheduled_date, start_time, duration_hrs, cost, description)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [newStop.insertId, act.name, act.type, act.scheduled_date, act.start_time, act.duration_hrs, act.cost, act.description]
        );
      }
    }

    const [result] = await db.query('SELECT * FROM trips WHERE id = ?', [newTripId]);
    return res.status(201).json(result[0]);
  } catch (err) {
    console.error('copyTrip error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};
