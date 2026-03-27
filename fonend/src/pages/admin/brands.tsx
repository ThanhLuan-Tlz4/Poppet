import { useState, useEffect } from "react";
import DynamicTable from "../../components/common/DynamicTable";
import FormPopup from "../../components/common/PopupForm";
import { useAlerp } from "../../components/common/AlerpProvider";
import { toFormData } from "../../helper/toForm";
import API from "../../api/api";

import type { Column } from "../../components/common/DynamicTable";

const AdminBrandPage = () => {
  interface Brand {
    id: string;
    name: string;
    description: string;
    avatar_url: string;
    created_at: string;
  }

  const { showAlerp } = useAlerp();

  const [brands, setBrands] = useState<Brand[]>([]);

  // CREATE
  const [createData, setCreateData] = useState({
    name: "",
    description: "",
    media: null as any,
  });

  const [showCreate, setShowCreate] = useState(false);

  // UPDATE
  const [updateData, setUpdateData] = useState<any>(null);
  const [showUpdate, setShowUpdate] = useState(false);

  // ================= FETCH =================
  const fetchData = async () => {
    try {
      const res = await API.get("/brands");
      setBrands(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // ================= TABLE =================
  const columns: Column<Brand>[] = [
    { key: "id", label: "ID", hidden: true },

    {
      key: "avatar_url",
      label: "Avatar",
      render: (value: string) => (
        <div className="flex justify-center">
          {value ? (
            <img
              src={value}
              className="w-12 h-12 rounded-full object-cover border"
            />
          ) : (
            <div className="w-12 h-12 rounded-full bg-gray-200" />
          )}
        </div>
      ),
    },

    { key: "name", label: "Name" },
    { key: "description", label: "Description" },
  ];

  // ================= FORM =================
  const fields = [
    { name: "name", label: "Name", type: "text" },
    { name: "description", label: "Description", type: "textarea" },
    {
      name: "avatar_url",
      label: "Image",
      type: "media",
      multiple: false,
    },
  ];

  // ================= CREATE =================
  const handleCreate = async () => {
    try {
      const formData = toFormData(createData);

      const res = await API.post("/brands", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (res.status >= 200 && res.status < 300) {
        showAlerp?.(2, "Tạo brand thành công");

        setCreateData({
          name: "",
          description: "",
          media: null,
        });

        setShowCreate(false);
        fetchData();
      }
    } catch (err) {
      console.error(err);
      showAlerp?.(1, "Tạo thất bại");
    }
  };

  // ================= EDIT =================
  const handleEdit = (item: Brand) => {
    setUpdateData({
      ...item,
      media: null,
      preview: item.avatar_url, 
    });

    setShowUpdate(true);
  };

  // ================= UPDATE =================
  const handleUpdate = async () => {
    try {
      const formData = toFormData(updateData);

      const res = await API.put(`/brands/${updateData.id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (res.status >= 200 && res.status < 300) {
        showAlerp?.(2, "Cập nhật thành công");

        setShowUpdate(false);
        setUpdateData(null);
        fetchData();
      }
    } catch (err) {
      console.error(err);
      showAlerp?.(1, "Cập nhật thất bại");
    }
  };

  // ================= DELETE =================
  const handleDelete = async (item: Brand) => {
    if (!window.confirm(`Xoá brand ${item.name}?`)) return;

    try {
      const res = await API.delete(`/brands/${item.id}`);

      if (res.status >= 200 && res.status < 300) {
        showAlerp?.(2, "Đã xoá");
        fetchData();
      }
    } catch (err) {
      console.error(err);
      showAlerp?.(1, "Xoá thất bại");
    }
  };

  return (
    <div className="p-4">
      {/* HEADER */}
      <div className="flex justify-between mb-6">
        <h1 className="text-3xl font-bold">Brand Management</h1>
        <button
          onClick={() => setShowCreate(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg"
        >
          + Add Brand
        </button>
      </div>

      {/* TABLE */}
      <DynamicTable
        columns={columns}
        data={brands}
        actions={{
          edit: handleEdit,
          delete: handleDelete,
        }}
      />

      {/* CREATE */}
      {showCreate && (
        <FormPopup
          title="Create Brand"
          fields={fields}
          values={createData}
          onChange={(name, value) =>
            setCreateData({ ...createData, [name]: value })
          }
          onSubmit={handleCreate}
          onClose={() => setShowCreate(false)}
        />
      )}

      {/* UPDATE */}
      {showUpdate && updateData && (
        <FormPopup
          title="Update Brand"
          fields={fields}
          values={updateData}
          onChange={(name, value) =>
            setUpdateData({ ...updateData, [name]: value })
          }
          onSubmit={handleUpdate}
          onClose={() => {
            setShowUpdate(false);
            setUpdateData(null);
          }}
        />
      )}
    </div>
  );
};

export default AdminBrandPage;