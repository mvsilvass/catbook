const express = require("express");
const router = express.Router();

const { isAuthenticated } = require("./../guards/authGuard");
const { toCatCard } = require("./../mappers/catsMapper");
const catsService = require("./../services/catsService");

const CARDS_PER_PAGE = 15;

router.get("/gatos", isAuthenticated, async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);

  try {
    const data = await catsService.fetchCatBreeds(page, CARDS_PER_PAGE);
    const cats = Array.isArray(data) ? data.map(toCatCard) : [];

    return res.status(200).render("cats", {
      cats,
      currentPage: page,
      hasNextPage: cats.length === CARDS_PER_PAGE,
    });
  } catch (err) {
    console.error(`[GET /gatos] Erro ao buscar raças na página ${page}:`, err);

    return res.status(502).render("cats", {
      cats: [],
      currentPage: page,
      hasNextPage: false,
      errorMessage: "Não foi possível carregar os gatos no momento. Tente novamente.",
    });
  }
});

module.exports = router;
