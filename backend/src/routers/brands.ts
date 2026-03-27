import {
  getAllBrandsController,
  getAllBrandsWithDeletedController,
  getBrandByIdController,
  createBrandController,
  updateBrandController,
  deleteBrandController,
  restoreBrandController,
  hardDeleteBrandController,
} from "../controllers/brands";

import { Router } from "express";
import { authMiddleware, authorize } from "../middlewares/auth_middleware";
import multer from "multer";

const router = Router();

const upload = multer({ storage: multer.memoryStorage() });
/* USER */
router.get("/", getAllBrandsController);
router.get("/:id", getBrandByIdController);

/* ADMIN */
router.get(
  "/admin/all",
  authMiddleware,
  authorize("ADMIN", "SUPERADMIN"),
  getAllBrandsWithDeletedController
);

router.post(
  "/",
  authMiddleware,
  authorize("ADMIN", "SUPERADMIN"),
  upload.single("avatar_url"),
  createBrandController
);

router.put(
  "/:id",
  authMiddleware,
  authorize("ADMIN", "SUPERADMIN"),
  upload.single("avatar_url"),
  updateBrandController
);

/* SOFT DELETE */
router.delete(
  "/:id",
  authMiddleware,
  authorize("ADMIN", "SUPERADMIN"),
  deleteBrandController
);

/* RESTORE */
router.patch(
  "/:id/restore",
  authMiddleware,
  authorize("ADMIN", "SUPERADMIN"),
  restoreBrandController
);

/* HARD DELETE */
router.delete(
  "/:id/hard",
  authMiddleware,
  authorize("SUPERADMIN"),
  hardDeleteBrandController
);

export default router;