const session = require("express-session");
const https = require("node:https");
const express = require("express");
const fs = require("node:fs");
const path = require("path");
require("dotenv").config();

const PORT = process.env.PORT;
const app = express();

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
      secure: true,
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

const { isAuthenticated, isAuthorized } = require("./guards/authGuard");
const authController = require("./controllers/authController");
const catsController = require("./controllers/catsController");
const favoritesController = require("./controllers/favoritesController");

app.use(authController);
app.use(catsController);
app.use(favoritesController);

app.get("/admin", isAuthenticated, isAuthorized, (req, res) => {
  res.send("Área restrita de administração");
});

https.createServer(options, app).listen(PORT, () => {
  console.log(`Servidor HTTPS iniciado em https://localhost:${PORT}`);
});
