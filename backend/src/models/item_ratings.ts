import { pool } from "../config/db";

/* GET ALL */
export const getAllItemRatings = async () => {
  const result = await pool.query(
    `SELECT ir.*, u.full_name, u.avatar_url, i.name as item_name
     FROM item_ratings ir
     LEFT JOIN users u ON ir.user_id = u.id
     LEFT JOIN items i ON ir.item_id = i.id
     ORDER BY ir.created_at DESC`
  );
  return result.rows;
};

/* GET RATINGS BY ITEM */
export const getItemRatings = async (item_id: string) => {
  const result = await pool.query(
    `SELECT ir.*, u.full_name, u.avatar_url
     FROM item_ratings ir
     LEFT JOIN users u ON ir.user_id = u.id
     WHERE ir.item_id = $1
     ORDER BY ir.created_at DESC`,
    [item_id]
  );
  return result.rows;
};

/* GET AVERAGE RATING FOR ITEM */
export const getItemAverageRating = async (item_id: string) => {
  const result = await pool.query(
    `SELECT 
      COALESCE(AVG(rating), 0) as average_rating,
      COUNT(*) as rating_count
     FROM item_ratings
     WHERE item_id = $1`,
    [item_id]
  );
  return result.rows[0];
};

/* GET RATING BY USER AND ITEM */
export const getUserItemRating = async (user_id: string, item_id: string) => {
  const result = await pool.query(
    `SELECT * FROM item_ratings WHERE user_id = $1 AND item_id = $2`,
    [user_id, item_id]
  );
  return result.rows[0];
};

/* CREATE OR UPDATE */
export const createOrUpdateItemRating = async (
  user_id: string,
  item_id: string,
  rating: number,
  comment?: string
) => {
  const result = await pool.query(
    `INSERT INTO item_ratings (user_id, item_id, rating, comment)
     VALUES ($1,$2,$3,$4)
     ON CONFLICT (user_id, item_id) 
     DO UPDATE SET 
       rating = $3,
       comment = $4
     RETURNING *`,
    [user_id, item_id, rating, comment || null]
  );
  return result.rows[0];
};

/* DELETE */
export const deleteItemRating = async (id: string) => {
  const result = await pool.query(
    `DELETE FROM item_ratings WHERE id = $1 RETURNING *`,
    [id]
  );
  return result.rows[0];
};
