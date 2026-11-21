const https = require("node:https");
const express = require("express");
const fs = require("node:fs");
const path = require("path");
require("dotenv").config();

const PORT = process.env.PORT;
const app = express();

const session = require("express-session");
const pool = require("./data/database");
const bcrypt = require("bcrypt");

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

app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
      maxAge: 1000 * 60 * 60,
    },
  }),
);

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

app.post("/login", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).render("auth", {
      titulo: "Login",
      modo: "login",
      type: "erro",
      erro: "Preencha e-mail e senha!",
    });
  }

  try {
    const user = await authenticate(email, password);

    if (!user) {
      return res.status(400).render("auth", {
        titulo: "Login",
        modo: "login",
        type: "erro",
        erro: "Email ou senha incorretos!",
      });
    }

    req.session.regenerate((err) => {
      if (err) {
        console.error(err);
        return res.status(500).send("Erro ao criar sessão.");
      }

      req.session.userId = user.id;
      req.session.userEmail = user.email;
      res.redirect("/gatos");
    });
  } catch (err) {
    console.error(err);
    return res.status(500).render("auth", {
      titulo: "Login",
      modo: "login",
      type: "erro",
      erro: "Erro interno no servidor.",
    });
  }
});

app.get("/cadastro", (req, res) => {
  res.render("auth", {
    titulo: "Cadastro",
    modo: "cadastro",
  });
});

app.post("/cadastro", async (req, res) => {
  const { name, email, password } = req.body;

  if (!email || !password || password.length < 6) {
    return res.status(400).render("auth", {
      titulo: "Cadastro",
      modo: "cadastro",
      type: "erro",
      erro: "Informe nome, e-mail e uma senha com pelo menos 6 caracteres",
    });
  }

  const password_hash = await bcrypt.hash(password, 10);

  try {
    await pool.query(
      "INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3)",
      [name, email.trim().toLowerCase(), password_hash],
    );
    res.render("auth", {
      titulo: "Login",
      modo: "login",
      type: "sucesso",
      message: "Conta criada com sucesso!",
    });
  } catch (err) {
    console.error(err);

    if (err.code === "23505") {
      return res.status(400).render("auth", {
        titulo: "Cadastro",
        modo: "cadastro",
        type: "erro",
        message: "Este e-mail já está cadastrado.",
      });
    }

    res.status(500).render("auth", {
      titulo: "Cadastro",
      modo: "cadastro",
      type: "erro",
      message: "Erro ao realizar o cadastro",
    });
  }
});

app.get("/gatos", (req, res) => {
  if (!req.session.userId) {
    return res.render("auth", {
      titulo: "Login",
      modo: "login",
      type: "erro",
      message: "Você está deslogado!",
    });
  }

  res.render("cats");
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
