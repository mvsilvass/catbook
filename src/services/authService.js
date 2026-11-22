const pool = require("./../data/database");
const bcrypt = require("bcrypt");

const register = async (name, email, password) => {
  const password_hash = await bcrypt.hash(password, 10);

  const result = await pool.query(
    "INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id, name, email",
    [name.trim(), email.trim().toLowerCase(), password_hash],
  );

  return result.rows[0];
};

const authenticate = async (email, password) => {
  const result = await pool.query("SELECT * FROM users WHERE email = $1", [
    email.trim().toLowerCase(),
  ]);

  const user = result.rows[0];
  if (!user) return null;

  const isValidPassword = await bcrypt.compare(password, user.password_hash);
  if (!isValidPassword) return null;

  return user;
};

module.exports = {
  authenticate,
  register,
};
