import { Pool } from "pg";
import dotenv from "dotenv";

dotenv.config();

export const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: Number(process.env.DB_PORT)
});


const testConnection = async () => {
  try {
    await pool.query("SELECT NOW()");
    console.log("Database connected successfully");
    } catch (err) {
    console.error("Database connection error:", err);
    process.exit(1);
  }
};

testConnection();