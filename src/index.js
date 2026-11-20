const https = require("node:https");
const express = require("express");
const fs = require("node:fs");
const path = require("path");
require("dotenv").config();

const PORT = process.env.PORT;
const app = express();

const pool = require("./data/database");

app.use(express.json());
app.use(express.static("public"));
app.use(express.urlencoded({ extended: true }));
app.set("views", path.join(__dirname, "views"));
app.set("view engine", "ejs");

app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader(
    "Access-Control-Allow-Methods",
    "GET, POST, PUT, DELETE, OPTIONS",
  );
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  next();
});

//Certificação
const options = {
  key: fs.readFileSync("./certs/server-key.pem"),
  cert: fs.readFileSync("./certs/server-cert.pem"),
};

// Autenticação
app.get(["/", "/login"], (req, res) => {
  res.render("auth", {
    titulo: "Login",
    modo: "login",
  });
});

app.get("/cadastro", (req, res) => {
  res.render("auth", {
    titulo: "Cadastro",
    modo: "cadastro",
  });
});

app.post("/cadastro", async (req, res) => {
  const { name, email, password } = req.body;
  const password_hash = password;

  try {
    await pool.query(
      "INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3)",
      [name, email, password_hash],
    );
    res.redirect("/login");
  } catch (err) {
    console.error(err);
    res.status(500).send("Erro ao cadastrar usuario.");
  }
});

pool
  .query("SELECT NOW()")
  .then(() => console.log("Conectado ao PostgreSQL"))
  .catch((err) => {
    console.error("Falha ao conectar ao PostgreSQL:", err.message);
    process.exit(1);
  });

https.createServer(options, app).listen(PORT, () => {
  console.log(`Servidor HTTPS iniciado em https://localhost:${PORT}`);
});
