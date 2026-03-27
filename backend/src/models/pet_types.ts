import { pool } from "../config/db";

/* GET ALL */
export const getAllPetTypes = async (limit: number, offset: number) => {
  const dataResult = await pool.query(
    "SELECT * FROM pet_types ORDER BY id DESC LIMIT $1 OFFSET $2",
    [limit, offset]
  );

  const totalResult = await pool.query(
    "SELECT COUNT(*) FROM pet_types"
  );

  return {
    data: dataResult.rows,
    total: Number(totalResult.rows[0].count),
  };
};
/* GET BY ID */
export const getPetTypeById = async (id: string) => {
  const result = await pool.query(
    `SELECT pt.*, c.name as category_name
     FROM pet_types pt
     LEFT JOIN categories c ON pt.category_id = c.id
     WHERE pt.id = $1`,
    [id]
  );
  return result.rows[0];
};

/* GET BY CATEGORY */
export const getPetTypesByCategory = async (
  categoryId: string,
  limit: number,
  offset: number
) => {
  const dataResult = await pool.query(
    "SELECT * FROM pet_types WHERE category_id = $1 ORDER BY id DESC LIMIT $2 OFFSET $3",
    [categoryId, limit, offset]
  );

  const totalResult = await pool.query(
    "SELECT COUNT(*) FROM pet_types WHERE category_id = $1",
    [categoryId]
  );

  return {
    data: dataResult.rows,
    total: Number(totalResult.rows[0].count),
  };
};

/* CREATE */
export const createPetType = async (
  name: string,
  category_id: string,
  description?: string,
  characteristics?: string,
  avatar_url?: string
) => {
  const result = await pool.query(
    `INSERT INTO pet_types (name, category_id, description, characteristics, avatar_url)
     VALUES ($1,$2,$3,$4,$5)
     RETURNING *`,
    [name, category_id, description || null, characteristics || null, avatar_url || null]
  );
  return result.rows[0];
};

/* UPDATE */
export const updatePetType = async (
  id: string,
  name: string,
  description?: string,
  characteristics?: string,
  avatar_url?: string,
  category_id?: string
) => {
  const result = await pool.query(
    `UPDATE pet_types
     SET name = $1,
         description = $2,
         characteristics = $3,
         avatar_url = $4,
         category_id = $5
     WHERE id = $6
     RETURNING *`,
    [
      name,
      description || null,
      characteristics || null,
      avatar_url || null,
      category_id || null,
      id,
    ]
  );

  return result.rows[0];
};

/* DELETE */
export const deletePetType = async (id: string) => {
  const result = await pool.query(
    `DELETE FROM pet_types WHERE id = $1 RETURNING *`,
    [id]
  );
  return result.rows[0];
};
