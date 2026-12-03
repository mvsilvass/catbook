const express = require("express");
const router = express.Router();

const { isAuthenticated } = require("../guards/authGuard");
const authService = require("../services/authService");

router.get(["/", "/login"], (req, res) => {
  if (req.session.userId) return res.redirect("/gatos");

  res.status(200).render("auth", {
    titulo: "Login",
    modo: "login",
  });
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  if (!email?.trim() || !password) {
    return res.status(400).render("auth", {
      titulo: "Login",
      modo: "login",
      type: "error",
      message: "Preencha e-mail e senha!",
    });
  }

  try {
    const user = await authService.authenticate(email, password);

    if (!user) {
      return res.status(401).render("auth", {
        titulo: "Login",
        modo: "login",
        type: "error",
        message: "Email ou senha incorretos!",
      });
    }

    req.session.regenerate((err) => {
      if (err) {
        console.error("[POST /login] Erro ao regenerar sessão:", err);
        return res.status(500).send("Erro ao criar sessão.");
      }

      req.session.userId = user.id;
      req.session.userEmail = user.email;
      req.session.isAdmin = user.is_admin;

      req.session.save((err) => {
        if (err) {
          console.error("[POST /login] Erro ao salvar sessão:", err);
          return res.status(500).send("Erro ao salvar sessão.");
        }
        res.redirect("/gatos");
      });
    });
  } catch (err) {
    console.error("[POST /login] Erro inesperado ao autenticar usuário:", err);
    return res.status(500).render("auth", {
      titulo: "Login",
      modo: "login",
      type: "error",
      message: "Erro interno no servidor.",
    });
  }
});

router.get("/cadastro", (req, res) => {
  if (req.session.userId) return res.redirect("/gatos");

  res.status(200).render("auth", {
    titulo: "Cadastro",
    modo: "cadastro",
  });
});

router.post("/cadastro", async (req, res) => {
  const { name, email, password } = req.body;

  if (!name?.trim() || !email?.trim() || !password || password.length < 6) {
    return res.status(400).render("auth", {
      titulo: "Cadastro",
      modo: "cadastro",
      type: "error",
      message: "Informe nome, e-mail e uma senha com pelo menos 6 caracteres",
    });
  }

  try {
    await authService.register(name, email, password);

    res.status(201).render("auth", {
      titulo: "Login",
      modo: "login",
      type: "success",
      message: "Conta criada com sucesso!",
    });
  } catch (err) {
    console.error(
      "[POST /cadastro] Erro inesperado ao registrar usuário:",
      err,
    );
    const message = err.status ? err.message : "Erro interno no servidor.";
    const status = err.status || 500;

    return res.status(status).render("auth", {
      titulo: "Cadastro",
      modo: "cadastro",
      type: "error",
      message: message,
    });
  }
});

router.post("/logout", isAuthenticated, (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error("[POST /logout] Erro ao encerrar sessão:", err);
      return res.redirect("/gatos");
    }

    res.clearCookie("connect.sid");
    return res.redirect("/login");
  });
});

module.exports = router;
