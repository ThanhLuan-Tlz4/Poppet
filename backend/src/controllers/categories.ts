import { Request, Response } from "express";
import {
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../models/categories";

export const getAllCategoriesController = async (req: Request, res: Response) => {
  try {
    const cats = await getAllCategories();
    res.status(200).json(cats);
  } catch (err) {
    console.error("controller getAllCategories error:", err);
    res.status(500).json({ msg: "Server error" });
  }
};

export const getCategoryByIdController = async (
  req: Request,
  res: Response
) => {
  const id = req.params.id as string;
  try {
    const cat = await getCategoryById(id);
    if (!cat) return res.status(404).json({ msg: "Category not found" });
    res.status(200).json(cat);
  } catch (err) {
    console.error("controller getCategoryById error:", err);
    res.status(500).json({ msg: "Server error" });
  }
};

export const createCategoryController = async (
  req: Request,
  res: Response
) => {
  const { name, description } = req.body;
  try {
    const cat = await createCategory(name, description);
    res.status(201).json(cat);
  } catch (err) {
    console.error("controller createCategory error:", err);
    res.status(500).json({ msg: "Server error" });
  }
};

export const updateCategoryController = async (
  req: Request,
  res: Response
) => {
  const id = req.params.id as string;
  const { name, description } = req.body;
  try {
    const cat = await updateCategory(id, name, description);
    if (!cat) return res.status(404).json({ msg: "Category not found" });
    res.status(200).json(cat);
  } catch (err) {
    console.error("controller updateCategory error:", err);
    res.status(500).json({ msg: "Server error" });
  }
};

export const deleteCategoryController = async (
  req: Request,
  res: Response
) => {
  const id = req.params.id as string;
  try {
    const cat = await deleteCategory(id);
    if (!cat) return res.status(404).json({ msg: "Category not found" });
    res.status(200).json({ msg: "Category deleted" });
  } catch (err) {
    console.error("controller deleteCategory error:", err);
    res.status(500).json({ msg: "Server error" });
  }
};
