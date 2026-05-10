const db = require('../config/db');

// GET /api/budget/:trip_id
exports.getBudget = async (req, res) => {
  try {
    const tripId = req.params.trip_id;

    // Verify ownership
    const [trips] = await db.query(
      'SELECT id FROM trips WHERE id = ? AND user_id = ?',
      [tripId, req.user.id]
    );
    if (trips.length === 0) return res.status(404).json({ error: 'Trip not found' });

    const [items] = await db.query(
      'SELECT * FROM budget_items WHERE trip_id = ? ORDER BY date ASC',
      [tripId]
    );

    // Build summary
    let total_estimated = 0;
    let total_actual = 0;
    const by_category = { transport: 0, stay: 0, food: 0, activity: 0, other: 0 };

    for (const item of items) {
      total_estimated += parseFloat(item.estimated_cost || 0);
      total_actual += parseFloat(item.actual_cost || 0);
      if (by_category[item.category] !== undefined) {
        by_category[item.category] += parseFloat(item.actual_cost || item.estimated_cost || 0);
      }
    }

    return res.status(200).json({
      items,
      summary: { total_estimated, total_actual, by_category },
    });
  } catch (err) {
    console.error('getBudget error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// POST /api/budget
exports.createBudgetItem = async (req, res) => {
  try {
    const { trip_id, category, label, estimated_cost, actual_cost, date } = req.body;

    // Verify ownership
    const [trips] = await db.query(
      'SELECT id FROM trips WHERE id = ? AND user_id = ?',
      [trip_id, req.user.id]
    );
    if (trips.length === 0) return res.status(404).json({ error: 'Trip not found' });

    const [result] = await db.query(
      `INSERT INTO budget_items (trip_id, category, label, estimated_cost, actual_cost, date)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [trip_id, category, label || null, estimated_cost || 0, actual_cost || null, date || null]
    );

    const [rows] = await db.query('SELECT * FROM budget_items WHERE id = ?', [result.insertId]);
    return res.status(201).json(rows[0]);
  } catch (err) {
    console.error('createBudgetItem error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// PUT /api/budget/:id
exports.updateBudgetItem = async (req, res) => {
  try {
    const itemId = req.params.id;

    const [items] = await db.query(
      `SELECT bi.* FROM budget_items bi
       JOIN trips t ON bi.trip_id = t.id
       WHERE bi.id = ? AND t.user_id = ?`,
      [itemId, req.user.id]
    );
    if (items.length === 0) return res.status(404).json({ error: 'Budget item not found' });

    const item = items[0];
    const { category, label, estimated_cost, actual_cost, date } = req.body;

    await db.query(
      `UPDATE budget_items SET category = ?, label = ?, estimated_cost = ?, actual_cost = ?, date = ?
       WHERE id = ?`,
      [
        category ?? item.category,
        label ?? item.label,
        estimated_cost ?? item.estimated_cost,
        actual_cost ?? item.actual_cost,
        date ?? item.date,
        itemId,
      ]
    );

    const [updated] = await db.query('SELECT * FROM budget_items WHERE id = ?', [itemId]);
    return res.status(200).json(updated[0]);
  } catch (err) {
    console.error('updateBudgetItem error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// DELETE /api/budget/:id
exports.deleteBudgetItem = async (req, res) => {
  try {
    const itemId = req.params.id;

    const [items] = await db.query(
      `SELECT bi.id FROM budget_items bi
       JOIN trips t ON bi.trip_id = t.id
       WHERE bi.id = ? AND t.user_id = ?`,
      [itemId, req.user.id]
    );
    if (items.length === 0) return res.status(404).json({ error: 'Budget item not found' });

    await db.query('DELETE FROM budget_items WHERE id = ?', [itemId]);
    return res.status(200).json({ message: 'Budget item deleted' });
  } catch (err) {
    console.error('deleteBudgetItem error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};
