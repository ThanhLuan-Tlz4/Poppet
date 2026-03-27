import {
  getAllItemCategoriesController,
  getAllItemCategoriesWithDeletedController,
  getItemCategoryByIdController,
  createItemCategoryController,
  updateItemCategoryController,
  deleteItemCategoryController,
  restoreItemCategoryController,
  hardDeleteItemCategoryController,
} from "../controllers/item_categories";

import { Router } from "express";
import { authMiddleware, authorize } from "../middlewares/auth_middleware";
import multer from "multer";

const router = Router();

const upload = multer({ storage: multer.memoryStorage() });

/* USER / COMMON */
router.get("/", getAllItemCategoriesController);
router.get("/:id", getItemCategoryByIdController);

/* ADMIN */
router.get(
  "/admin/all",
  authMiddleware,
  authorize("ADMIN", "SUPERADMIN"),
  getAllItemCategoriesWithDeletedController
);

router.post(
  "/",
  authMiddleware,
  authorize("ADMIN", "SUPERADMIN"),
  upload.single("media"),
  createItemCategoryController
);

router.put(
  "/:id",
  authMiddleware,
  authorize("ADMIN", "SUPERADMIN"),
  upload.single("media"),
  updateItemCategoryController
);

/* SOFT DELETE */
router.delete(
  "/:id",
  authMiddleware,
  authorize("ADMIN", "SUPERADMIN"),
  deleteItemCategoryController
);

/* RESTORE */
router.patch(
  "/:id/restore",
  authMiddleware,
  authorize("ADMIN", "SUPERADMIN"),
  restoreItemCategoryController
);

/* HARD DELETE */
router.delete(
  "/:id/hard",
  authMiddleware,
  authorize("SUPERADMIN"),
  hardDeleteItemCategoryController
);

export default router;