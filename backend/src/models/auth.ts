import { pool } from "../config/db";

/* FIND USER BY EMAIL */
export const findUserByEmail = async (email: string) => {
    const result = await pool.query(
        `SELECT * FROM users WHERE email = $1 AND is_active = TRUE`,
        [email]
    );
    return result.rows[0];
};

/* FIND USER BY ID */
export const findUserById = async (id: string) => {
    const result = await pool.query(
        `SELECT id, email, full_name, phone, avatar_url, role, is_active, created_at 
         FROM users 
         WHERE id = $1`,
        [id]
    );
    return result.rows[0];
};

/* CREATE REFRESH TOKEN */
export const createRefreshToken = async (
    user_id: string,
    token: string,
    expires_at: Date
) => {
    const result = await pool.query(
        `INSERT INTO refresh_tokens (user_id, token, expires_at) 
         VALUES ($1, $2, $3)
         RETURNING *`,
        [user_id, token, expires_at]
    );
    return result.rows[0];
};

/* FIND REFRESH TOKEN */
export const findRefreshToken = async (token: string) => {
    const result = await pool.query(
        `SELECT * FROM refresh_tokens 
         WHERE token = $1 AND is_revoked = FALSE`,
        [token]
    );
    return result.rows[0];
};

/* REVOKE REFRESH TOKEN */
export const revokeRefreshToken = async (token: string) => {
    const result = await pool.query(
        `UPDATE refresh_tokens 
         SET is_revoked = TRUE 
         WHERE token = $1
         RETURNING *`,
        [token]
    );
    return result.rows[0];
};
