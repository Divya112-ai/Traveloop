const db = require('../config/db');
const bcrypt = require('bcrypt');

// GET /api/users/me
exports.getMe = async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT id, name, email, profile_photo, language, role, created_at FROM users WHERE id = ?',
      [req.user.id]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'User not found' });
    return res.status(200).json(rows[0]);
  } catch (err) {
    console.error('getMe error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// PUT /api/users/me
exports.updateMe = async (req, res) => {
  try {
    const { name, email, language, profile_photo, password } = req.body;

    const [users] = await db.query('SELECT * FROM users WHERE id = ?', [req.user.id]);
    if (users.length === 0) return res.status(404).json({ error: 'User not found' });

    const user = users[0];

    // Check email uniqueness if changing
    if (email && email !== user.email) {
      const [dup] = await db.query('SELECT id FROM users WHERE email = ? AND id != ?', [email, req.user.id]);
      if (dup.length > 0) return res.status(409).json({ error: 'Email already in use' });
    }

    let password_hash = user.password_hash;
    if (password) {
      password_hash = await bcrypt.hash(password, 10);
    }

    await db.query(
      'UPDATE users SET name = ?, email = ?, language = ?, profile_photo = ?, password_hash = ? WHERE id = ?',
      [
        name ?? user.name,
        email ?? user.email,
        language ?? user.language,
        profile_photo ?? user.profile_photo,
        password_hash,
        req.user.id,
      ]
    );

    const [updated] = await db.query(
      'SELECT id, name, email, profile_photo, language, role, created_at FROM users WHERE id = ?',
      [req.user.id]
    );
    return res.status(200).json(updated[0]);
  } catch (err) {
    console.error('updateMe error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// DELETE /api/users/me
exports.deleteMe = async (req, res) => {
  try {
    await db.query('DELETE FROM users WHERE id = ?', [req.user.id]);
    return res.status(200).json({ message: 'Account deleted' });
  } catch (err) {
    console.error('deleteMe error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};
