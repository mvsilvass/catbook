const PLACEHOLDER_URL = "https://placehold.co/400x300";
const IMAGE_URL = "https://cdn2.thecatapi.com/images";
const cardThemes = require("../utils/cardThemes");

const DEFAULT_VALUES = {
  NAME: "Gato Misterioso",
  LIFE_SPAN: "12-15 anos",
  ORIGIN: "DESCONHECIDA",
  BREED_GROUP: "Felino",
  STORY:
    "Um companheiro curioso, fofo e pronto para explorar cada canto da casa.",
  TAGLINE: "fofo • curioso • amigo",
};

function buildPlaceholderUrl(breedName, theme) {
  const bgHex = theme.inner.replace("#", "");
  const textHex = theme.text.replace("#", "");
  const label = breedName || "Gato";

  return `${PLACEHOLDER_URL}/${bgHex}/${textHex}?text=${encodeURIComponent(label)}`;
}

const getCatImage = (breed, theme) => {
  if (breed.image?.url) return breed.image.url;

  if (breed.reference_image_id)
    return `${IMAGE_URL}/${breed.reference_image_id}.jpg`;

  return buildPlaceholderUrl(breed?.name, theme);
};

function formatOrigin(origin, countryCode) {
  if (!origin) return DEFAULT_VALUES.ORIGIN;
  const code = countryCode ? ` (${countryCode.toUpperCase()})` : "";
  return `${origin.toUpperCase()}${code}`;
}

function formatTagline(temperament) {
  if (!temperament) return DEFAULT_VALUES.TAGLINE;
  return temperament.split(", ").slice(0, 3).join(" • ");
}

function formatLifeSpan(lifeSpan) {
  if (!lifeSpan) return DEFAULT_VALUES.LIFE_SPAN;
  return `${lifeSpan} anos`;
}

function toCatCard(breed, index) {
  const theme = cardThemes[index % cardThemes.length];
  const name = (breed.name || DEFAULT_VALUES.NAME).toUpperCase();
  const breedGroup = breed.breed_group || DEFAULT_VALUES.BREED_GROUP;
  const story = breed.history || breed.description || DEFAULT_VALUES.STORY;

  return {
    id: breed.id,
    theme: theme,
    name: name,
    story: story,
    breedGroup: breedGroup,
    image: getCatImage(breed, theme),
    tagline: formatTagline(breed.temperament),
    lifeSpan: formatLifeSpan(breed.life_span),
    origin: formatOrigin(breed.origin, breed.country_code),
  };
}

module.exports = toCatCard;
