
import { Request, Response } from "express";
import {pool} from "../config/db";

export const getCartByUser = async (req: Request, res: Response) => {
  const userId = req.params.userId;

  // 🔥 chống lỗi uuid null
  if (!userId || userId === "null") {
    return res.status(400).json({ message: "Invalid userId" });
  }

  try {
    let cartResult = await pool.query(
      "SELECT * FROM carts WHERE user_id = $1",
      [userId]
    );

    if (cartResult.rows.length === 0) {
      cartResult = await pool.query(
        "INSERT INTO carts (user_id) VALUES ($1) RETURNING *",
        [userId]
      );
    }

    const cart = cartResult.rows[0];
    const items = await pool.query(
      `
      SELECT 
        ci.id,
        ci.cart_id,
        ci.item_id,
        ci.quantity,
        ci.created_at,

        i.name AS item_name,
        i.price,

        (i.price * ci.quantity) AS total_price,

        (
          SELECT im.media_url
          FROM item_media im
          WHERE im.item_id = i.id
          ORDER BY im.is_main DESC
          LIMIT 1
        ) AS item_image

      FROM cart_items ci
      LEFT JOIN items i ON ci.item_id = i.id

      WHERE ci.cart_id = $1
      ORDER BY ci.created_at DESC
      `,
      [cart.id]
    );

    // ===============================
    // CALCULATE CART TOTAL
    // ===============================
    const totalAmount = items.rows.reduce(
      (sum, item) => sum + Number(item.total_price || 0),
      0
    );

    res.json({
      cart,
      items: items.rows,
      total_amount: totalAmount,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching cart" });
  }
};
// ===============================
// ADD TO CART
// ===============================
export const addToCart = async (req: Request, res: Response) => {
  const { user_id, item_id, quantity = 1 } = req.body;

  // validate
  if (!user_id || !item_id) {
    return res
      .status(400)
      .json({ message: "user_id và item_id là bắt buộc" });
  }

  try {
    // get or create cart
    let cartResult = await pool.query(
      "SELECT * FROM carts WHERE user_id = $1",
      [user_id]
    );

    if (cartResult.rows.length === 0) {
      cartResult = await pool.query(
        "INSERT INTO carts (user_id) VALUES ($1) RETURNING *",
        [user_id]
      );
    }

    const cart = cartResult.rows[0];

    // check existing item
    const exist = await pool.query(
      `
      SELECT * FROM cart_items 
      WHERE cart_id = $1 AND item_id = $2
      `,
      [cart.id, item_id]
    );

    if (exist.rows.length > 0) {
      // update quantity
      const updated = await pool.query(
        `
        UPDATE cart_items
        SET quantity = quantity + $1
        WHERE id = $2
        RETURNING *
        `,
        [quantity, exist.rows[0].id]
      );

      return res.json(updated.rows[0]);
    }

    // insert new item
    const result = await pool.query(
      `
      INSERT INTO cart_items (cart_id, item_id, quantity)
      VALUES ($1, $2, $3)
      RETURNING *
      `,
      [cart.id, item_id, quantity]
    );

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error adding to cart" });
  }
};

// ===============================
// UPDATE QUANTITY
// ===============================
export const updateCartItem = async (req: Request, res: Response) => {
  const id = req.params.id;
  const { quantity } = req.body;

  if (!quantity || quantity <= 0) {
    return res.status(400).json({ message: "Quantity phải > 0" });
  }

  try {
    const result = await pool.query(
      `
      UPDATE cart_items
      SET quantity = $1
      WHERE id = $2
      RETURNING *
      `,
      [quantity, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Item not found" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error updating cart item" });
  }
};

// ===============================
// DELETE ITEM
// ===============================
export const deleteCartItem = async (req: Request, res: Response) => {
  const id = req.params.id;

  try {
    const result = await pool.query(
      "DELETE FROM cart_items WHERE id = $1 RETURNING *",
      [id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ message: "Item not found" });
    }

    res.json({ message: "Deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error deleting item" });
  }
};

// ===============================
// CLEAR CART
// ===============================
export const clearCart = async (req: Request, res: Response) => {
  const userId = req.params.userId;

  try {
    const cart = await pool.query(
      "SELECT id FROM carts WHERE user_id = $1",
      [userId]
    );

    if (cart.rows.length === 0) {
      return res.json({ message: "Cart empty" });
    }

    await pool.query(
      "DELETE FROM cart_items WHERE cart_id = $1",
      [cart.rows[0].id]
    );

    res.json({ message: "Cart cleared" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error clearing cart" });
  }
};


export const checkoutCart = async (req: Request, res: Response) => {
  const { user_id, shipping_address, phone } = req.body;

  if (!user_id || !shipping_address || !phone) {
    return res.status(400).json({ message: "Thiếu thông tin" });
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // 1. lấy cart
    const cartRes = await client.query(
      "SELECT id FROM carts WHERE user_id = $1",
      [user_id]
    );

    if (cartRes.rows.length === 0) {
      throw new Error("Cart không tồn tại");
    }

    const cartId = cartRes.rows[0].id;

    // 2. lấy cart items + price + stock
    const itemsRes = await client.query(
      `
      SELECT ci.*, i.price, i.stock
      FROM cart_items ci
      JOIN items i ON ci.item_id = i.id
      WHERE ci.cart_id = $1
      `,
      [cartId]
    );

    if (itemsRes.rows.length === 0) {
      throw new Error("Cart trống");
    }

    // 2b. kiểm tra stock đủ
    for (const item of itemsRes.rows) {
      if (item.quantity > item.stock) {
        throw new Error(`Sản phẩm ${item.item_id} không đủ số lượng`);
      }
    }

    // 3. tính tổng tiền
    let total = 0;
    itemsRes.rows.forEach((item: any) => {
      total += item.price * item.quantity;
    });

    // 4. tạo order
    const orderRes = await client.query(
      `
      INSERT INTO orders (user_id, total_amount, shipping_address, phone, status)
      VALUES ($1, $2, $3, $4, 'pending')
      RETURNING *
      `,
      [user_id, total, shipping_address, phone]
    );

    const order = orderRes.rows[0];

    // 5. insert order_details
    for (const item of itemsRes.rows) {
      await client.query(
        `
        INSERT INTO order_details (order_id, item_id, price, quantity)
        VALUES ($1, $2, $3, $4)
        `,
        [order.id, item.item_id, item.price, item.quantity]
      );
    }

    // 5b. cập nhật stock của sản phẩm
    for (const item of itemsRes.rows) {
      await client.query(
        `
        UPDATE items
        SET stock = stock - $1
        WHERE id = $2
        `,
        [item.quantity, item.item_id]
      );
    }

    // 6. clear cart
    await client.query(
      "DELETE FROM cart_items WHERE cart_id = $1",
      [cartId]
    );

    await client.query("COMMIT");

    res.json({
      message: "Đặt hàng thành công",
      order,
    });
  } catch (err: any) {
    await client.query("ROLLBACK");
    console.error(err);
    res.status(500).json({ message: err.message });
  } finally {
    client.release();
  }
};