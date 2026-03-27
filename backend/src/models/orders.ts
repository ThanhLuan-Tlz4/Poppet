import { pool } from "../config/db";

/* ============================= */
/* GET ALL ORDERS + ORDER DETAILS */
/* ============================= */
export const getAllOrders = async () => {
  // lấy tất cả orders
  const ordersRes = await pool.query(
    `SELECT o.*, u.email, u.full_name
     FROM orders o
     LEFT JOIN users u ON o.user_id = u.id
     ORDER BY o.created_at DESC`
  );
  const orders = ordersRes.rows;

  for (const order of orders) {
    const itemsRes = await pool.query(
      `
      SELECT od.*, i.name, i.price,
        (
          SELECT im.media_url
          FROM item_media im
          WHERE im.item_id = i.id
          ORDER BY im.is_main DESC
          LIMIT 1
        ) AS image
      FROM order_details od
      LEFT JOIN items i ON od.item_id = i.id
      WHERE od.order_id = $1
      `,
      [order.id]
    );
    order.items = itemsRes.rows; // gắn chi tiết
  }

  return orders;
};

/* ============================= */
/* GET ORDERS BY USER ID + DETAILS */
/* ============================= */
export const getOrdersByUserId = async (user_id: string) => {
  const ordersRes = await pool.query(
    `SELECT * FROM orders WHERE user_id = $1 ORDER BY created_at DESC`,
    [user_id]
  );
  const orders = ordersRes.rows;

  for (const order of orders) {
    const itemsRes = await pool.query(
      `
      SELECT od.*, i.name, i.price,
        (
          SELECT im.media_url
          FROM item_media im
          WHERE im.item_id = i.id
          ORDER BY im.is_main DESC
          LIMIT 1
        ) AS image
      FROM order_details od
      LEFT JOIN items i ON od.item_id = i.id
      WHERE od.order_id = $1
      `,
      [order.id]
    );
    order.items = itemsRes.rows;
  }

  return orders;
};

/* ============================= */
/* GET ORDER BY ID + DETAILS */
/* ============================= */
export const getOrderById = async (order_id: string) => {
  const orderRes = await pool.query(
    `SELECT o.*, u.email, u.full_name
     FROM orders o
     LEFT JOIN users u ON o.user_id = u.id
     WHERE o.id = $1`,
    [order_id]
  );
  const order = orderRes.rows[0];

  const itemsRes = await pool.query(
    `
    SELECT od.*, i.name, i.price,
      (
        SELECT im.media_url
        FROM item_media im
        WHERE im.item_id = i.id
        ORDER BY im.is_main DESC
        LIMIT 1
      ) AS image
    FROM order_details od
    LEFT JOIN items i ON od.item_id = i.id
    WHERE od.order_id = $1
    `,
    [order_id]
  );
  order.items = itemsRes.rows;

  return order;
};

/* ============================= */
/* CREATE ORDER */
/* ============================= */
export const createOrder = async (
  user_id: string,
  total_amount: number,
  shipping_address: string,
  phone?: string,
  status?: string
) => {
  const result = await pool.query(
    `INSERT INTO orders (user_id, total_amount, shipping_address, phone, status)
     VALUES ($1,$2,$3,$4,$5)
     RETURNING *`,
    [user_id, total_amount, shipping_address, phone || null, status || 'PENDING']
  );
  return result.rows[0];
};

/* ============================= */
/* UPDATE ORDER STATUS FAST */
/* ============================= */
export const changeOrderStatus = async (order_id: string, status: string) => {
  const result = await pool.query(
    `UPDATE orders SET status = $1 WHERE id = $2 RETURNING *`,
    [status, order_id]
  );
  return result.rows[0];
};

/* ============================= */
/* UPDATE ORDER */
/* ============================= */
export const updateOrder = async (
  order_id: string,
  total_amount: number,
  shipping_address: string,
  phone?: string,
  status?: string
) => {
  const result = await pool.query(
    `UPDATE orders
     SET total_amount = $1,
         shipping_address = $2,
         phone = $3,
         status = $4
     WHERE id = $5
     RETURNING *`,
    [total_amount, shipping_address, phone || null, status || 'PENDING', order_id]
  );
  return result.rows[0];
};

/* ============================= */
/* DELETE ORDER */
/* ============================= */
export const deleteOrder = async (order_id: string) => {
  const result = await pool.query(
    `DELETE FROM orders WHERE id = $1 RETURNING *`,
    [order_id]
  );
  return result.rows[0];
};