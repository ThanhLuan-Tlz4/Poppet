import { pool } from "../config/db";

/* GET BY TOKEN */
export const getRefreshTokenByToken = async (token: string) => {
  const result = await pool.query(
    `SELECT * FROM refresh_tokens WHERE token = $1`,
    [token]
  );
  return result.rows[0];
};

/* GET BY USER ID */
export const getRefreshTokensByUserId = async (user_id: string) => {
  const result = await pool.query(
    `SELECT * FROM refresh_tokens WHERE user_id = $1 AND is_revoked = FALSE ORDER BY created_at DESC`,
    [user_id]
  );
  return result.rows;
};

/* CREATE */
export const createRefreshToken = async (
  user_id: string,
  token: string,
  expires_at: Date
) => {
  const result = await pool.query(
    `INSERT INTO refresh_tokens (user_id, token, expires_at)
     VALUES ($1,$2,$3)
     RETURNING *`,
    [user_id, token, expires_at]
  );
  return result.rows[0];
};

/* REVOKE TOKEN */
export const revokeRefreshToken = async (token: string) => {
  const result = await pool.query(
    `UPDATE refresh_tokens SET is_revoked = TRUE WHERE token = $1 RETURNING *`,
    [token]
  );
  return result.rows[0];
};

/* REVOKE ALL USER TOKENS */
export const revokeAllUserTokens = async (user_id: string) => {
  const result = await pool.query(
    `UPDATE refresh_tokens SET is_revoked = TRUE WHERE user_id = $1 RETURNING *`,
    [user_id]
  );
  return result.rows;
};

/* DELETE EXPIRED TOKENS */
export const deleteExpiredTokens = async () => {
  const result = await pool.query(
    `DELETE FROM refresh_tokens WHERE expires_at < NOW() OR is_revoked = TRUE`
  );
  return result.rowCount;
};
