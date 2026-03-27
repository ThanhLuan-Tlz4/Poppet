import { Request, Response } from "express";
import { uploadMedia } from "../utils/imageUpload";

import {
  getAllBrands,
  getAllBrandsWithDeleted,
  getBrandById,
  createBrand,
  updateBrand,
  deleteBrand,
  restoreBrand,
  hardDeleteBrand,
} from "../models/brands";

/* GET ALL */
export const getAllBrandsController = async (req: Request, res: Response) => {
  try {
    const data = await getAllBrands();
    res.status(200).json(data);
  } catch (err) {
    console.error("getAllBrands error:", err);
    res.status(500).json({ msg: "Server error" });
  }
};

/* GET ALL (ADMIN) */
export const getAllBrandsWithDeletedController = async (
  req: Request,
  res: Response
) => {
  try {
    const data = await getAllBrandsWithDeleted();
    res.status(200).json(data);
  } catch (err) {
    console.error("getAllBrandsWithDeleted error:", err);
    res.status(500).json({ msg: "Server error" });
  }
};

/* GET BY ID */
export const getBrandByIdController = async (req: Request, res: Response) => {
  const id = req.params.id as string;

  try {
    const data = await getBrandById(id);
    if (!data) return res.status(404).json({ msg: "Brand not found" });

    res.status(200).json(data);
  } catch (err) {
    console.error("getBrandById error:", err);
    res.status(500).json({ msg: "Server error" });
  }
};

/* CREATE */
export const createBrandController = async (req: Request, res: Response) => {
  const { name, description } = req.body;

  try {
    let avatar_url: string | null = null;

    if (req.file) {
      avatar_url = await uploadMedia(
        req.file.buffer,
        req.file.originalname,
        "brands"
      );
    }

    const data = await createBrand(name, description, avatar_url);

    res.status(201).json(data);
  } catch (err: any) {
    console.error("createBrand error:", err);

    if (err.code === "23505") {
      return res.status(400).json({ msg: "Brand name already exists" });
    }

    res.status(500).json({ msg: "Server error" });
  }
};

/* UPDATE */
export const updateBrandController = async (req: Request, res: Response) => {
  const id = req.params.id as string;
  const { name, description } = req.body;

  try {
    const oldData = await getBrandById(id);
    if (!oldData) return res.status(404).json({ msg: "Brand not found" });
    let avatar_url = oldData.avatar_url; 

    if (req.file) {
      avatar_url = await uploadMedia(
        req.file.buffer,
        req.file.originalname,
        "brands"
      );
    }

    const data = await updateBrand(id, name, description, avatar_url);

    res.status(200).json(data);
  } catch (err: any) {
    console.error("updateBrand error:", err);

    if (err.code === "23505") {
      return res.status(400).json({ msg: "Brand name already exists" });
    }

    res.status(500).json({ msg: "Server error" });
  }
};

/* SOFT DELETE */
export const deleteBrandController = async (req: Request, res: Response) => {
  const id = req.params.id as string;

  try {
    const data = await deleteBrand(id);
    if (!data) return res.status(404).json({ msg: "Brand not found" });

    res.status(200).json({ msg: "Brand deleted (soft)" });
  } catch (err) {
    console.error("deleteBrand error:", err);
    res.status(500).json({ msg: "Server error" });
  }
};

/* RESTORE */
export const restoreBrandController = async (req: Request, res: Response) => {
  const id = req.params.id as string;

  try {
    const data = await restoreBrand(id);
    if (!data) return res.status(404).json({ msg: "Brand not found" });

    res.status(200).json({ msg: "Brand restored" });
  } catch (err) {
    console.error("restoreBrand error:", err);
    res.status(500).json({ msg: "Server error" });
  }
};

/* HARD DELETE */
export const hardDeleteBrandController = async (req: Request, res: Response) => {
  const id = req.params.id as string;

  try {
    const data = await hardDeleteBrand(id);
    if (!data) return res.status(404).json({ msg: "Brand not found" });

    res.status(200).json({ msg: "Brand permanently deleted" });
  } catch (err) {
    console.error("hardDeleteBrand error:", err);
    res.status(500).json({ msg: "Server error" });
  }
};