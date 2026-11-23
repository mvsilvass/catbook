const PLACEHOLDER_URL = "https://placehold.co/400x300";
const CAT_API_BASE_URL = "https://api.thecatapi.com/v1";
const IMAGE_URL = "https://cdn2.thecatapi.com/images";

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

const getCatImage = (breed, theme) => {
  if (breed.image?.url) return breed.image.url;
  if (breed.reference_image_id)
    return `${IMAGE_URL}/${breed.reference_image_id}.jpg`;

  const bgHex = theme.inner.replace("#", "");
  const textHex = theme.text.replace("#", "");
  const breedName = breed?.name || "Gato";

  return `${PLACEHOLDER_URL}/${bgHex}/${textHex}?text=${encodeURIComponent(breedName)}`;
};

module.exports = { fetchCatBreeds, getCatImage };
