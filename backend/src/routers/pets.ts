import { Router } from "express";
import multer from "multer";
import {
  getPets,
  getPetByIdController,
  createPetController,
  updatePetController,
  deletePetController,
} from "../controllers/pets";
import {authMiddleware, authorize } from "../middlewares/auth_middleware";

const router = Router();
const upload = multer({ storage: multer.memoryStorage() });

router.get("/", getPets);
router.get("/:id", getPetByIdController);
router.post("/", authMiddleware,  authorize('ADMIN', 'SUPERADMIN'),   upload.fields([
    { name: "image_url", maxCount: 1 },
    { name: "media", maxCount: 10 },
  ]), createPetController);
router.put("/:id", authMiddleware,  authorize('ADMIN', 'SUPERADMIN'),   upload.fields([
    { name: "image_url", maxCount: 1 },
    { name: "media", maxCount: 10 },
  ]), updatePetController);
router.delete("/:id", authMiddleware,  authorize('ADMIN', 'SUPERADMIN'), deletePetController);

export default router;
