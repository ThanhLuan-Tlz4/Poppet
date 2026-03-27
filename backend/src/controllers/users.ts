import { Request, Response } from "express";
import bcrypt from "bcrypt";
import { getAllUsers, getUserById, createUser, updateUser, deleteUser } from "../models/user";
import { uploadMedia } from "../utils/imageUpload";

export const getAllUsersController = async (req: Request, res: Response) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 5;
    const offset = (page - 1) * limit;
    console.log("call get all user controller : " + page + " " + limit);
    const { users, total } = await getAllUsers(limit, offset);

    res.status(200).json({
      data: users,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (err) {
    console.error("controller getUsers error:", err);
    res.status(500).json({ msg: "Server error" });
  }
};
export const getUserByIdController = async (req: Request, res: Response) => {
  const id = req.params.id as string;

  try {
    const user = await getUserById(id);

    if (!user) {
      return res.status(404).json({ msg: "User not found" });
    }

    res.status(200).json(user);
  } catch (err) {
    console.error("controller getUserById error:", err);
    res.status(500).json({ msg: "Server error" });
  }
};

export const createUserController = async (req: Request, res: Response) => {

  const { email, full_name, password, phone, role } = req.body;

  try {

    const password_hash = bcrypt.hashSync(password, 10);

    let avatar_url: string | undefined = undefined;

    if (req.file) {
      avatar_url = await uploadMedia(
        req.file.buffer,
        req.file.originalname,
        "avatars"
      );
    }

    const user = await createUser(
      email,
      password_hash,
      full_name,
      phone,
      avatar_url,
      role
    );

    res.status(201).json(user);

  } catch (err) {

    console.error("controller createUser error:", err);
    res.status(500).json({ msg: "Server error" });

  }
};

export const updateUserController = async (req: Request, res: Response) => {
  const id = req.params.id as string;
  const { email, full_name, phone,role, is_active } = req.body;
  const oldUser = await getUserById(id);
  try {
    let avatar_url = req.file ? req.file.filename : oldUser.avatar_url;
    if (req.file) {
      avatar_url = await uploadMedia(
        req.file.buffer,
        req.file.originalname,
        "avatars"
      ).then((resolve)=>{
        return resolve
      });
    }

    const user = await updateUser(
      id,
      email,
      full_name,
      phone,
      avatar_url,
      role,
      is_active
    );

    if (!user) {
      return res.status(404).json({ msg: "User not found" });
    }

    res.status(200).json(user);
  } catch (err) {
    console.error("controller updateUser error:", err);
    res.status(500).json({ msg: "Server error" });
  }
};

export const deleteUserController = async (req: Request, res: Response) => {
  const id = req.params.id as string;

  try {
    const user = await deleteUser(id);

    if (!user) {
      return res.status(404).json({ msg: "User not found" });
    }

    res.status(200).json({ msg: "User deleted" });
  } catch (err) {
    console.error("controller deleteUser error:", err);
    res.status(500).json({ msg: "Server error" });
  }
};