import { Request, Response } from "express";
import {pool} from "../config/db";

export const searchAll = async (req: Request, res: Response) => {
  const {
    keyword = "",
    type = "all",
    page = "1",
    limit = "10",
    sort = "",
  } = req.query;

  const pageNumber = parseInt(page as string);
  const limitNumber = parseInt(limit as string);
  const offset = (pageNumber - 1) * limitNumber;

  if (!keyword) {
    return res.status(400).json({ message: "Thiếu keyword" });
  }

  try {
    const searchValue = `%${keyword}%`;

    // 🔥 SORT
    let orderBy = "";
    if (sort === "price_asc") orderBy = "ORDER BY price ASC";
    if (sort === "price_desc") orderBy = "ORDER BY price DESC";

    let pets: any[] = [];
    let items: any[] = [];

    // 🐶 PET
    if (type === "all" || type === "pet") {
      const petQuery = `
        SELECT p.*, pt.name as pet_type_name,
          (
            SELECT pm.media_url
            FROM pet_media pm
            WHERE pm.pet_id = p.id
            LIMIT 1
          ) as image_url
        FROM pets p
        LEFT JOIN pet_types pt ON pt.id = p.pet_type_id
        WHERE p.name ILIKE $1 AND p.is_active = true
        ${orderBy}
        LIMIT $2 OFFSET $3
      `;

      const petRes = await pool.query(petQuery, [
        searchValue,
        limitNumber,
        offset,
      ]);

      pets = petRes.rows;
    }

    // 🛒 ITEM
    if (type === "all" || type === "item") {
      const itemQuery = `
        SELECT i.*,
          (
            SELECT im.media_url
            FROM item_media im
            WHERE im.item_id = i.id
            LIMIT 1
          ) as image_url
        FROM items i
        WHERE i.name ILIKE $1 AND i.is_active = true
        ${orderBy}
        LIMIT $2 OFFSET $3
      `;

      const itemRes = await pool.query(itemQuery, [
        searchValue,
        limitNumber,
        offset,
      ]);

      items = itemRes.rows;
    }

    return res.json({
      keyword,
      page: pageNumber,
      limit: limitNumber,
      pets,
      items,
    });

  } catch (err) {
    console.error("Search error:", err);
    return res.status(500).json({ message: "Server error" });
  }
};