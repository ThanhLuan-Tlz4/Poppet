import { Request, Response } from "express";
import { createRating as createRatingModel, getRatings, getAverageRating } from "../models/rating";

export const createRating = async (req: any, res: Response) => {
  const { item_id, rating, comment } = req.body;
  const user_id = req.user.id;
  
  if (!item_id || !rating) {
    return res.status(400).json({ msg: "item_id and rating are required" });
  }
  
  if (rating < 1 || rating > 5) {
    return res.status(400).json({ msg: "rating must be between 1 and 5" });
  }
  
  try {
    const r = await createRatingModel(user_id, item_id, rating, comment);
    res.status(201).json(r);
  } catch (err) {
    console.error("controller createRating error:", err);
    res.status(500).json({ msg: "Server error" });
  }
};

export const listRatings = async (req: Request, res: Response) => {
  const { item_id } = req.query as any;
  
  if (!item_id) {
    return res.status(400).json({ msg: "item_id is required" });
  }
  
  try {
    const rows = await getRatings(item_id);
    res.json(rows);
  } catch (err) {
    console.error("controller listRatings error:", err);
    res.status(500).json({ msg: "Server error" });
  }
};

export const getItemAverageRating = async (req: Request, res: Response) => {
  const { item_id } = req.query as any;
  
  if (!item_id) {
    return res.status(400).json({ msg: "item_id is required" });
  }
  
  try {
    const result = await getAverageRating(item_id);
    res.json(result);
  } catch (err) {
    console.error("controller getItemAverageRating error:", err);
    res.status(500).json({ msg: "Server error" });
  }
};
