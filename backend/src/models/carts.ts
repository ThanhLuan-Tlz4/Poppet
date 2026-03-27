import { pool } from "../config/db";

/* GET CART BY USER ID */
export const getCartByUserId = async (user_id: string) => {
  const result = await pool.query(
    `SELECT * FROM carts WHERE user_id = $1`,
    [user_id]
  );
  return result.rows[0];
};

/* GET CART BY ID */
export const getCartById = async (cart_id: string) => {
  const result = await pool.query(
    `SELECT * FROM carts WHERE id = $1`,
    [cart_id]
  );
  return result.rows[0];
};

/* CREATE OR GET CART */
export const getOrCreateCart = async (user_id: string) => {
  // Try to get existing cart
  let result = await pool.query(
    `SELECT * FROM carts WHERE user_id = $1`,
    [user_id]
  );
  
  if (result.rows.length > 0) {
    return result.rows[0];
  }
  
  // Create new cart if doesn't exist
  result = await pool.query(
    `INSERT INTO carts (user_id) VALUES ($1) RETURNING *`,
    [user_id]
  );
  return result.rows[0];
};

/* DELETE CART */
export const deleteCart = async (cart_id: string) => {
  const result = await pool.query(
    `DELETE FROM carts WHERE id = $1 RETURNING *`,
    [cart_id]
  );
  return result.rows[0];
};
