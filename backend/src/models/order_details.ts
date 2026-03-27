import { pool } from "../config/db";

/* GET ALL */
export const getAllOrderDetails = async () => {
  const result = await pool.query(
    `SELECT od.*, 
            i.name as item_name,
            p.name as pet_name
     FROM order_details od
     LEFT JOIN items i ON od.item_id = i.id
     LEFT JOIN pets p ON od.pet_id = p.id
     ORDER BY od.created_at DESC`
  );
  return result.rows;
};

/* GET BY ORDER ID */
export const getOrderDetailsByOrderId = async (order_id: string) => {
  const result = await pool.query(
    `SELECT od.*, 
            i.name as item_name, i.category_id as item_category_id,
            p.name as pet_name, p.category_id as pet_category_id
     FROM order_details od
     LEFT JOIN items i ON od.item_id = i.id
     LEFT JOIN pets p ON od.pet_id = p.id
     WHERE od.order_id = $1`,
    [order_id]
  );
  return result.rows;
};

/* CREATE */
export const createOrderDetail = async (
  order_id: string,
  price: number,
  quantity: number,
  item_id?: string | null,
  pet_id?: string | null
) => {
  const result = await pool.query(
    `INSERT INTO order_details (order_id, item_id, pet_id, price, quantity)
     VALUES ($1,$2,$3,$4,$5)
     RETURNING *`,
    [order_id, item_id || null, pet_id || null, price, quantity]
  );
  return result.rows[0];
};

/* UPDATE */
export const updateOrderDetail = async (
  order_detail_id: string,
  price: number,
  quantity: number
) => {
  const result = await pool.query(
    `UPDATE order_details
     SET price = $1,
         quantity = $2
     WHERE id = $3
     RETURNING *`,
    [price, quantity, order_detail_id]
  );
  return result.rows[0];
};

/* DELETE */
export const deleteOrderDetail = async (order_detail_id: string) => {
  const result = await pool.query(
    `DELETE FROM order_details WHERE id = $1 RETURNING *`,
    [order_detail_id]
  );
  return result.rows[0];
};
