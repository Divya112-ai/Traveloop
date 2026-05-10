const db = require('../config/db');

// GET /api/cities
exports.getCities = async (req, res) => {
  try {
    const { search, region, popular, limit = 20, offset = 0 } = req.query;

    let sql = 'SELECT * FROM cities WHERE 1=1';
    const params = [];

    if (search) {
      sql += ' AND (name LIKE ? OR country LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }
    if (region) {
      sql += ' AND region LIKE ?';
      params.push(`%${region}%`);
    }
    if (popular === 'true') {
      sql += ' ORDER BY popularity DESC';
    } else {
      sql += ' ORDER BY name ASC';
    }

    sql += ' LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));

    const [rows] = await db.query(sql, params);
    return res.status(200).json(rows);
  } catch (err) {
    console.error('getCities error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// GET /api/cities/:id
exports.getCityById = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM cities WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ error: 'City not found' });
    return res.status(200).json(rows[0]);
  } catch (err) {
    console.error('getCityById error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// POST /api/cities  (admin only)
exports.createCity = async (req, res) => {
  try {
    const { name, country, region, cost_index, popularity, image_url } = req.body;
    const [result] = await db.query(
      `INSERT INTO cities (name, country, region, cost_index, popularity, image_url)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [name, country, region || null, cost_index || 0, popularity || 0, image_url || null]
    );
    const [rows] = await db.query('SELECT * FROM cities WHERE id = ?', [result.insertId]);
    return res.status(201).json(rows[0]);
  } catch (err) {
    console.error('createCity error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};
