const isAuthenticated = (req, res, next) => {
  if (!req.session.userId) {
    return res.status(401).render("auth", {
      titulo: "Login",
      modo: "login",
      type: "error",
      message: "Você não está logado!",
    });
  }

  next();
};

const isAuthorized = (req, res, next) => {
  if (req.session.isAdmin !== true) {
    return res
      .status(403)
      .send("Acesso negado: você não tem permissão para esta ação.");
  }

  next();
};

module.exports = {
  isAuthenticated,
  isAuthorized,
};
