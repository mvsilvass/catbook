const CAT_API_BASE_URL = "https://api.thecatapi.com/v1";

const fetchCatBreeds = async (page = 1, limit = 1) => {
  const url = `${CAT_API_BASE_URL}/breeds?limit=${limit}&page=${Math.max(0, page - 1)}`;

  const response = await fetch(url, {
    headers: {
      "x-api-key": process.env.CAT_API_KEY,
    },
  });

  if (!response.ok) {
    const error = new Error(
      `Falha na The Cat API (${response.status} ${response.statusText})`,
    );
    error.status = response.status;
    throw error;
  }

  return response.json();
};

const fetchFavoriteBreeds = async (favoriteIds) => {
  if (!Array.isArray(favoriteIds) || favoriteIds.length === 0) return [];

  const response = await fetch(`${CAT_API_BASE_URL}/breeds`, {
    headers: {
      "x-api-key": process.env.CAT_API_KEY,
    },
  });

  if (!response.ok) {
    const error = new Error(
      `Falha na The Cat API (${response.status} ${response.statusText})`,
    );
    error.status = response.status;
    throw error;
  }

  const allBreeds = await response.json();
  return allBreeds.filter((breed) => favoriteIds.includes(breed.id));
};

module.exports = { fetchCatBreeds, fetchFavoriteBreeds };
