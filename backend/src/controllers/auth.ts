import { Request, Response } from "express";
import bcrypt from "bcrypt";
import { pool } from "../config/db";
import { AuthRequest } from "../middlewares/auth_middleware";
import { getUserById,updateUser } from "../models/user";
import { uploadMedia } from "../utils/imageUpload";
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} from "../utils/jwt";

/* ================= REGISTER ================= */
export const register = async (req: Request, res: Response) => {
  try {
    const { email, password, full_name, phone } = req.body;

    const existingUser = await pool.query(
      "SELECT * FROM users WHERE email = $1",
      [email]
    );

    if (existingUser.rows.length > 0) {
      return res.status(400).json({ message: "Email already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await pool.query(
      `INSERT INTO users (email, password, full_name, phone) 
       VALUES ($1,$2,$3,$4) 
       RETURNING *`,
      [email, hashedPassword, full_name, phone]
    );

    const user = newUser.rows[0];

    const accessToken = generateAccessToken({
      id: user.id,
      role: user.role,
    });

    const refreshToken = generateRefreshToken({
      id: user.id,
    });

    await pool.query(
      `INSERT INTO refresh_tokens (user_id, token, expires_at)
       VALUES ($1, $2, NOW() + INTERVAL '7 days')`,
      [user.id, refreshToken]
    );

    res.status(201).json({
      message: "Register success",
      accessToken,
      refreshToken,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
}; 

/* ================= LOGIN ================= */
export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    const userResult = await pool.query(
      "SELECT * FROM users WHERE email = $1 AND is_active = TRUE",
      [email]
    );

    if (userResult.rows.length === 0) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const user = userResult.rows[0];

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const accessToken = generateAccessToken({
      id: user.id,
      role: user.role,
    });

    const refreshToken = generateRefreshToken({
      id: user.id,
    });

    await pool.query(
      `INSERT INTO refresh_tokens (user_id, token, expires_at)
       VALUES ($1, $2, NOW() + INTERVAL '7 days')`,
      [user.id, refreshToken]
    );

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    res.json({
      accessToken,
      refreshToken,
      user: {
        email: user.email,
        role: user.role,
      }
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

export const editProfile = async (req: AuthRequest, res: Response) => {
  console.log("call edit profile");

  try {
    const userId = req.user.id;
    const { full_name, phone } = req.body;

    // 🔥 lấy user cũ
    const oldResult = await pool.query(
      `SELECT avatar_url, full_name, phone 
       FROM users 
       WHERE id = $1`,
      [userId]
    );

    if (oldResult.rows.length === 0) {
      return res.status(404).json({ msg: "User not found" });
    }

    const oldUser = oldResult.rows[0];

    let avatar_url = oldUser.avatar_url;

    // ================= UPLOAD AVATAR =================
    if (req.file) {
      avatar_url = await uploadMedia(
        req.file.buffer,
        req.file.originalname,
        "avatars"
      );
    }

    // ================= UPDATE =================
    const result = await pool.query(
      `
      UPDATE users
      SET 
        full_name = $1,
        phone = $2,
        avatar_url = $3,
        updated_at = NOW()
      WHERE id = $4
      RETURNING id, email, full_name, phone, avatar_url, role, is_active
      `,
      [
        full_name || oldUser.full_name,
        phone || oldUser.phone,
        avatar_url,
        userId,
      ]
    );

    res.status(200).json(result.rows[0]);

  } catch (err) {
    console.error("editProfile error:", err);
    res.status(500).json({ msg: "Server error" });
  }
};

export const changePassword = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user.id;
    const { current_password, new_password } = req.body;
    console.log(current_password, new_password)
    const result = await pool.query(
      "SELECT password FROM users WHERE id = $1",
      [userId]
    );

    const user = result.rows[0];

    const isMatch = await bcrypt.compare(current_password, user.password);

    if (!isMatch) {
      return res.status(400).json({ msg: "Wrong password" });
    }

    const hashed = await bcrypt.hash(new_password, 10);

    await pool.query(
      "UPDATE users SET password = $1 WHERE id = $2",
      [hashed, userId]
    );

    res.json({ msg: "Password updated" });

  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
};


export const getMe = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user.id;

    const result = await pool.query(
      `SELECT 
        id, email, full_name, phone, avatar_url, role, is_active, created_at
       FROM users
       WHERE id = $1`,
      [userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error("getMe error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

/* ================= REFRESH TOKEN ================= */
export const refreshToken = async (req: Request, res: Response) => {
  try {

    const token = req.cookies.refreshToken;

    if (!token) {
      return res.status(401).json({ message: "Refresh token required" });
    }

    const decoded: any = verifyRefreshToken(token);

    const storedToken = await pool.query(
      `SELECT u.role
      FROM refresh_tokens s JOIN users u ON s.user_id = u.id
      WHERE s.token = $1 AND s.is_revoked = FALSE`,
      [token]
    );

    if (storedToken.rows.length === 0) {
      return res.status(403).json({ message: "Invalid refresh token" });
    }

    const newAccessToken = generateAccessToken({
      id: decoded.id,
      role: storedToken.rows[0].role
    });

    res.json({ accessToken: newAccessToken });

  } catch (error) {
    res.status(403).json({ message: "Invalid or expired refresh token" });
  }
};

/* ================= LOGOUT ================= */
export const logout = async (req: Request, res: Response) => {
  try {
    const token = req.cookies.refreshToken;

    if (token) {
      await pool.query(
        `UPDATE refresh_tokens 
         SET is_revoked = TRUE 
         WHERE token = $1`,
        [token]
      );
    }

    // 🔥 xoá cookie
    res.clearCookie("refreshToken", {
      httpOnly: true,
      secure: true,
      sameSite: "strict",
    });

    res.json({ message: "Logout success" });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};