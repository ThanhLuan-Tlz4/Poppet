import { Request, Response } from "express";
import { pool } from "../config/db";

export const getPets = async (req: Request, res: Response) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 16; // default 16
    const offset = (page - 1) * limit;

    const { pet_type, sort_by, sort_order, q } = req.query;

    const values: any[] = [limit, offset];
    let whereClause = "p.is_active = TRUE";

    // Filter by pet_type
    if (pet_type) {
      values.push(pet_type);
      whereClause += ` AND p.pet_type_id = $${values.length}`;
    }

    // Keyword search by name
    if (q) {
      values.push(`%${q}%`);
      whereClause += ` AND p.name ILIKE $${values.length}`;
    }

    // Map sort_by
    let orderBy = "p.created_at"; // default sort
    if (sort_by === "price") orderBy = "p.price";
    if (sort_by === "pet_type") orderBy = "pt.name"; // join table

    const orderDir = sort_order === "asc" ? "ASC" : "DESC";

    // Main query
    const dataResult = await pool.query(
      `
      SELECT 
        p.*,
        pt.name AS pet_type_name,
        COALESCE(
          json_agg(
            json_build_object(
              'id', pm.id,
              'media_url', pm.media_url,
              'is_main', pm.is_main
            )
          ) FILTER (WHERE pm.id IS NOT NULL),
          '[]'
        ) AS media
      FROM pets p
      LEFT JOIN pet_types pt ON p.pet_type_id = pt.id
      LEFT JOIN pet_media pm ON p.id = pm.pet_id
      WHERE ${whereClause}
      GROUP BY p.id, pt.name
      ORDER BY ${orderBy} ${orderDir}
      LIMIT $1 OFFSET $2
      `,
      values
    );

    // Total count query
    const countValues: any[] = [];
    let countWhere = "is_active = TRUE";
    if (pet_type) {
      countValues.push(pet_type);
      countWhere += ` AND pet_type_id = $${countValues.length}`;
    }
    if (q) {
      countValues.push(`%${q}%`);
      countWhere += ` AND name ILIKE $${countValues.length}`;
    }

    const totalResult = await pool.query(
      `SELECT COUNT(*) AS total FROM pets WHERE ${countWhere}`,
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

/* GET BY ID */
export const getPetById = async (id: string) => {
  const result = await pool.query(
    `
    SELECT 
      p.*, 
      pt.name as pet_type_name, 
      c.name as category_name,
      json_agg(
        json_build_object(
          'id', pm.id,
          'media_url', pm.media_url
        )
      ) FILTER (WHERE pm.id IS NOT NULL) AS media
    FROM pets p
    LEFT JOIN pet_types pt ON p.pet_type_id = pt.id
    LEFT JOIN categories c ON p.category_id = c.id
    LEFT JOIN pet_media pm ON pm.pet_id = p.id
    WHERE p.id = $1
    GROUP BY p.id, pt.name, c.name
    `,
    [id]
  );

  if (!result.rows[0]) return null;

  const pet = result.rows[0];

  return {
    ...pet,
    price: Number(pet.price),
    weight: pet.weight ? Number(pet.weight) : undefined,
    images: pet.media?.length ? pet.media.map((m: any) => m.media_url) : (pet.image_url ? [pet.image_url] : []),
  };
};

/* CREATE */
export const createPet = async (data: {
  name: string;
  price: number;
  image_url?: string;
  description?: string;
  stock?: number;
  category_id?: string | null;
  pet_type_id?: string | null;
  is_active?: boolean;
  weight?: number;
  age?: number;
  gender?: string;
  vaccinated?: boolean;
}) => {
  const {
    name,
    price,
    image_url,
    description,
    stock = 0,
    category_id,
    pet_type_id,
    is_active = true,
    weight,
    age,
    gender,
    vaccinated = false,
  } = data;

  const result = await pool.query(
    `INSERT INTO pets
      (name, price, image_url, description, stock, category_id, pet_type_id, is_active, weight, age, gender, vaccinated)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
     RETURNING *`,
    [name, price, image_url || null, description || null, stock, category_id || null, pet_type_id || null, is_active, weight || null, age || null, gender || null, vaccinated]
  );

  return result.rows[0];
};

/* UPDATE */
export const updatePet = async (
  id: string,
  {
    name,
    price,
    image_url,
    description,
    stock,
    category_id,
    pet_type_id,
    is_active,
    weight,
    age,
    gender,
    vaccinated,
  }: {
    name?: string;
    price?: number;
    image_url?: string | null;
    description?: string | null;
    stock?: number;
    category_id?: string | null;
    pet_type_id?: string | null;
    is_active?: boolean;
    weight?: number | null;
    age?: number | null;
    gender?: string | null;
    vaccinated?: boolean;
  },
) => {
  const result = await pool.query(
    `UPDATE pets
     SET name = COALESCE($1, name),
         price = COALESCE($2, price),
         description = COALESCE($3, description),
         stock = COALESCE($4, stock),
         category_id = COALESCE($5, category_id),
         pet_type_id = COALESCE($6, pet_type_id),
         is_active = COALESCE($7, is_active),
         weight = COALESCE($8, weight),
         age = COALESCE($9, age),
         gender = COALESCE($10, gender),
         vaccinated = COALESCE($11, vaccinated),
         image_url = COALESCE($12, image_url)
     WHERE id = $13
     RETURNING *`,
    [
      name || null,
      price ?? null,
      description || null,
      stock ?? null,
      category_id || null,
      pet_type_id || null,
      is_active ?? null,
      weight ?? null,
      age ?? null,
      gender || null,
      vaccinated ?? null,
      image_url || null,
      id,
    ],
  );

  return result.rows[0];
};

/* DELETE */
export const deletePet = async (id: string) => {
  const result = await pool.query(
    `DELETE FROM pets WHERE id=$1 RETURNING *`,
    [id]
  );
  return result.rows[0];
};