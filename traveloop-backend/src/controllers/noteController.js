const db = require('../config/db');

// GET /api/notes/:trip_id
exports.getNotes = async (req, res) => {
  try {
    const tripId = req.params.trip_id;

    const [trips] = await db.query(
      'SELECT id FROM trips WHERE id = ? AND user_id = ?',
      [tripId, req.user.id]
    );
    if (trips.length === 0) return res.status(404).json({ error: 'Trip not found' });

    const [rows] = await db.query(
      'SELECT * FROM trip_notes WHERE trip_id = ? ORDER BY note_date DESC, created_at DESC',
      [tripId]
    );
    return res.status(200).json(rows);
  } catch (err) {
    console.error('getNotes error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// POST /api/notes
exports.createNote = async (req, res) => {
  try {
    const { trip_id, stop_id, title, content, note_date } = req.body;

    const [trips] = await db.query(
      'SELECT id FROM trips WHERE id = ? AND user_id = ?',
      [trip_id, req.user.id]
    );
    if (trips.length === 0) return res.status(404).json({ error: 'Trip not found' });

    const [result] = await db.query(
      `INSERT INTO trip_notes (trip_id, stop_id, title, content, note_date)
       VALUES (?, ?, ?, ?, ?)`,
      [trip_id, stop_id || null, title || null, content || null, note_date || null]
    );

    const [rows] = await db.query('SELECT * FROM trip_notes WHERE id = ?', [result.insertId]);
    return res.status(201).json(rows[0]);
  } catch (err) {
    console.error('createNote error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// PUT /api/notes/:id
exports.updateNote = async (req, res) => {
  try {
    const noteId = req.params.id;

    const [notes] = await db.query(
      `SELECT n.* FROM trip_notes n
       JOIN trips t ON n.trip_id = t.id
       WHERE n.id = ? AND t.user_id = ?`,
      [noteId, req.user.id]
    );
    if (notes.length === 0) return res.status(404).json({ error: 'Note not found' });

    const note = notes[0];
    const { title, content, note_date, stop_id } = req.body;

    await db.query(
      'UPDATE trip_notes SET title = ?, content = ?, note_date = ?, stop_id = ? WHERE id = ?',
      [
        title ?? note.title,
        content ?? note.content,
        note_date ?? note.note_date,
        stop_id !== undefined ? stop_id : note.stop_id,
        noteId,
      ]
    );

    const [updated] = await db.query('SELECT * FROM trip_notes WHERE id = ?', [noteId]);
    return res.status(200).json(updated[0]);
  } catch (err) {
    console.error('updateNote error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// DELETE /api/notes/:id
exports.deleteNote = async (req, res) => {
  try {
    const noteId = req.params.id;

    const [notes] = await db.query(
      `SELECT n.id FROM trip_notes n
       JOIN trips t ON n.trip_id = t.id
       WHERE n.id = ? AND t.user_id = ?`,
      [noteId, req.user.id]
    );
    if (notes.length === 0) return res.status(404).json({ error: 'Note not found' });

    await db.query('DELETE FROM trip_notes WHERE id = ?', [noteId]);
    return res.status(200).json({ message: 'Note deleted' });
  } catch (err) {
    console.error('deleteNote error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};
