const pool = require("./../data/database");

const getUserFavoriteIds = async (userId) => {
  const { rows } = await pool.query(
    "SELECT cat_id FROM favorites WHERE user_id = $1",
    [userId],
  );
  return rows.map((row) => row.cat_id);
};

const addFavorite = async (userId, catId, catUrl = "") => {
  await pool.query(
    `INSERT INTO favorites (user_id, cat_id, cat_url) 
        VALUES ($1, $2, $3) ON CONFLICT (user_id, cat_id) DO NOTHING`,
    [userId, catId, catUrl],
  );
};

const removeFavorite = async (userId, catId) => {
  const result = await pool.query(
    "DELETE FROM favorites WHERE user_id = $1 AND cat_id = $2",
    [userId, catId],
  );
  return result.rowCount > 0;
};

module.exports = {
  getUserFavoriteIds,
  removeFavorite,
  addFavorite,
};
