const catsService = require("../services/catsService");
const cardThemes = require("../utils/cardThemes");

const DEFAULT_VALUES = {
  NAME: "Gato Misterioso",
  LIFE_SPAN: "12-15 anos",
  ORIGIN: "DESCONHECIDA",
  BREED_GROUP: "Felino",
  STORY: "Um companheiro curioso, fofo e pronto para explorar cada canto da casa.",
  TAGLINE: "fofo • curioso • amigo",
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

function toCatCard(breed, index) {
  const theme = cardThemes[index % cardThemes.length];

  return {
    id: breed.id,
    image: catsService.getCatImage(breed, theme),
    name: (breed.name || DEFAULT_VALUES.NAME).toUpperCase(),
    lifeSpan: breed.life_span ? `${breed.life_span} anos` : DEFAULT_VALUES.LIFE_SPAN,
    origin: formatOrigin(breed.origin, breed.country_code),
    breedGroup: breed.breed_group || DEFAULT_VALUES.BREED_GROUP,
    story: breed.history || breed.description || DEFAULT_VALUES.STORY,
    tagline: formatTagline(breed.temperament),
    theme,
  };
}

module.exports = { toCatCard };