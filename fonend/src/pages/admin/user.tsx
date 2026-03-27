import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import DynamicTable from "../../components/common/DynamicTable";
import FormPopup from "../../components/common/PopupForm";
import { useAlerp } from "../../components/common/AlerpProvider";
import { toFormData } from "../../helper/toForm";

import type { Column } from "../../components/common/DynamicTable";
import "../../css/main.css";
import { PlusCircle } from "lucide-react";
import API from "../../api/api";

const AdminUserPage = () => {
  interface User {
    id: number;
    email: string;
    full_name: string;
    phone: string;
    password: string;
    avatar_url: string;
    is_active: boolean;
    role: string;
    created_at: string;
  }

  const { showAlerp } = useAlerp();
  const navigate = useNavigate();

  const [columUserData, setColumUserData] = useState<User[]>([]);
  const [totalPages, setTotalPages] = useState(1);

  // ✅ URL pagination
  const [searchParams, setSearchParams] = useSearchParams();
  const page = Number(searchParams.get("page")) || 1;
  const pageSize = 5;

  // CREATE
  const [createUserData, setCreateUserData] = useState({
    email: "",
    password: "",
    full_name: "",
    phone: "",
    role: "USER",
    media: null as any,
  });

  const [showCreatePopup, setShowCreatePopup] = useState(false);

  // UPDATE
  const [updateUserData, setUpdateUserData] = useState<any>(null);
  const [showUpdatePopup, setShowUpdatePopup] = useState(false);

  // ================= FETCH =================
  const fetchUsers = async (pageNumber = 1) => {
    try {
      const res = await API.get(
        `/users?page=${pageNumber}&limit=${pageSize}`
      );

      const users = res.data.data;
      const pagination = res.data.pagination;

      setColumUserData(users);
      setTotalPages(pagination.totalPages);
    } catch (error) {
      console.error("Fetch users error:", error);
    }
  };

  useEffect(() => {
    fetchUsers(page);
  }, [page]);

  // auto set page=1 nếu chưa có
  useEffect(() => {
    if (!searchParams.get("page")) {
      setSearchParams({ page: "1" });
    }
  }, []);

  // ================= TABLE =================
  const columns = [
    { key: "id", label: "ID", hidden: true },
    {
      key: "avatar_url",
      label: "Avatar",
      render: (value: string) =>
        value ? (
          <img src={value} className="w-10 h-10 rounded-full object-cover" />
        ) : (
          <div className="w-10 h-10 rounded-full bg-gray-200" />
        ),
    },
    { key: "full_name", label: "Name" },
    { key: "email", label: "Email" },
    { key: "role", label: "Role" },
    {
      key: "is_active",
      label: "Status",
      render: (value: boolean) => (value ? "Active" : "Inactive"),
    },
  ] satisfies Column<User>[];

  // ================= FORM =================
  const fields = [
    { name: "full_name", label: "Name", type: "text" },
    { name: "email", label: "Email", type: "email" },
    { name: "phone", label: "Phone", type: "text" },
    { name: "password", label: "Password", type: "password" },
    {
      name: "role",
      label: "Role",
      type: "select",
      options: [
        { label: "Admin", value: "ADMIN" },
        { label: "User", value: "USER" },
      ],
    },
    {
      name: "media",
      label: "Avatar",
      type: "media",
      multiple: false,
    },
  ];

  const fieldsUpdate = [
    { name: "full_name", label: "Name", type: "text" },
    { name: "email", label: "Email", type: "email" },
    { name: "phone", label: "Phone", type: "text" },
    {
      name: "role",
      label: "Role",
      type: "select",
      options: [
        { label: "Admin", value: "ADMIN" },
        { label: "User", value: "USER" },
      ],
    },
    {
      name: "is_active",
      label: "Status",
      type: "select",
      options: [
        { label: "active", value: true },
        { label: "inactive", value: false },
      ],
    },
    {
      name: "media",
      label: "Avatar",
      type: "media",
      multiple: false,
    },
  ];

  // ================= PAGINATION =================
  const changePage = (newPage: number) => {
    if (newPage < 1 || newPage > totalPages) return;

    setSearchParams({
      ...Object.fromEntries(searchParams.entries()),
      page: newPage.toString(),
    });
  };

  // ================= CREATE =================
  const handleCreateUser = async () => {
    try {
      const formData = toFormData(createUserData);

      const res = await API.post("/users", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (res.status >= 200 && res.status < 300) {
        showAlerp?.(2, "Tạo user thành công ^^");

        setCreateUserData({
          email: "",
          password: "",
          full_name: "",
          phone: "",
          role: "USER",
          media: null,
        });

        await fetchUsers(page);
        setShowCreatePopup(false);
      }
    } catch (err) {
      console.error(err);
      showAlerp?.(1, "Tạo user thất bại TT");
    }
  };

  // ================= EDIT =================
  const handleEditUser = (user: User) => {
    setUpdateUserData({
      ...user,
      password: "",
      media: null,
      preview: user.avatar_url,
    });

    setShowUpdatePopup(true);
  };

  // ================= DELETE =================
  const handleDeleteUser = async (user: User) => {
    const confirmDelete = window.confirm(
      `Bạn có chắc muốn xoá user ${user.email}?`
    );

    if (!confirmDelete) return;

    try {
      const res = await API.delete(`/users/${user.id}`);

      if (res.status >= 200 && res.status < 300) {
        showAlerp?.(2, "Vô hiệu user thành công");

        if (columUserData.length === 1 && page > 1) {
          changePage(page - 1); // ✅ update URL
        } else {
          await fetchUsers(page);
        }
      }
    } catch (err) {
      console.error(err);
      showAlerp?.(1, "Vô hiệu user thất bại");
    }
  };

  // ================= UPDATE =================
  const handleUpdateUser = async () => {
    try {
      const formData = toFormData(updateUserData);

      const res = await API.put(
        `/users/${updateUserData.id}`,
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
        }
      );

      if (res.status >= 200 && res.status < 300) {
        showAlerp?.(2, "Cập nhật user thành công ^^");

        await fetchUsers(page);
        setShowUpdatePopup(false);
        setUpdateUserData(null);
      }
    } catch (err) {
      console.error(err);
      showAlerp?.(1, "Cập nhật user thất bại TT");
    }
  };

  return (
    <div className="p-4">
       <div className="flex justify-between mb-6">
        <h1 className="text-3xl font-bold">User Management</h1>
        <button onClick={() => setShowCreatePopup(true)} className="bg-blue-600 text-white px-4 py-2 rounded-lg">
          + Add User
        </button>
      </div>

      <DynamicTable<User>
        columns={columns}
        data={columUserData}
        canView={true}
        pagination={totalPages > 1}
        currentPage={page}
        totalPages={totalPages}
        onPageChange={changePage}
        actions={{
          view: (user) => navigate(`/admin/users/${user.id}`),
          edit: handleEditUser,
          delete: handleDeleteUser,
        }}
      />

      {/* CREATE */}
      {showCreatePopup && (
        <FormPopup
          title="Create User"
          fields={fields}
          values={createUserData}
          onChange={(name, value) =>
            setCreateUserData({ ...createUserData, [name]: value })
          }
          onSubmit={handleCreateUser}
          onClose={() => setShowCreatePopup(false)}
        />
      )}

      {/* UPDATE */}
      {showUpdatePopup && updateUserData && (
        <FormPopup
          title="Update User"
          fields={fieldsUpdate}
          values={updateUserData}
          onChange={(name, value) =>
            setUpdateUserData({ ...updateUserData, [name]: value })
          }
          onSubmit={handleUpdateUser}
          onClose={() => {
            setShowUpdatePopup(false);
            setUpdateUserData(null);
          }}
        />
      )}
    </div>
  );
};

export default AdminUserPage;