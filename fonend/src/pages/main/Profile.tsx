import { useEffect, useState } from "react";
import { useAlerp } from "../../components/common/AlerpProvider";
import API from "../../api/api";

const ProfilePage = () => {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const {showAlerp} = useAlerp();

  const [form, setForm] = useState({
    full_name: "",
    phone: "",
  });

  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string>("");

  const [passwordForm, setPasswordForm] = useState({
    current_password: "",
    new_password: "",
  });

  // ================= FETCH =================
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await API.get("/auth/me");
        setProfile(res.data);

        setForm({
          full_name: res.data.full_name || "",
          phone: res.data.phone || "",
        });

        setPreview(res.data.avatar_url || "");
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  // ================= AVATAR =================
  const handleAvatarChange = (file: File) => {
    setAvatarFile(file);
    setPreview(URL.createObjectURL(file));
  };

  // ================= UPDATE PROFILE =================
  const handleUpdate = async () => {
    try {
      const formData = new FormData();

      formData.append("full_name", form.full_name);
      formData.append("phone", form.phone);

      if (avatarFile) {
        formData.append("avatar", avatarFile);
      }

      const res = await API.put("/auth/edit_profile", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      setProfile(res.data);
      showAlerp(2,"Cập nhật thành công");
    } catch (err: any) {
      showAlerp(1,err.response?.data?.message || "Lỗi");
    }
  };

  // ================= CHANGE PASSWORD =================
  const handleChangePassword = async () => {
    try {
      await API.post("/auth/change_password", passwordForm);

      showAlerp(2,"Đổi mật khẩu thành công");

      setPasswordForm({
        current_password: "",
        new_password: "",
      });
    } catch (err: any) {
      showAlerp(1,err.response?.data?.message || "Lỗi");
    }
  };

  if (loading) return <div className="p-6">Loading...</div>;

  return (
    <div className="max-w-3xl mx-auto p-6 space-y-6">
      
      {/* ===== PROFILE ===== */}
      <div className="bg-white shadow rounded-xl p-6 space-y-4">
        <h2 className="text-xl font-bold">Thông tin cá nhân</h2>

        {/* AVATAR */}
        <div className="flex items-center gap-4">
          <img
            src={preview || "https://via.placeholder.com/100"}
            className="w-20 h-20 rounded-full object-cover border"
          />

          <input
            type="file"
            accept="image/*"
            onChange={(e) => {
              if (e.target.files?.[0]) {
                handleAvatarChange(e.target.files[0]);
              }
            }}
          />
        </div>

        {/* EMAIL */}
        <input
          value={profile.email}
          disabled
          className="w-full border p-2 rounded bg-gray-100"
        />

        {/* NAME */}
        <input
          placeholder="Họ tên"
          value={form.full_name}
          onChange={(e) =>
            setForm({ ...form, full_name: e.target.value })
          }
          className="w-full border p-2 rounded"
        />

        {/* PHONE */}
        <input
          placeholder="Số điện thoại"
          value={form.phone}
          onChange={(e) =>
            setForm({ ...form, phone: e.target.value })
          }
          className="w-full border p-2 rounded"
        />

        <button
          onClick={handleUpdate}
          className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
        >
          Cập nhật
        </button>
      </div>

      {/* ===== CHANGE PASSWORD ===== */}
      <div className="bg-white shadow rounded-xl p-6 space-y-4">
        <h2 className="text-xl font-bold">Đổi mật khẩu</h2>

        <input
          type="password"
          placeholder="Mật khẩu cũ"
          value={passwordForm.current_password}
          onChange={(e) =>
            setPasswordForm({
              ...passwordForm,
              current_password: e.target.value,
            })
          }
          className="w-full border p-2 rounded"
        />

        <input
          type="password"
          placeholder="Mật khẩu mới"
          value={passwordForm.new_password}
          onChange={(e) =>
            setPasswordForm({
              ...passwordForm,
              new_password: e.target.value,
            })
          }
          className="w-full border p-2 rounded"
        />

        <button
          onClick={handleChangePassword}
          className="w-full bg-red-500 text-white py-2 rounded hover:bg-red-600"
        >
          Đổi mật khẩu
        </button>
      </div>
    </div>
  );
};

export default ProfilePage;