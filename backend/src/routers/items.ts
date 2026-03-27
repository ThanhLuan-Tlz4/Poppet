import { Router } from "express";
import multer from "multer";
import {
  getItems,
  getItemByIdController,
  createItemController,
  updateItemController,
  deleteItemController,
} from "../controllers/item";

import { authMiddleware, authorize } from "../middlewares/auth_middleware";

const router = Router();
const upload = multer({ storage: multer.memoryStorage() });

router.get("/", getItems);
router.get("/:id", getItemByIdController);
router.post(
  "/",
  authMiddleware,
  authorize("ADMIN", "SUPERADMIN"),
  upload.fields([
    { name: "image_url", maxCount: 1 },
    { name: "media", maxCount: 10 },
  ]),
  createItemController,
);
router.put(
  "/:id",
  authMiddleware,
  authorize("ADMIN", "SUPERADMIN"),
  upload.fields([
    { name: "image_url", maxCount: 1 },
    { name: "media", maxCount: 10 },
  ]),
  updateItemController,
);
router.delete(
  "/:id",
  authMiddleware,
  authorize("ADMIN", "SUPERADMIN"),
  deleteItemController,
);

export default router;
