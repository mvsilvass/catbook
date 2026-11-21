const { Pool } = require("pg");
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

pool
  .query("SELECT NOW()")
  .then(() => console.log("Conectado ao PostgreSQL"))
  .catch((err) => {
    console.error("Falha ao conectar ao PostgreSQL:", err.message);
    process.exit(1);
  });

module.exports = pool;
