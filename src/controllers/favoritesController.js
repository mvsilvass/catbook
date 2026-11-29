const express = require("express");
const router = express.Router();

const { isAuthenticated } = require("./../guards/authGuard");
const toCatCard = require("./../mappers/catsMapper");

const favoritesService = require("./../services/favoritesService");
const catsService = require("./../services/catsService");

router.get("/favoritos", isAuthenticated, async (req, res) => {
  const userId = req.session.userId;
  const isAdmin = req.session.isAdmin;

  try {
    const favoriteIds = await favoritesService.getUserFavoriteIds(userId);
    const data = await catsService.fetchFavoriteBreeds(favoriteIds);

    const cats = Array.isArray(data)
      ? data.map((breed, index) => ({
          ...toCatCard(breed, index),
          isFavorite: true,
        }))
      : [];

    return res.status(200).render("favorites", { cats, isAdmin });
  } catch (err) {
    console.error(
      `[GET /favoritos] Erro ao carregar favoritos do usuário ${userId}:`,
      err,
    );

    return res.status(502).render("favorites", {
      cats: [],
      isAdmin,
      errorMessage:
        "Não foi possível carregar seus favoritos no momento. Tente novamente.",
    });
  }
});

router.put("/favoritos/:id", isAuthenticated, async (req, res) => {
  const catId = req.params.id;
  const { catUrl } = req.body;
  const userId = req.session.userId;

  if (!catId) {
    return res.status(400).json({ error: "ID do gato é obrigatório." });
  }

  try {
    await favoritesService.addFavorite(userId, catId, catUrl);
    return res.status(200).json({ isFavorite: true });
  } catch (err) {
    console.error(`[PUT /favoritos/${catId}] Erro ao favoritar:`, err);
    return res.status(500).json({ error: "Erro interno ao favoritar." });
  }
});

router.delete("/favoritos/:id", isAuthenticated, async (req, res) => {
  const catId = req.params.id;
  const userId = req.session.userId;

  if (!catId) {
    return res.status(400).json({ error: "ID do gato é obrigatório." });
  }

  try {
    const removed = await favoritesService.removeFavorite(userId, catId);

    if (!removed) {
      return res.status(404).json({ error: "Favorito não encontrado." });
    }

    return res.status(204).send();
  } catch (err) {
    console.error(
      `[DELETE /favoritos/${catId}] Erro ao remover favorito:`,
      err,
    );
    return res.status(500).json({ error: "Erro interno ao remover favorito." });
  }
});

module.exports = router;
