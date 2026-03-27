import { pool } from "../config/db";

/* GET ALL CART ITEMS */
export const getCartItems = async (cart_id: string) => {
  const result = await pool.query(
    `SELECT ci.*, 
            i.name as item_name, i.price as item_price, i.stock as item_stock,
            p.name as pet_name, p.price as pet_price, p.stock as pet_stock
     FROM cart_items ci
     LEFT JOIN items i ON ci.item_id = i.id
     LEFT JOIN pets p ON ci.pet_id = p.id
     WHERE ci.cart_id = $1
     ORDER BY ci.created_at DESC`,
    [cart_id]
  );
  return result.rows;
};

/* GET CART ITEM BY ID */
export const getCartItemById = async (cart_item_id: string) => {
  const result = await pool.query(
    `SELECT * FROM cart_items WHERE id = $1`,
    [cart_item_id]
  );
  return result.rows[0];
};

/* CREATE CART ITEM */
export const createCartItem = async (
  cart_id: string,
  quantity: number,
  item_id?: string | null,
  pet_id?: string | null
) => {
  const result = await pool.query(
    `INSERT INTO cart_items (cart_id, item_id, pet_id, quantity)
     VALUES ($1,$2,$3,$4)
     RETURNING *`,
    [cart_id, item_id || null, pet_id || null, quantity]
  );
  return result.rows[0];
};

/* UPDATE CART ITEM QUANTITY */
export const updateCartItemQuantity = async (
  cart_item_id: string,
  quantity: number
) => {
  const result = await pool.query(
    `UPDATE cart_items SET quantity = $1 WHERE id = $2 RETURNING *`,
    [quantity, cart_item_id]
  );
  return result.rows[0];
};

/* DELETE CART ITEM */
export const deleteCartItem = async (cart_item_id: string) => {
  const result = await pool.query(
    `DELETE FROM cart_items WHERE id = $1 RETURNING *`,
    [cart_item_id]
  );
  return result.rows[0];
};

/* CLEAR CART */
export const clearCart = async (cart_id: string) => {
  const result = await pool.query(
    `DELETE FROM cart_items WHERE cart_id = $1 RETURNING *`,
    [cart_id]
  );
  return result.rows;
};
