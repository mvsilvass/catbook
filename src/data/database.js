const { Pool } = require("pg");
const bcrypt = require("bcrypt");
require("dotenv").config();

const pool = new Pool({
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
  max: 10,
});

async function initialData() {
  const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) return;

  try {
    const userExists = await pool.query(
      "SELECT id FROM users WHERE email = $1",
      [ADMIN_EMAIL],
    );

    if (userExists.rows.length === 0) {
      const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 10);
      await pool.query(
        "INSERT INTO users (name, email, password_hash, is_admin) VALUES ($1, $2, $3, TRUE)",
        [ADMIN_NAME, ADMIN_EMAIL, passwordHash],
      );
      console.log("Dados iniciais carregados: Admin cadastrado!");
    }
  } catch (err) {
    console.error("Erro ao carregar dados iniciais:", err.message);
  }
}

pool
  .query("SELECT NOW()")
  .then(async () => {
    console.log("Conectado ao PostgreSQL");
    await initialData();
  })
  .catch((err) => {
    console.error("Falha ao conectar ao PostgreSQL:", err.message);
    process.exit(1);
  });

module.exports = pool;
