import { Router } from "express";
import multer from "multer";
import{getPetTypesController,
  getPetTypeByIdController,
  createPetTypeController,
  updatePetTypeController,
  deletePetTypeController,
} from "../controllers/pet_types";
import {authMiddleware, authorize } from "../middlewares/auth_middleware";

const router = Router();
const upload = multer({ storage: multer.memoryStorage() });

router.get("/", getPetTypesController);
router.get("/:id", getPetTypeByIdController);
router.post("/", authMiddleware,  authorize('ADMIN', 'SUPERADMIN'), upload.single("media"), createPetTypeController);
router.put("/:id", authMiddleware,  authorize('ADMIN', 'SUPERADMIN'), upload.single("media"), updatePetTypeController);
router.delete("/:id", authMiddleware,  authorize('ADMIN', 'SUPERADMIN'), deletePetTypeController);

export default router;