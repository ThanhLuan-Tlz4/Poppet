import { pool } from "../config/db";

/* GET ALL */
export const getAllCategories = async () => {
    const result = await pool.query(
        "SELECT * FROM categories ORDER BY created_at DESC"
    );

    // console.log("getAllCategories result:", result.rows);
    return result.rows;
};

/* GET BY ID */
export const getCategoryById = async (id: string) => {
    const result = await pool.query(
        "SELECT * FROM categories WHERE id = $1",
        [id]
    );
    return result.rows[0];
};

/* CREATE */
export const createCategory = async (
    name: string,
    description: string
) => {
    const result = await pool.query(
        `INSERT INTO categories (name, description)
         VALUES ($1, $2)
         RETURNING *`,
        [name, description]
    );
    return result.rows[0];
};

/* UPDATE */
export const updateCategory = async (
    id: string,
    name: string,
    description: string
) => {
    const result = await pool.query(
        `UPDATE categories
         SET name = $1,
             description = $2
         WHERE id = $3
         RETURNING *`,
        [name, description, id]
    );
    return result.rows[0];
};

/* DELETE (Hard delete) */
export const deleteCategory = async (id: string) => {
    const result = await pool.query(
        "DELETE FROM categories WHERE id = $1 RETURNING *",
        [id]
    );
    return result.rows[0];
};