import { pool } from "../config/db";

/* GET ALL MEDIA FOR PET */
export const getPetMedia = async (pet_id: string) => {
  const result = await pool.query(
    `SELECT * FROM pet_media WHERE pet_id = $1 ORDER BY created_at DESC`,
    [pet_id]
  );
  return result.rows;
};

/* CREATE MEDIA */
export const createPetMedia = async (
  pet_id: string,
  media_url: string
) => {
  const result = await pool.query(
    `INSERT INTO pet_media (pet_id, media_url)
     VALUES ($1,$2)
     RETURNING *`,
    [pet_id, media_url]
  );
  return result.rows[0];
};

/* DELETE ALL MEDIA OF PET */
export const deletePetMedia = async (pet_id: string) => {
  const result = await pool.query(
    `DELETE FROM pet_media WHERE pet_id = $1 RETURNING *`,
    [pet_id]
  );
  return result.rows;
};

/* DELETE SINGLE MEDIA */
export const deleteSinglePetMedia = async (id: string) => {
  const result = await pool.query(
    `DELETE FROM pet_media WHERE id = $1 RETURNING *`,
    [id]
  );
  return result.rows[0];
};