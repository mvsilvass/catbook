const pool = require("./../data/database");
const bcrypt = require("bcrypt");

const register = async (name, email, password) => {
  const password_hash = await bcrypt.hash(password, 12);

  try {
    const result = await pool.query(
      "INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3)",
      [name.trim(), email.trim().toLowerCase(), password_hash],
    );
  } catch (err) {
    if (err.code === "23505") {
      const error = new Error("Este e-mail já está cadastrado.");
      error.status = 409;
      throw error;
    }
    throw err;
  }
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
