import { pool } from "../config/db";

/* GET ALL */
export const getAllBrands = async () => {
  const result = await pool.query(
    `SELECT * 
     FROM brands 
     WHERE is_deleted = FALSE
     ORDER BY created_at DESC`
  );
  return result.rows;
};

/* GET ALL (kể cả đã xoá) */
export const getAllBrandsWithDeleted = async () => {
  const result = await pool.query(
    `SELECT * 
     FROM brands 
     ORDER BY created_at DESC`
  );
  return result.rows;
};

/* GET BY ID */
export const getBrandById = async (id: string) => {
  const result = await pool.query(
    `SELECT * 
     FROM brands 
     WHERE id = $1 AND is_deleted = FALSE`,
    [id]
  );
  return result.rows[0];
};

/* CREATE */
export const createBrand = async (
  name: string,
  description: string,
  avatar_url: string | null   // 👈 sửa type
) => {
  const result = await pool.query(
    `INSERT INTO brands (name, description, avatar_url)
     VALUES ($1, $2, $3)
     RETURNING *`,
    [name, description, avatar_url]
  );
  return result.rows[0];
};

/* UPDATE */
export const updateBrand = async (
  id: string,
  name: string,
  description: string,
  avatar_url: string | null   // 👈 sửa type
) => {
  const result = await pool.query(
    `UPDATE brands
     SET name = $1,
         description = $2,
         avatar_url = $3
     WHERE id = $4 AND is_deleted = FALSE
     RETURNING *`,
    [name, description, avatar_url, id]
  );
  return result.rows[0];
};

/* SOFT DELETE */
export const deleteBrand = async (id: string) => {
  const result = await pool.query(
    `UPDATE brands
     SET is_deleted = TRUE
     WHERE id = $1
     RETURNING *`,
    [id]
  );
  return result.rows[0];
};

/* RESTORE */
export const restoreBrand = async (id: string) => {
  const result = await pool.query(
    `UPDATE brands
     SET is_deleted = FALSE
     WHERE id = $1
     RETURNING *`,
    [id]
  );
  return result.rows[0];
};

/* HARD DELETE */
export const hardDeleteBrand = async (id: string) => {
  const result = await pool.query(
    `DELETE FROM brands WHERE id = $1 RETURNING *`,
    [id]
  );
  return result.rows[0];
};