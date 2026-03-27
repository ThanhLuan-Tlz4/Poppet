import API from "../api/api";

/*
GET ALL USERS
*/
export const getUsers = async () => {
  const res = await API.get("/users");
  return res.data;
};

/*
GET USER BY ID
*/
export const getUserById = async (id: string) => {
  const res = await API.get(`/users/${id}`);
  return res.data;
};

/*
CREATE USER
*/
export const createUser = async (data: any) => {
  const res = await API.post("/users", data);
  return res.data;
};

/*
UPDATE USER
*/
export const updateUser = async (id: string, data: any) => {
  const res = await API.put(`/users/${id}`, data);
  return res.data;
};

/*
DELETE USER
*/
export const deleteUser = async (id: string) => {
  const res = await API.delete(`/users/${id}`);
  return res.data;
};