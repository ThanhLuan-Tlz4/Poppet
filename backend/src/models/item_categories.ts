import { pool } from "../config/db";

/* GET ALL (không lấy đã xoá) */
export const getAllItemCategories = async () => {
  const result = await pool.query(
    `SELECT * 
     FROM item_categories 
     WHERE is_deleted = FALSE
     ORDER BY created_at DESC`
  );
  return result.rows;
};

/* GET ALL (kể cả đã xoá - dùng cho admin) */
export const getAllItemCategoriesWithDeleted = async () => {
  const result = await pool.query(
    `SELECT * 
     FROM item_categories 
     ORDER BY created_at DESC`
  );
  return result.rows;
};

/* GET BY ID */
export const getItemCategoryById = async (id: string) => {
  const result = await pool.query(
    `SELECT * 
     FROM item_categories 
     WHERE id = $1 AND is_deleted = FALSE`,
    [id]
  );
  return result.rows[0];
};

/* CREATE */
export const createItemCategory = async (
  name: string,
  avatar_url: string | null,
  description: string
) => {
  const result = await pool.query(
    `INSERT INTO item_categories (name, avatar_url, description)
     VALUES ($1, $2, $3)
     RETURNING *`,
    [name, avatar_url, description]
  );
  return result.rows[0];
};

/* UPDATE */
export const updateItemCategory = async (
  id: string,
  name: string,
  avatar_url: string | null,
  description: string
) => {
  const result = await pool.query(
    `UPDATE item_categories
     SET name = $1,
         avatar_url = $2,
         description = $3
     WHERE id = $4 AND is_deleted = FALSE
     RETURNING *`,
    [name, avatar_url, description, id]
  );
  return result.rows[0];
};

/* SOFT DELETE */
export const deleteItemCategory = async (id: string) => {
  const result = await pool.query(
    `UPDATE item_categories
     SET is_deleted = TRUE
     WHERE id = $1
     RETURNING *`,
    [id]
  );
  return result.rows[0];
};

/* RESTORE */
export const restoreItemCategory = async (id: string) => {
  const result = await pool.query(
    `UPDATE item_categories
     SET is_deleted = FALSE
     WHERE id = $1
     RETURNING *`,
    [id]
  );
  return result.rows[0];
};

/* HARD DELETE (optional) */
export const hardDeleteItemCategory = async (id: string) => {
  const result = await pool.query(
    `DELETE FROM item_categories WHERE id = $1 RETURNING *`,
    [id]
  );
  return result.rows[0];
};