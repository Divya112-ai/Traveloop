const db = require('../config/db');

// GET /api/checklist/:trip_id
exports.getChecklist = async (req, res) => {
  try {
    const tripId = req.params.trip_id;

    const [trips] = await db.query(
      'SELECT id FROM trips WHERE id = ? AND user_id = ?',
      [tripId, req.user.id]
    );
    if (trips.length === 0) return res.status(404).json({ error: 'Trip not found' });

    const { category } = req.query;
    let sql = 'SELECT * FROM checklist_items WHERE trip_id = ?';
    const params = [tripId];

    if (category) {
      sql += ' AND category = ?';
      params.push(category);
    }
    sql += ' ORDER BY category ASC, created_at ASC';

    const [rows] = await db.query(sql, params);
    return res.status(200).json(rows);
  } catch (err) {
    console.error('getChecklist error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// POST /api/checklist
exports.createChecklistItem = async (req, res) => {
  try {
    const { trip_id, item_name, category } = req.body;

    const [trips] = await db.query(
      'SELECT id FROM trips WHERE id = ? AND user_id = ?',
      [trip_id, req.user.id]
    );
    if (trips.length === 0) return res.status(404).json({ error: 'Trip not found' });

    const [result] = await db.query(
      'INSERT INTO checklist_items (trip_id, item_name, category) VALUES (?, ?, ?)',
      [trip_id, item_name, category || 'other']
    );

    const [rows] = await db.query('SELECT * FROM checklist_items WHERE id = ?', [result.insertId]);
    return res.status(201).json(rows[0]);
  } catch (err) {
    console.error('createChecklistItem error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// PUT /api/checklist/:id
exports.updateChecklistItem = async (req, res) => {
  try {
    const itemId = req.params.id;

    const [items] = await db.query(
      `SELECT ci.* FROM checklist_items ci
       JOIN trips t ON ci.trip_id = t.id
       WHERE ci.id = ? AND t.user_id = ?`,
      [itemId, req.user.id]
    );
    if (items.length === 0) return res.status(404).json({ error: 'Checklist item not found' });

    const item = items[0];
    const { item_name, category, is_packed } = req.body;

    await db.query(
      'UPDATE checklist_items SET item_name = ?, category = ?, is_packed = ? WHERE id = ?',
      [
        item_name ?? item.item_name,
        category ?? item.category,
        is_packed !== undefined ? is_packed : item.is_packed,
        itemId,
      ]
    );

    const [updated] = await db.query('SELECT * FROM checklist_items WHERE id = ?', [itemId]);
    return res.status(200).json(updated[0]);
  } catch (err) {
    console.error('updateChecklistItem error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// DELETE /api/checklist/:id
exports.deleteChecklistItem = async (req, res) => {
  try {
    const itemId = req.params.id;

    const [items] = await db.query(
      `SELECT ci.id FROM checklist_items ci
       JOIN trips t ON ci.trip_id = t.id
       WHERE ci.id = ? AND t.user_id = ?`,
      [itemId, req.user.id]
    );
    if (items.length === 0) return res.status(404).json({ error: 'Checklist item not found' });

    await db.query('DELETE FROM checklist_items WHERE id = ?', [itemId]);
    return res.status(200).json({ message: 'Item deleted' });
  } catch (err) {
    console.error('deleteChecklistItem error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};
