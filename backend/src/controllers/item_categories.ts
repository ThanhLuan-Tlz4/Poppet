import { Request, Response } from "express";
import { uploadMedia } from "../utils/imageUpload";
import {
  getAllItemCategories,
  getAllItemCategoriesWithDeleted,
  getItemCategoryById,
  createItemCategory,
  updateItemCategory,
  deleteItemCategory,
  restoreItemCategory,
  hardDeleteItemCategory,
} from "../models/item_categories";

/* GET ALL */
export const getAllItemCategoriesController = async (req: Request, res: Response) => {
  try {
    const data = await getAllItemCategories();
    res.status(200).json(data);
  } catch (err) {
    console.error("getAllItemCategories error:", err);
    res.status(500).json({ msg: "Server error" });
  }
};

/* GET ALL (ADMIN - include deleted) */
export const getAllItemCategoriesWithDeletedController = async (
  req: Request,
  res: Response
) => {
  try {
    const data = await getAllItemCategoriesWithDeleted();
    res.status(200).json(data);
  } catch (err) {
    console.error("getAllItemCategoriesWithDeleted error:", err);
    res.status(500).json({ msg: "Server error" });
  }
};

/* GET BY ID */
export const getItemCategoryByIdController = async (req: Request, res: Response) => {
  const id = req.params.id as string;

  try {
    const data = await getItemCategoryById(id);
    if (!data) return res.status(404).json({ msg: "Category not found" });

    res.status(200).json(data);
  } catch (err) {
    console.error("getItemCategoryById error:", err);
    res.status(500).json({ msg: "Server error" });
  }
};

/* CREATE */
export const createItemCategoryController = async (req: Request, res: Response) => {
  const { name, description } = req.body;

  try {
    let avatar_url: string | null = null;

    // validate file
    if (req.file) {
      if (!req.file.mimetype.startsWith("image/")) {
        return res.status(400).json({ msg: "File phải là ảnh" });
      }

      if (req.file.size > 2 * 1024 * 1024) {
        return res.status(400).json({ msg: "Ảnh quá lớn (max 2MB)" });
      }

      avatar_url = await uploadMedia(
        req.file.buffer,
        req.file.originalname,
        "avatars"
      );
    }

    const data = await createItemCategory(name, avatar_url, description);
    res.status(201).json(data);
  } catch (err: any) {
    console.error("createItemCategory error:", err);

    if (err.code === "23505") {
      return res.status(400).json({ msg: "Category name already exists" });
    }

    res.status(500).json({ msg: "Server error" });
  }
};

/* UPDATE */
export const updateItemCategoryController = async (req: Request, res: Response) => {
  const id = req.params.id as string;
  const { name, description } = req.body;

  try {
    const oldData = await getItemCategoryById(id);
    if (!oldData) return res.status(404).json({ msg: "Category not found" });

    let avatar_url = oldData.avatar_url;

    if (req.file) {
      // validate file
      if (!req.file.mimetype.startsWith("image/")) {
        return res.status(400).json({ msg: "File phải là ảnh" });
      }

      if (req.file.size > 2 * 1024 * 1024) {
        return res.status(400).json({ msg: "Ảnh quá lớn (max 2MB)" });
      }

      avatar_url = await uploadMedia(
        req.file.buffer,
        req.file.originalname,
        "avatars"
      );

      // 👉 nếu muốn xoá ảnh cũ thì mở dòng này
      // if (oldData.avatar_url) await deleteMedia(oldData.avatar_url);
    }

    const data = await updateItemCategory(id, name, avatar_url, description);

    res.status(200).json(data);
  } catch (err: any) {
    console.error("updateItemCategory error:", err);

    if (err.code === "23505") {
      return res.status(400).json({ msg: "Category name already exists" });
    }

    res.status(500).json({ msg: "Server error" });
  }
};

/* SOFT DELETE */
export const deleteItemCategoryController = async (req: Request, res: Response) => {
  const id = req.params.id as string;

  try {
    const data = await deleteItemCategory(id);
    if (!data) return res.status(404).json({ msg: "Category not found" });

    res.status(200).json({ msg: "Category deleted (soft)" });
  } catch (err) {
    console.error("deleteItemCategory error:", err);
    res.status(500).json({ msg: "Server error" });
  }
};

/* RESTORE */
export const restoreItemCategoryController = async (req: Request, res: Response) => {
  const id = req.params.id as string;

  try {
    const data = await restoreItemCategory(id);
    if (!data) return res.status(404).json({ msg: "Category not found" });

    res.status(200).json({ msg: "Category restored" });
  } catch (err) {
    console.error("restoreItemCategory error:", err);
    res.status(500).json({ msg: "Server error" });
  }
};

/* HARD DELETE */
export const hardDeleteItemCategoryController = async (req: Request, res: Response) => {
  const id = req.params.id as string;

  try {
    const data = await hardDeleteItemCategory(id);
    if (!data) return res.status(404).json({ msg: "Category not found" });

    res.status(200).json({ msg: "Category permanently deleted" });
  } catch (err) {
    console.error("hardDeleteItemCategory error:", err);
    res.status(500).json({ msg: "Server error" });
  }
};