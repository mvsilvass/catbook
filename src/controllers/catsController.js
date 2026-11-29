const express = require("express");
const router = express.Router();

const { isAuthenticated } = require("./../guards/authGuard");
const toCatCard = require("./../mappers/catsMapper");

const favoritesService = require("./../services/favoritesService");
const catsService = require("./../services/catsService");

const CARDS_PER_PAGE = 15;

router.get("/gatos", isAuthenticated, async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const userId = req.session.userId;
  const isAdmin = req.session.isAdmin;

  try {
    const [data, favoriteIds] = await Promise.all([
      catsService.fetchCatBreeds(page, CARDS_PER_PAGE),
      favoritesService.getUserFavoriteIds(userId),
    ]);

    const cats = Array.isArray(data)
      ? data.map((breed, index) => ({
          ...toCatCard(breed, index),
          isFavorite: favoriteIds.includes(breed.id),
        }))
      : [];

    return res.status(200).render("cats", {
      cats,
      isAdmin,
      currentPage: page,
      hasNextPage: cats.length === CARDS_PER_PAGE,
    });
  } catch (err) {
    console.error(`[GET /gatos] Erro ao buscar raças na página ${page}:`, err);

    return res.status(502).render("cats", {
      cats: [],
      isAdmin,
      currentPage: page,
      hasNextPage: false,
      errorMessage:
        "Não foi possível carregar os gatos no momento. Tente novamente.",
    });
  }
});

module.exports = router;
