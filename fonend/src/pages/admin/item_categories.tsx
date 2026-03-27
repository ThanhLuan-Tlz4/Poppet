import { useState, useEffect } from "react";
import DynamicTable from "../../components/common/DynamicTable";
import FormPopup from "../../components/common/PopupForm";
import { useAlerp } from "../../components/common/AlerpProvider";
import API from "../../api/api";
import { toFormData } from "../../helper/toForm";

import type { Column } from "../../components/common/DynamicTable";

const AdminItemCategoryPage = () => {
  interface ItemCategory {
    id: string;
    name: string;
    description: string;
    avatar_url: string;
    created_at: string;
  }

  const { showAlerp } = useAlerp();
  const [categories, setCategories] = useState<ItemCategory[]>([]);

  // ================= CREATE =================
  const [createData, setCreateData] = useState({
    name: "",
    description: "",
    media: null as any,
  });
  const [showCreate, setShowCreate] = useState(false);

  // ================= UPDATE =================
  const [updateData, setUpdateData] = useState<any>(null);
  const [showUpdate, setShowUpdate] = useState(false);

  // ================= FETCH =================
  const fetchData = async () => {
    try {
      const res = await API.get("/item_categories");
      setCategories(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // ================= TABLE =================
  const columns: Column<ItemCategory>[] = [
    { key: "id", label: "ID", hidden: true },
    {
      key: "avatar_url",
      label: "Icon",
      render: (value: string) =>
        value ? (
          <img
            src={value}
            className="w-10 h-10 object-cover rounded"
          />
        ) : (
          <div className="w-10 h-10 bg-gray-200 rounded" />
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
      name: "media",
      label: "Icon",
      type: "media",
      multiple: false,
    },
  ];

  // ================= CREATE =================
  const handleCreate = async () => {
    try {
      const formData = toFormData(createData);

      const res = await API.post("/item_categories", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (res.status >= 200 && res.status < 300) {
        showAlerp?.(2, "Tạo category thành công");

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
  const handleEdit = (item: ItemCategory) => {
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

      const res = await API.put(
        `/item_categories/${updateData.id}`,
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
        }
      );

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
  const handleDelete = async (item: ItemCategory) => {
    if (!window.confirm(`Xoá ${item.name}?`)) return;

    try {
      const res = await API.delete(`/item_categories/${item.id}`);

      if (res.status >= 200 && res.status < 300) {
        showAlerp?.(2, "Đã xoá");
        fetchData();
      }
    } catch (err) {
      console.error(err);
      showAlerp?.(1, "Xoá thất bại");
    }
  };

  // ================= RENDER =================
  return (
    <div className="p-4">
      <div className="flex justify-between mb-6">
        <h1 className="text-3xl font-bold">Item Categories</h1>
        <button
          onClick={() => setShowCreate(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg"
        >
          + Add
        </button>
      </div>

      <DynamicTable
        columns={columns}
        data={categories}
        actions={{ edit: handleEdit, delete: handleDelete }}
      />

      {/* CREATE */}
      {showCreate && (
        <FormPopup
          title="Create Category"
          fields={fields}
          values={createData}
          onChange={(n, v) =>
            setCreateData({ ...createData, [n]: v })
          }
          onSubmit={handleCreate}
          onClose={() => setShowCreate(false)}
        />
      )}

      {/* UPDATE */}
      {showUpdate && updateData && (
        <FormPopup
          title="Update Category"
          fields={fields}
          values={updateData}
          onChange={(n, v) =>
            setUpdateData({ ...updateData, [n]: v })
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

export default AdminItemCategoryPage;