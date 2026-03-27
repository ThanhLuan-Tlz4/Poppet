import { Router } from "express";
import { createRating, listRatings } from "../controllers/rating";
import {authMiddleware, authorize } from "../middlewares/auth_middleware";

const router = Router();

router.get("/", authMiddleware, listRatings);
router.post("/", authMiddleware, createRating);

export default router;
