import { Request, Response } from "express";
import { pool } from "../config/db";
import {
  getAllItems,
  getItemById,
  createItem as createItemModel,
  updateItem,
  deleteItem,
} from "../models/items";
import {
  createItemMedia,
  deleteItemMedia,
  getItemMedia,
  deleteSingleItemMedia,
} from "../models/item_media";
import { uploadMedia } from "../utils/imageUpload";


export const getItems = async (req: Request, res: Response) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 5;
    const offset = (page - 1) * limit;

    const { category_id, brands, q, sort_by, sort_order } = req.query;
    console.log(page , limit, offset)
    const values: any[] = [limit, offset];
    let whereClause = "i.is_active = TRUE";

    // Filter category
    if (category_id) {
      values.push(category_id);
      whereClause += ` AND i.category_id = $${values.length}`;
    }

    // Filter multiple brands
    if (brands) {
      const brandArray = (brands as string).split(",");
      const placeholders = brandArray.map((_, idx) => `$${values.length + idx + 1}`).join(",");
      values.push(...brandArray);
      whereClause += ` AND i.brand_id IN (${placeholders})`;
    }

    // Keyword search
    if (q) {
      values.push(`%${q}%`);
      whereClause += ` AND i.name ILIKE $${values.length}`;
    }

    // Sort mapping
    let orderBy = "i.created_at";
    if (sort_by === "price") orderBy = "final_price";
    const orderDir = sort_order === "asc" ? "ASC" : "DESC";

    // Main query
    const dataResult = await pool.query(
      `
      SELECT 
        i.*,
        (i.price * (1 - i.discount_percent / 100)) AS final_price,
        c.name AS category_name,
        b.name AS brand_name,
        ic.name AS item_category_name,
        COALESCE(
          json_agg(
            json_build_object(
              'id', im.id,
              'media_url', im.media_url,
              'is_main', im.is_main
            )
          ) FILTER (WHERE im.id IS NOT NULL),
          '[]'
        ) AS media
      FROM items i
      LEFT JOIN categories c ON i.category_id = c.id
      LEFT JOIN brands b ON i.brand_id = b.id
      LEFT JOIN item_categories ic ON i.item_categories_id = ic.id
      LEFT JOIN item_media im ON i.id = im.item_id
      WHERE ${whereClause}
      GROUP BY i.id, c.name, b.name, ic.name
      ORDER BY ${orderBy} ${orderDir}
      LIMIT $1 OFFSET $2
      `,
      values
    );

    // Total count query (bỏ limit/offset)
    const countValues: any[] = [];
    let countWhere = "i.is_active = TRUE";

    if (category_id) {
      countValues.push(category_id);
      countWhere += ` AND i.category_id = $${countValues.length}`;
    }

    if (brands) {
      const brandArray = (brands as string).split(",");
      const placeholders = brandArray.map((_, idx) => `$${countValues.length + idx + 1}`).join(",");
      countValues.push(...brandArray);
      countWhere += ` AND i.brand_id IN (${placeholders})`;
    }

    if (q) {
      countValues.push(`%${q}%`);
      countWhere += ` AND i.name ILIKE $${countValues.length}`;
    }

    const totalResult = await pool.query(
      `SELECT COUNT(*) as total FROM items i WHERE ${countWhere}`,
      countValues
    );

    const total = Number(totalResult.rows[0].total);

    res.status(200).json({
      data: dataResult.rows,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (err) {
    console.error("controller getItems error:", err);
    res.status(500).json({ msg: "Server error" });
  }
};

/* =========================
   GET ITEM BY ID
========================= */
export const getItemByIdController = async (req: Request, res: Response) => {
  const id = req.params.id as string;
  try {
    const item = await getItemById(id);

    if (!item) {
      return res.status(404).json({ msg: "Item not found" });
    }

    return res.status(200).json(item);
  } catch (err) {
    console.error("controller getItemById error:", err);
    res.status(500).json({ msg: "Server error" });
  }
};

/* =========================
   CREATE ITEM
========================= */
export const createItemController = async (req: Request, res: Response) => {
  const {
    name,
    price,
    description,
    stock,
    category_id,
    item_categories_id,
    brand_id,
    discount_percent,
  } = req.body;

  try {
    const files = req.files as { [fieldname: string]: Express.Multer.File[] };
    const mainFile = files?.["image_url"]?.[0];

    if (!mainFile) {
      return res.status(400).json({ msg: "Main image is required" });
    }

    const mainUrl = await uploadMedia(mainFile.buffer, mainFile.originalname, "items");

    const item = await createItemModel({
      name,
      price: Number(price),
      description: description || "",
      stock: Number(stock) || 0,
      category_id: category_id || null,
      item_categories_id: item_categories_id || null,
      brand_id: brand_id || null,
      image_url: mainUrl,
      discount_percent: Number(discount_percent) || 0,
    });

    const mediaFiles = files?.["media"] || [];
    for (const file of mediaFiles) {
      const url = await uploadMedia(file.buffer, file.originalname, "items");
      await createItemMedia(item.id, url);
    }

    res.status(201).json(item);
  } catch (err) {
    console.error("controller createItem error:", err);
    res.status(500).json({ msg: "Server error" });
  }
};

/* =========================
   UPDATE ITEM
========================= */
export const updateItemController = async (req: Request, res: Response) => {
  const id = req.params.id as string;
  const {
    name,
    price,
    description,
    stock,
    is_active,
    category_id,
    item_categories_id,
    brand_id,
    discount_percent,
  } = req.body;

  try {
    const files = req.files as { [fieldname: string]: Express.Multer.File[] };
    let image_url: string | undefined;

    if (files?.["image_url"]?.[0]) {
      const mainFile = files["image_url"][0];
      image_url = await uploadMedia(mainFile.buffer, mainFile.originalname, "items");
    }

    const updatedItem = await updateItem(id, {
      name,
      price: price !== undefined ? Number(price) : undefined,
      description,
      stock: stock !== undefined ? Number(stock) : undefined,
      is_active,
      category_id: category_id || null,
      item_categories_id: item_categories_id || null,
      brand_id: brand_id || null,
      discount_percent: discount_percent !== undefined ? Number(discount_percent) : undefined,
      image_url,
    });

    // ================= MEDIA =================
    const mediaFiles = files?.["media"] || [];
    if (mediaFiles.length > 0) {
      // Xóa media cũ
      const oldMedia = await getItemMedia(id);
      for (const m of oldMedia) {
        await deleteSingleItemMedia(m.id);
      }

      // Upload media mới
      for (const file of mediaFiles) {
        const url = await uploadMedia(file.buffer, file.originalname, "items");
        await createItemMedia(id, url);
      }
    }

    return res.status(200).json(updatedItem);
  } catch (err) {
    console.error("controller updateItem error:", err);
    res.status(500).json({ msg: "Server error" });
  }
};

/* =========================
   DELETE ITEM (soft delete)
========================= */
export const deleteItemController = async (req: Request, res: Response) => {
  const id = req.params.id as string;
  try {
    const item = await deleteItem(id); // soft delete
    await deleteItemMedia(id); // xóa media luôn
    if (!item) return res.status(404).json({ msg: "Item not found" });
    res.json({ msg: "Item deleted" });
  } catch (err) {
    console.error("controller deleteItem error:", err);
    res.status(500).json({ msg: "Server error" });
  }
};