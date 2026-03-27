import { getAllUsersController, getUserByIdController,createUserController, updateUserController, deleteUserController } from "../controllers/users";
import { Router } from "express";
import {authMiddleware, authorize } from "../middlewares/auth_middleware";
import multer from "multer";

const router = Router();

const upload = multer({ storage: multer.memoryStorage() });

router.get("/",authMiddleware, authorize('ADMIN', 'SUPERADMIN'), getAllUsersController);
router.get("/:id", authMiddleware, getUserByIdController);
router.post("/", authMiddleware, authorize('ADMIN', 'SUPERADMIN'),upload.single("media"), createUserController);
router.put("/:id", authMiddleware, authorize('ADMIN', 'SUPERADMIN'),upload.single("media"), updateUserController);
router.delete("/:id", authMiddleware, authorize('ADMIN', 'SUPERADMIN'), deleteUserController);

export default router;  