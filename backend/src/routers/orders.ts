import { Router } from "express";
import {
  getAllOrdersController,
  getOrderByIdController,
  getOrdersByUserController,
  createOrderController,
  createOrderDirect,
  updateOrderController,
  updateOrderStatusController,
  deleteOrderController,
} from "../controllers/orders";

import { authMiddleware, authorize } from "../middlewares/auth_middleware";

const router = Router();

router.get("/user/:userId", authMiddleware, getOrdersByUserController);

router.get("/", authMiddleware, authorize('ADMIN', 'SUPERADMIN'), getAllOrdersController);

router.get("/:id", authMiddleware, getOrderByIdController);

router.post("/", authMiddleware, createOrderController);

router.post("/direct",authMiddleware, createOrderDirect);

router.put("/:id", authMiddleware, authorize('ADMIN', 'SUPERADMIN'), updateOrderController);

router.put("/:id/status", authMiddleware, authorize('ADMIN', 'SUPERADMIN'), updateOrderStatusController);

router.delete("/:id", authMiddleware, authorize('ADMIN', 'SUPERADMIN'), deleteOrderController);

export default router;