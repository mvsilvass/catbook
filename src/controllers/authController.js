const express = require("express");
const router = express.Router();

const { isAuthenticated } = require("./../guards/authGuard");
const authService = require("./../services/authService");

router.get(["/", "/login"], (req, res) => {
  if (req.session.userId) return res.redirect("/gatos");

  res.render("auth", {
    titulo: "Login",
    modo: "login",
  });
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).render("auth", {
      titulo: "Login",
      modo: "login",
      type: "erro",
      message: "Preencha e-mail e senha!",
    });
  }

  try {
    const user = await authService.authenticate(email, password);

    if (!user) {
      console.log(user);
      return res.status(400).render("auth", {
        titulo: "Login",
        modo: "login",
        type: "erro",
        message: "Email ou senha incorretos!",
      });
    }

    req.session.regenerate((err) => {
      if (err) {
        console.error(err);
        return res.status(500).send("Erro ao criar sessão.");
      }

      req.session.userId = user.id;
      req.session.userEmail = user.email;

      req.session.save((err) => {
        if (err) {
          console.error(err);
          return res.status(500).send("Erro ao salvar sessão.");
        }
        res.redirect("/gatos");
      });
    });
  } catch (err) {
    console.error(err);
    return res.status(500).render("auth", {
      titulo: "Login",
      modo: "login",
      type: "erro",
      message: "Erro interno no servidor.",
    });
  }
});

router.get("/cadastro", (req, res) => {
  res.render("auth", {
    titulo: "Cadastro",
    modo: "cadastro",
  });
});

router.post("/cadastro", async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password || password.length < 6) {
    return res.status(400).render("auth", {
      titulo: "Cadastro",
      modo: "cadastro",
      type: "erro",
      message: "Informe nome, e-mail e uma senha com pelo menos 6 caracteres",
    });
  }

  try {
    await authService.register(name, email, password);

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
      message: "Erro interno no servidor.",
    });
  }
});

router.post("/logout", isAuthenticated, (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error("Erro ao encerrar sessão:", err);
      return res.redirect("/gatos");
    }

    res.clearCookie("connect.sid");
    return res.redirect("/login");
  });
});

module.exports = router;
