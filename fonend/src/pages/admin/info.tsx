import { useEffect, useRef, useState } from "react";
import API from "../../api/api";
import { useAlerp } from "../../components/common/AlerpProvider";

type User = {
  id: string;
  email: string;
  full_name: string;
  phone: string;
  avatar_url: string;
  role: string;
  is_active: boolean;
};

const AdminInfo = () => {
  const { showAlerp } = useAlerp();

  const [user, setUser] = useState<User | null>(null);
  const [editMode, setEditMode] = useState(false);
  const [loading, setLoading] = useState(false);

  // 🔥 password popup
  const [showPasswordPopup, setShowPasswordPopup] = useState(false);
  const [passwordData, setPasswordData] = useState({
    current_password: "",
    new_password: "",
    confirm_password: "",
  });

  const [formData, setFormData] = useState({
    full_name: "",
    phone: "",
    avatar_url: "",
    avatar_file: null as File | null,
  });

  const fileRef = useRef<HTMLInputElement | null>(null);

  // ================= FETCH =================
  const fetchUser = async () => {
    try {
      const res = await API.get("/auth/me");

      setUser(res.data);

      setFormData({
        full_name: res.data.full_name || "",
        phone: res.data.phone || "",
        avatar_url: res.data.avatar_url || "",
        avatar_file: null,
      });
    } catch (err) {
      console.error(err);
      showAlerp?.(1, "Fetch thất bại");
    }
  };

  useEffect(() => {
    fetchUser();
  }, []);

  // ================= UPDATE =================
  const handleUpdate = async () => {
    try {
      setLoading(true);

      const data = new FormData();
      data.append("full_name", formData.full_name);
      data.append("phone", formData.phone);

      if (formData.avatar_file) {
        data.append("avatar", formData.avatar_file);
      }

      const res = await API.put("/auth/edit_profile", data);

      setUser(res.data);
      setEditMode(false);

      setFormData((prev) => ({
        ...prev,
        avatar_file: null,
        avatar_url: res.data.avatar_url || prev.avatar_url,
      }));

      showAlerp?.(2, "Cập nhật thành công");
    } catch (err) {
      console.error(err);
      showAlerp?.(1, "Cập nhật thất bại");
    } finally {
      setLoading(false);
    }
  };

  // ================= CHANGE PASSWORD =================
  const handleChangePassword = async () => {
    try {
      if (passwordData.new_password !== passwordData.confirm_password) {
        showAlerp?.(1, "Mật khẩu không khớp");
        return;
      }

      await API.put("/auth/change_password", {
        current_password: passwordData.current_password,
        new_password: passwordData.new_password,
      });

      showAlerp?.(2, "Đổi mật khẩu thành công");

      setShowPasswordPopup(false);
      setPasswordData({
        current_password: "",
        new_password: "",
        confirm_password: "",
      });

    } catch (err) {
      console.error(err);
      showAlerp?.(1, "Đổi mật khẩu thất bại");
    }
  };

  // ================= AVATAR =================
  const handleAvatarClick = () => {
    if (!editMode) return;
    fileRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      showAlerp?.(1, "File phải là ảnh");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      showAlerp?.(1, "Ảnh tối đa 2MB");
      return;
    }

    const preview = URL.createObjectURL(file);

    setFormData((prev) => ({
      ...prev,
      avatar_url: preview,
      avatar_file: file,
    }));
  };

  if (!user) return <div className="p-6">Loading...</div>;

  return (
    <div className="p-6 max-w-xl mx-auto">
      <div className="bg-white shadow-lg rounded-2xl p-6">

        {/* HEADER */}
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-bold">My Profile</h1>

          <div className="flex gap-2">
            {!editMode ? (
              <button
                onClick={() => setEditMode(true)}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg"
              >
                Edit
              </button>
            ) : (
              <>
                <button
                  onClick={handleUpdate}
                  disabled={loading}
                  className="bg-green-600 text-white px-4 py-2 rounded-lg"
                >
                  {loading ? "Saving..." : "Save"}
                </button>

                <button
                  onClick={() => {
                    setEditMode(false);
                    setFormData({
                      full_name: user.full_name || "",
                      phone: user.phone || "",
                      avatar_url: user.avatar_url || "",
                      avatar_file: null,
                    });
                  }}
                  className="bg-gray-400 text-white px-4 py-2 rounded-lg"
                >
                  Cancel
                </button>
              </>
            )}

            {/* 🔥 CHANGE PASSWORD BUTTON */}
            <button
              onClick={() => setShowPasswordPopup(true)}
              className="bg-yellow-500 text-white px-4 py-2 rounded-lg"
            >
              Change Password
            </button>
          </div>
        </div>

        {/* AVATAR */}
        <div className="flex flex-col items-center gap-2">
          <label className="text-sm font-medium">Avatar</label>

          <img
            src={formData.avatar_url || user.avatar_url}
            className={`w-28 h-28 rounded-full object-cover border ${
              editMode ? "cursor-pointer" : ""
            }`}
            onClick={handleAvatarClick}
          />

          <input
            type="file"
            ref={fileRef}
            hidden
            accept="image/*"
            onChange={handleFileChange}
          />
        </div>

        {/* VIEW */}
        {!editMode && (
          <div className="mt-4 space-y-2 text-sm">
            <p><b>Email:</b> {user.email}</p>
            <p><b>Name:</b> {user.full_name}</p>
            <p><b>Phone:</b> {user.phone}</p>
          </div>
        )}

        {/* EDIT */}
        {editMode && (
          <div className="mt-4 space-y-4">
            <input
              value={formData.full_name}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, full_name: e.target.value }))
              }
              className="w-full border p-2 rounded"
            />

            <input
              value={formData.phone}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, phone: e.target.value }))
              }
              className="w-full border p-2 rounded"
            />
          </div>
        )}
      </div>

      {/* ================= POPUP PASSWORD ================= */}
      {showPasswordPopup && (
        <div className="fixed inset-0 bg-gray-500 bg-opacity-20 flex items-center justify-center">
          <div className="bg-white p-6 rounded-xl w-80 space-y-3">

            <h2 className="font-bold text-lg">Change Password</h2>

            <input
              type="password"
              placeholder="Current Password"
              value={passwordData.current_password}
              onChange={(e) =>
                setPasswordData((p) => ({
                  ...p,
                  current_password: e.target.value,
                }))
              }
              className="w-full border p-2 rounded"
            />

            <input
              type="password"
              placeholder="New Password"
              value={passwordData.new_password}
              onChange={(e) =>
                setPasswordData((p) => ({
                  ...p,
                  new_password: e.target.value,
                }))
              }
              className="w-full border p-2 rounded"
            />

            <input
              type="password"
              placeholder="Confirm Password"
              value={passwordData.confirm_password}
              onChange={(e) =>
                setPasswordData((p) => ({
                  ...p,
                  confirm_password: e.target.value,
                }))
              }
              className="w-full border p-2 rounded"
            />

            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowPasswordPopup(false)}
                className="bg-gray-400 px-3 py-2 text-white rounded"
              >
                Cancel
              </button>

              <button
                onClick={handleChangePassword}
                className="bg-blue-600 px-3 py-2 text-white rounded"
              >
                Save
              </button>
            </div>

          </div>
        </div>  
      )}
    </div>
  );
};

export default AdminInfo;