import { pool } from "../config/db";

export const getAllUsers = async (limit: number, offset: number) => {
  const usersResult = await pool.query(
    "SELECT * FROM users WHERE role != 'SUPERADMIN' ORDER BY id DESC LIMIT $1 OFFSET $2",
    [limit, offset]
  );

  const totalResult = await pool.query(
    "SELECT COUNT(*) FROM users"
  );

  return {
    users: usersResult.rows,
    total: Number(totalResult.rows[0].count),
  };
};

/* GET BY ID (UUID) */
export const getUserById = async (id: string) => {
    const result = await pool.query(
        "SELECT * FROM users WHERE id = $1",
        [id]
    );
    return result.rows[0];
};

/* CREATE */
export const createUser = async (
    email: string,
    password: string,
    full_name: string,
    phone?: string,
    avatar_url?: string,
    role: string = "USER"
) => {
    const result = await pool.query(
        `INSERT INTO users 
        (email, password, full_name, phone, avatar_url, role) 
        VALUES ($1,$2,$3,$4,$5,$6) 
        RETURNING *`,
        [email, password, full_name, phone || null, avatar_url || null, role]
    );
    return result.rows[0];
};

/* UPDATE */
export const updateUser = async (
    id: string,
    email: string,
    full_name: string,
    phone?: string,
    avatar_url?: string,
    role?: string,
    is_active?: boolean
) => {
    const result = await pool.query(
        `UPDATE users 
         SET email=$1,
             full_name=$2,
             phone=$3,
             avatar_url=$4,
             role=$5,
             is_active=$6,
             updated_at=NOW()
         WHERE id=$7
         RETURNING *`,
        [email, full_name, phone || null, avatar_url || null, role || 'USER', is_active !== undefined ? is_active : true, id]
    );
    return result.rows[0];
};

/* SOFT DELETE (disable user) */
export const deleteUser = async (id: string) => {
    const result = await pool.query(
        `UPDATE users 
         SET is_active = FALSE,
             updated_at = NOW()
         WHERE id=$1
         RETURNING *`,
        [id]
    );
    return result.rows[0];
};