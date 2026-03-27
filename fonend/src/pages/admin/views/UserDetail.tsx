import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../../../api/api";

type User = {
  id: number;
  email: string;
  full_name: string;
  phone: string;
  avatar_url: string;
  is_active: boolean;
  role: string;
  created_at: string;
};

export default function UserDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [user, setUser] = useState<User | null>(null);

  const fetchUser = async () => {
    try {
      const res = await API.get(`/users/${id}`);
      setUser(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchUser();
  }, [id]);

  if (!user) return <div className="p-4">Loading...</div>;

  return (
    <div className="p-6 max-w-xl mx-auto bg-white shadow rounded-2xl">
      <button
        onClick={() => navigate(-1)}
        className="mb-4 text-sm text-gray-500 hover:underline"
      >
        ← Back
      </button>

      <div className="flex flex-col items-center gap-4">
        <img
          src={user.avatar_url}
          className="w-24 h-24 rounded-full object-cover"
        />

        <h2 className="text-xl font-bold">{user.full_name}</h2>

        <div className="w-full mt-4 space-y-2 text-sm">
          <p>
            <b>ID:</b> {user.id}
          </p>
          <p>
            <b>Email:</b> {user.email}
          </p>
          <p>
            <b>Phone:</b> {user.phone}
          </p>
          <p>
            <b>Role:</b> {user.role}
          </p>

          <p>
            <b>Status:</b>{" "}
            <span
              className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold ${
                user.is_active
                  ? "bg-green-100 text-green-800 ring-1 ring-green-200"
                  : "bg-gray-100 text-gray-800 ring-1 ring-gray-300"
              }`}
            >
              {user.is_active ? "Active" : "Inactive"}
            </span>
          </p>

          <p>
            <b>Created:</b> {new Date(user.created_at).toLocaleString()}
          </p>
        </div>
      </div>
    </div>
  );
}
