const express = require("express");
const router = express.Router();

const { isAuthenticated, isAuthorized } = require("./../guards/authGuard");
const adminService = require("./../services/adminService");

router.get("/admin", isAuthenticated, isAuthorized, async (req, res) => {
  try {
    const users = await adminService.getAllUsers(req.session.userId);

    return res.status(200).render("admin", {
      users,
      isAdmin: req.session.isAdmin,
    });
  } catch (err) {
    if (err.status === 403) {
      return res.status(403).send(err.message);
    }

    console.error("[GET /admin] Erro ao buscar usuários:", err);

    return res.status(500).render("admin", {
      users: [],
      isAdmin: req.session.isAdmin,
      errorMessage: "Não foi possível carregar os usuários.",
    });
  }
});

module.exports = router;
