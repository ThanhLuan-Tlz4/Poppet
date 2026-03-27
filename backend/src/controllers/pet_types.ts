import { Request, Response } from "express";
import {
  getAllPetTypes,
  getPetTypeById,
  getPetTypesByCategory,
  createPetType as createPetTypeModel,
  updatePetType,
  deletePetType,
} from "../models/pet_types";
import { uploadMedia } from "../utils/imageUpload";

export const getPetTypesController = async (req: Request, res: Response) => {
  try {
    const categoryId = req.query.category_id as string | undefined;

    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 5;
    const offset = (page - 1) * limit;

    let result;

    if (categoryId && categoryId !== "") {
      result = await getPetTypesByCategory(categoryId, limit, offset);
    } else {
      result = await getAllPetTypes(limit, offset);
    }

    res.status(200).json({
      data: result.data,
      pagination: {
        page,
        limit,
        total: result.total,
        totalPages: Math.ceil(result.total / limit),
      },
    });
  } catch (err) {
    console.error("controller getPetTypes error:", err);
    res.status(500).json({ msg: "Server error" });
  }
};

export const getPetTypeByIdController = async (req: Request, res: Response) => {
  const id = req.params.id as string;
  try {
    const petType = await getPetTypeById(id);
    if (!petType) return res.status(404).json({ msg: "Pet type not found" });
    res.json(petType);
  } catch (err) {
    console.error("controller getPetTypeById error:", err);
    res.status(500).json({ msg: "Server error" });
  }
};

export const createPetTypeController = async (req: Request, res: Response) => {
  const { name, category_id, description, characteristics } = req.body;
  try {
    let imageUrl: string | undefined;
    if (req.file) {
      imageUrl = await uploadMedia(
        req.file.buffer,
        req.file.originalname,
        "pet_types",
      );
    }

    const petType = await createPetTypeModel(
      name,
      category_id,
      description,
      characteristics,
      imageUrl,
    );
    res.status(201).json(petType);
  } catch (err) {
    console.error("controller createPetType error:", err);
    res.status(500).json({ msg: "Server error" });
  }
};

export const updatePetTypeController = async (req: Request, res: Response) => {
  const id = req.params.id as string;
  const { name, category_id, description, characteristics } = req.body;

  try {
    const oldData = await getPetTypeById(id);
    let imageUrl = req.file ? req.file.filename : oldData.avatar_url;
    if (req.file) {
      imageUrl = await uploadMedia(
        req.file.buffer,
        req.file.originalname,
        "pet_types",
      );
    }

    const petType = await updatePetType(
      id,
      name,
      description,
      characteristics,
      imageUrl,
      category_id,
    );
    if (!petType) return res.status(404).json({ msg: "Pet type not found" });
    res.json(petType);
  } catch (err) {
    console.error("controller updatePetType error:", err);
    res.status(500).json({ msg: "Server error" });
  }
};

export const deletePetTypeController = async (req: Request, res: Response) => {
  const id = req.params.id as string;
  try {
    const petType = await deletePetType(id);
    if (!petType) return res.status(404).json({ msg: "Pet type not found" });
    res.json({ msg: "Pet type deleted" });
  } catch (err) {
    console.error("controller deletePetType error:", err);
    res.status(500).json({ msg: "Server error" });
  }
};
