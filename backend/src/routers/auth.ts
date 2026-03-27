import { Router } from "express";
import { authMiddleware } from "../middlewares/auth_middleware";
import multer from "multer";
import {
  register,
  login,
  refreshToken,
  editProfile,
  changePassword,
  getMe,
  logout,
} from "../controllers/auth";


const upload = multer({ storage: multer.memoryStorage() });

const router = Router();
router.get("/me", authMiddleware, getMe);
router.post("/change_password", authMiddleware, changePassword);
router.put("/edit_profile", authMiddleware,upload.single("avatar"), editProfile);
router.post("/register", register);
router.post("/login", login);
router.post("/refresh_token", refreshToken);
router.post("/logout", logout);

export default router;