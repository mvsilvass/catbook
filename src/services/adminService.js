const pool = require("./../data/database");

async function getAllUsers(requesterId) {
  const requester = await pool.query(
    "SELECT is_admin FROM users WHERE id = $1",
    [requesterId],
  );

  if (requester.rows.length === 0 || !requester.rows[0].is_admin) {
    const error = new Error("Acesso negado.");
    error.status = 403;
    throw error;
  }

  const result = await pool.query(
    "SELECT id, name, email, is_admin, created_at FROM users ORDER BY id ASC",
  );

  return result.rows;
}

module.exports = { getAllUsers };