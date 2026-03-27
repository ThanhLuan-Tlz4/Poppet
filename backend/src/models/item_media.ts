import { pool } from "../config/db";

/* GET ALL MEDIA FOR ITEM */
export const getItemMedia = async (item_id: string) => {
  const result = await pool.query(
    `SELECT * FROM item_media WHERE item_id = $1 ORDER BY created_at DESC`,
    [item_id]
  );
  return result.rows;
};

/* CREATE */
export const createItemMedia = async (
  item_id: string,
  media_url: string
) => {
  const result = await pool.query(
    `INSERT INTO item_media (item_id, media_url)
     VALUES ($1,$2)
     RETURNING *`,
    [item_id, media_url]
  );
  return result.rows[0];
};

/* DELETE */
export const deleteItemMedia = async (id: string) => {
  const result = await pool.query(
    `DELETE FROM item_media WHERE item_id = $1 RETURNING *`,
    [id]
  );
  return result.rows[0];
};

export const deleteSingleItemMedia = async (id: string) => {
  const result = await pool.query(
    `DELETE FROM item_media WHERE id = $1 RETURNING *`,
    [id]
  );
  return result.rows[0];
};