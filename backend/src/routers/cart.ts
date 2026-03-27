import express from "express";
import {
  getCartByUser,
  addToCart,
  updateCartItem,
  deleteCartItem,
  clearCart,
  checkoutCart
} from "../controllers/cart";

const router = express.Router();

router.get("/user/:userId", getCartByUser);

router.post("/", addToCart);

router.post("/checkout", checkoutCart);

router.put("/item/:id", updateCartItem);

router.delete("/item/:id", deleteCartItem);

router.delete("/user/:userId", clearCart);

export default router;