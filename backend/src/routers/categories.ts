import {
  getAllCategoriesController,
  getCategoryByIdController,
  createCategoryController,
  updateCategoryController,
  deleteCategoryController,
} from "../controllers/categories";
import { Router } from "express";
import {authMiddleware, authorize } from "../middlewares/auth_middleware";

const router = Router();

router.get("/", getAllCategoriesController);
router.get("/:id", getCategoryByIdController);
router.post("/", authMiddleware,  authorize('ADMIN', 'SUPERADMIN'), createCategoryController);
router.put("/:id", authMiddleware,  authorize('ADMIN', 'SUPERADMIN'), updateCategoryController);
router.delete("/:id", authMiddleware,  authorize('ADMIN', 'SUPERADMIN'), deleteCategoryController);

export default router;
