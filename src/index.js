const https = require("node:https");
const express = require("express");
const fs = require("node:fs");
const path = require("path");

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static("public"));
app.set("views", path.join(__dirname, "views"));
app.set("view engine", "ejs");

app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  next();
});

//Certificação
const options = {
  key: fs.readFileSync("./certs/server-key.pem"),
  cert: fs.readFileSync("./certs/server-cert.pem"),
};

// Autenticação
app.get("/", (req, res) => {
  res.render("auth", {
    titulo: "Login",
    modo: "login",
  });
});

app.get("/login", (req, res) => {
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

https.createServer(options, app).listen(PORT, () => {
  console.log(`Servidor HTTPS iniciado em https://localhost:${PORT}`);
});