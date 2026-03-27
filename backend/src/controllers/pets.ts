import { Request, Response } from "express";
import {
  getPetById,
  createPet as createPetModel,
  updatePet,
  deletePet,
} from "../models/pets";
import { createPetMedia, deletePetMedia, getPetMedia, deleteSinglePetMedia } from "../models/pet_media";
import { uploadMedia } from "../utils/imageUpload";
import { pool } from "../config/db";

export const getPets = async (req: Request, res: Response) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 16; // mặc định 16 pets/page
    const offset = (page - 1) * limit;

    const { pet_type_id, q, sort_by, sort_order } = req.query;

    const values: any[] = [limit, offset];
    let whereClause = "is_active = TRUE";

    // Filter pet type
    if (pet_type_id) {
      values.push(pet_type_id);
      whereClause += ` AND pet_type_id = $${values.length}`;
    }

    // Keyword search
    if (q) {
      values.push(`%${q}%`);
      whereClause += ` AND name ILIKE $${values.length}`;
    }

    // Sort mapping
    let orderBy = "created_at";
    if (sort_by === "price") orderBy = "price";
    const orderDir = sort_order === "asc" ? "ASC" : "DESC";

    // Main query
    const dataResult = await pool.query(
      `
      SELECT
        p.*,
        pt.name AS pet_type_name
      FROM pets p
      LEFT JOIN pet_types pt ON p.pet_type_id = pt.id
      WHERE ${whereClause}
      ORDER BY ${orderBy} ${orderDir}
      LIMIT $1 OFFSET $2
      `,
      values
    );

    // Total count
    const countValues: any[] = [];
    let countWhere = "is_active = TRUE";

    if (pet_type_id) {
      countValues.push(pet_type_id);
      countWhere += ` AND pet_type_id = $${countValues.length}`;
    }

    if (q) {
      countValues.push(`%${q}%`);
      countWhere += ` AND name ILIKE $${countValues.length}`;
    }

    const totalResult = await pool.query(
      `SELECT COUNT(*) as total FROM pets WHERE ${countWhere}`,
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
    console.error("controller getPets error:", err);
    res.status(500).json({ msg: "Server error" });
  }
};

// ================= GET BY ID =================
export const getPetByIdController = async (req: Request, res: Response) => {
  const id = req.params.id as string;

  try {
    const pet = await getPetById(id);

    if (!pet) return res.status(404).json({ msg: "Pet not found" });

    return res.status(200).json(pet);
  } catch (err) {
    console.error("controller getPetById error:", err);
    res.status(500).json({ msg: "Server error" });
  }
};

// ================= CREATE =================
export const createPetController = async (req: Request, res: Response) => {
  try {
    const data = req.body;

    const files = req.files as { [fieldname: string]: Express.Multer.File[] } | undefined;

    // ===== MAIN IMAGE =====
    const mainFile = files?.["image_url"]?.[0];
    let mainUrl: string | null = null;

    if (mainFile) {
      mainUrl = await uploadMedia(mainFile.buffer, mainFile.originalname, "pets");
    }

    if (!mainUrl) return res.status(400).json({ msg: "Main image is required" });

    // ===== CREATE PET =====
    const pet = await createPetModel({
      name: data.name,
      price: Number(data.price),
      description: data.description,
      stock: Number(data.stock || 0),
      pet_type_id: data.pet_type_id || null,
      category_id: data.category_id || null,
      image_url: mainUrl,
      is_active: data.is_active ?? true,
      weight: data.weight ? Number(data.weight) : undefined,
      age: data.age ? Number(data.age) : undefined,
      gender: data.gender || null,
      vaccinated: data.vaccinated ?? false,
    });

    // ===== MEDIA =====
    const mediaFiles = files?.["media"] || [];
    for (const file of mediaFiles) {
      const url = await uploadMedia(file.buffer, file.originalname, "pets");
      await createPetMedia(pet.id, url);
    }

    res.status(201).json(pet);
  } catch (err) {
    console.error("controller createPet error:", err);
    res.status(500).json({ msg: "Server error" });
  }
};

// ================= UPDATE =================
export const updatePetController = async (req: Request, res: Response) => {
  const id = req.params.id as string;

  const {
    name,
    price,
    description,
    stock,
    pet_type_id,
    category_id,
    is_active,
    weight,
    age,
    gender,
    vaccinated,
  } = req.body;

  console.log("===== UPDATE PET START =====");
  console.log("ID:", id);
  console.log("BODY:", req.body);

  try {
    // ================= VALIDATE =================
    const priceNum = price !== undefined ? Number(price) : undefined;
    const stockNum = stock !== undefined ? Number(stock) : undefined;
    const weightNum = weight !== undefined ? Number(weight) : undefined;
    const ageNum = age !== undefined ? Number(age) : undefined;

    console.log("Parsed numbers:", { priceNum, stockNum, weightNum, ageNum });

    const files = req.files as { [fieldname: string]: Express.Multer.File[] };

    console.log("FILES:", Object.keys(files || {}));

    // ================= MAIN IMAGE =================
    const mainFile = files?.["image_url"]?.[0];
    let image_url: string | undefined = undefined;

    if (mainFile) {
      console.log("📸 Uploading main image:", mainFile.originalname);
      image_url = await uploadMedia(mainFile.buffer, mainFile.originalname, "pets");
      console.log("✅ Uploaded main image:", image_url);
    }

    // ================= UPDATE PET =================
    console.log("📝 Updating pet...");
    const updatedPet = await updatePet(id, {
      name,
      price: priceNum,
      description,
      stock: stockNum,
      pet_type_id: pet_type_id || undefined,
      category_id: category_id || undefined,
      is_active: is_active !== undefined ? Boolean(is_active) : undefined,
      weight: weightNum,
      age: ageNum,
      gender: gender || undefined,
      vaccinated: vaccinated !== undefined ? Boolean(vaccinated) : undefined,
      image_url,
    });

    // ================= MEDIA =================
    const mediaFiles = files?.["media"] || [];
    if (mediaFiles.length) {
      const oldMedia = await getPetMedia(id);
      for (const file of mediaFiles) {
        console.log("📸 Uploading new media:", file.originalname);
        const url = await uploadMedia(file.buffer, file.originalname, "pets");
        await createPetMedia(id, url);
      }
      for(const i of oldMedia) {
        await deleteSinglePetMedia(i.id);
      }
    }

    return res.status(200).json(updatedPet);
  } catch (err) {
    console.error("controller updatePet error:", err);
    res.status(500).json({ msg: "Server error" });
  }
};
// ================= DELETE =================
export const deletePetController = async (req: Request, res: Response) => {
  const id = req.params.id as string;

  try {
    const pet = await deletePet(id);
    if (!pet) return res.status(404).json({ msg: "Pet not found" });

    await deletePetMedia(id);

    res.json({ msg: "Pet deleted" });
  } catch (err) {
    console.error("controller deletePet error:", err);
    res.status(500).json({ msg: "Server error" });
  }
};