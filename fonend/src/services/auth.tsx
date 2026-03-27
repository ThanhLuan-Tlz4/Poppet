import API from "../api/api";

export const login = async (email: string, password: string) => {
  const res = await API.post("/auth/login", {
    email,
    password,
  });

  return res.data;
};