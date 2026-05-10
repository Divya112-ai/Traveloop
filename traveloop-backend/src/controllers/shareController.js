const db = require('../config/db');
const crypto = require('crypto');

// POST /api/share  (protected)
exports.createShare = async (req, res) => {
  try {
    const { trip_id } = req.body;

    // Verify ownership
    const [trips] = await db.query(
      'SELECT id FROM trips WHERE id = ? AND user_id = ?',
      [trip_id, req.user.id]
    );
    if (trips.length === 0) return res.status(404).json({ error: 'Trip not found' });

    // Check if share already exists
    const [existing] = await db.query(
      'SELECT * FROM shared_itineraries WHERE trip_id = ?',
      [trip_id]
    );

    let token;
    if (existing.length > 0) {
      token = existing[0].share_token;
    } else {
      token = crypto.randomBytes(32).toString('hex');
      await db.query(
        'INSERT INTO shared_itineraries (trip_id, share_token) VALUES (?, ?)',
        [trip_id, token]
      );
      // Mark trip as public and store token
      await db.query(
        'UPDATE trips SET is_public = 1, share_token = ? WHERE id = ?',
        [token, trip_id]
      );
    }

    const share_url = `${process.env.CLIENT_URL}/share/${token}`;
    return res.status(200).json({ share_url, token });
  } catch (err) {
    console.error('createShare error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// GET /api/share/:token  (public)
exports.getSharedTrip = async (req, res) => {
  try {
    const { token } = req.params;

    const [shares] = await db.query(
      'SELECT * FROM shared_itineraries WHERE share_token = ?',
      [token]
    );
    if (shares.length === 0) return res.status(404).json({ error: 'Share link not found or expired' });

    const share = shares[0];

    // Check expiry
    if (share.expires_at && new Date(share.expires_at) < new Date()) {
      return res.status(404).json({ error: 'Share link has expired' });
    }

    // Increment view count
    await db.query(
      'UPDATE shared_itineraries SET view_count = view_count + 1 WHERE id = ?',
      [share.id]
    );

    // Fetch full trip data
    const [trips] = await db.query('SELECT * FROM trips WHERE id = ?', [share.trip_id]);
    if (trips.length === 0) return res.status(404).json({ error: 'Trip not found' });

    const trip = trips[0];

    // Fetch stops with city info
    const [stops] = await db.query(
      `SELECT s.*, c.id AS city_id, c.name AS city_name, c.country AS city_country, c.image_url AS city_image
       FROM stops s
       JOIN cities c ON s.city_id = c.id
       WHERE s.trip_id = ?
       ORDER BY s.order_index ASC`,
      [trip.id]
    );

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
      delete stop.city_id;
      delete stop.city_name;
      delete stop.city_country;
      delete stop.city_image;
    }

    trip.stops = stops;
    trip.view_count = share.view_count + 1;

    return res.status(200).json(trip);
  } catch (err) {
    console.error('getSharedTrip error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};
