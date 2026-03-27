import { Request, Response } from "express";
import { AuthRequest } from "../middlewares/auth_middleware";
import { pool } from "../config/db";
import {
  getAllOrders,
  getOrderById,
  getOrdersByUserId,
  createOrder as createOrderModel,
  updateOrder,
  changeOrderStatus,
  deleteOrder,
} from "../models/orders";
import {
  createOrderDetail,
  deleteOrderDetail,
} from "../models/order_details";

/* ============================== */
/* GET ALL ORDERS WITH DETAILS */
/* ============================== */
export const getAllOrdersController = async (
  req: Request,
  res: Response
) => {
  try {
    const orders = await getAllOrders();
    res.json(orders);
  } catch (err) {
    console.error("controller getAllOrders error:", err);
    res.status(500).json({ msg: "Server error" });
  }
};

/* ============================== */
/* GET ORDER BY ID WITH DETAILS */
/* ============================== */
export const getOrderByIdController = async (
  req: Request,
  res: Response
) => {
  const order_id = req.params.id as string;
  try {
    const order = await getOrderById(order_id);
    if (!order) return res.status(404).json({ msg: "Order not found" });
    res.json(order); // order đã có items trong model
  } catch (err) {
    console.error("controller getOrderById error:", err);
    res.status(500).json({ msg: "Server error" });
  }
};

/* ============================== */
/* GET ORDERS BY USER ID WITH DETAILS */
/* ============================== */
export const getOrdersByUserController = async (
  req: Request,
  res: Response
) => {
  const user_id = req.params.userId as string;
  try {
    const orders = await getOrdersByUserId(user_id);
    res.json(orders); // orders đã có items trong model
  } catch (err) {
    console.error("controller getOrdersByUser error:", err);
    res.status(500).json({ msg: "Server error" });
  }
};


export const createOrderDirect = async (req: AuthRequest, res: Response) => {
  const { pet_id, shipping_address, phone } = req.body;

  if (!shipping_address || !pet_id) {
    return res.status(400).json({ message: "Thiếu thông tin bắt buộc" });
  }

  const user_id = req.user.id;

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const petRes = await client.query(
      "SELECT * FROM pets WHERE id = $1 AND is_active = true",
      [pet_id]
    );

    if (petRes.rows.length === 0) {
      throw new Error("Pet không tồn tại");
    }

    const pet = petRes.rows[0];

    if (pet.stock <= 0) {
      throw new Error("Pet đã hết hàng");
    }

    const price = Number(pet.price);
    const total_amount = price;

    const orderRes = await client.query(
      `INSERT INTO orders (user_id, total_amount, shipping_address, phone)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [user_id, total_amount, shipping_address, phone]
    );

    const order = orderRes.rows[0];

    await client.query(
      `INSERT INTO order_details (order_id, pet_id, price, quantity)
       VALUES ($1, $2, $3, $4)`,
      [order.id, pet_id, price, 1]
    );

    await client.query(
      "UPDATE pets SET stock = 0 WHERE id = $1",
      [pet_id]
    );

    await client.query("COMMIT");

    return res.status(201).json({
      message: "Đặt hàng thành công",
      order,
    });
  } catch (error: any) {
    await client.query("ROLLBACK");

    return res.status(500).json({
      message: error.message || "Lỗi server",
    });
  } finally {
    client.release();
  }
};
/* ============================== */
/* CREATE ORDER WITH ITEMS */
/* ============================== */
export const createOrderController = async (
  req: Request,
  res: Response
) => {
  const { user_id, total_amount, shipping_address, phone, items } = req.body;

  try {
    const order = await createOrderModel(user_id, total_amount, shipping_address, phone);

    if (items && Array.isArray(items)) {
      for (const item of items) {
        await createOrderDetail(
          order.id,
          item.price,
          item.quantity,
          item.item_id || null,
          item.pet_id || null
        );
      }
    }

    // 3. Get updated order with items
    const fullOrder = await getOrderById(order.id);
    res.status(201).json(fullOrder);
  } catch (err) {
    console.error("controller createOrder error:", err);
    res.status(500).json({ msg: "Server error" });
  }
};

/* ============================== */
/* UPDATE ORDER AND ITEMS */
/* ============================== */
export const updateOrderController = async (
  req: Request,
  res: Response
) => {
  const order_id = req.params.id as string;
  const { total_amount, shipping_address, phone, status, items } = req.body;

  try {
    // 1. Update order basic info
    const order = await updateOrder(order_id, total_amount, shipping_address, phone, status);
    if (!order) return res.status(404).json({ msg: "Order not found" });

    // 2. Update items if provided
    if (items && Array.isArray(items)) {
      const oldItems = order.items || [];
      for (const oldItem of oldItems) {
        await deleteOrderDetail(oldItem.id);
      }
      for (const item of items) {
        await createOrderDetail(
          order_id,
          item.price,
          item.quantity,
          item.item_id || null,
          item.pet_id || null
        );
      }
    }

    const fullOrder = await getOrderById(order_id);
    res.json(fullOrder);
  } catch (err) {
    console.error("controller updateOrder error:", err);
    res.status(500).json({ msg: "Server error" });
  }
};

/* ============================== */
/* UPDATE ORDER STATUS FAST */
/* ============================== */
export const updateOrderStatusController = async (
  req: Request,
  res: Response
) => {
  console.log("Call update status");
  const order_id = req.params.id as string;
  const { status } = req.body;

  try {
    const order = await changeOrderStatus(order_id, status);
    if (!order) return res.status(404).json({ msg: "Order not found" });
    res.json(order);
  } catch (err) {
    console.error("controller updateOrderStatus error:", err);
    res.status(500).json({ msg: "Server error" });
  }
};

/* ============================== */
/* DELETE ORDER */
/* ============================== */
export const deleteOrderController = async (
  req: Request,
  res: Response
) => {
  const order_id = req.params.id as string;
  try {
    const order = await deleteOrder(order_id);
    if (!order) return res.status(404).json({ msg: "Order not found" });
    res.json({ msg: "Order deleted" });
  } catch (err) {
    console.error("controller deleteOrder error:", err);
    res.status(500).json({ msg: "Server error" });
  }
};