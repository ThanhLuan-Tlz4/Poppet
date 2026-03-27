import { useState, useEffect } from "react";
import DynamicTable from "../../components/common/DynamicTable";
import FormPopup from "../../components/common/PopupForm";
import { useAlerp } from "../../components/common/AlerpProvider";
import API from "../../api/api";
import { PlusCircle } from "lucide-react";

import type { Column } from "../../components/common/DynamicTable";

const AdminCategoryPage = () => {
  interface Category {
    id: string;
    name: string;
    description: string;
    created_at: string;
  }

  const { showAlerp } = useAlerp();

  const [categories, setCategories] = useState<Category[]>([]);

  // CREATE
  const [createData, setCreateData] = useState({
    name: "",
    description: "",
  });
  const [showCreate, setShowCreate] = useState(false);

  // UPDATE
  const [updateData, setUpdateData] = useState<any>(null);
  const [showUpdate, setShowUpdate] = useState(false);

  // ================= FETCH =================
  const fetchCategories = async () => {
    try {
      const res = await API.get("/categories");
      setCategories(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  // ================= TABLE =================
  const columns: Column<Category>[] = [
    { key: "id", label: "ID", hidden: true },
    { key: "name", label: "Name" },
    { key: "description", label: "Description" },
  ];

  // ================= FORM =================
  const fields = [
    { name: "name", label: "Name", type: "text" },
    { name: "description", label: "Description", type: "textarea" },
  ];

  // ================= CREATE =================
  const handleCreate = async () => {
    try {
      const res = await API.post("/categories", createData);

      if (res.status >= 200 && res.status < 300) {
        showAlerp?.(2, "Tạo category thành công");

        setCreateData({ name: "", description: "" });
        setShowCreate(false);
        fetchCategories();
      }
    } catch (err) {
      console.error(err);
      showAlerp?.(1, "Tạo category thất bại");
    }
  };

  // ================= EDIT =================
  const handleEdit = (cate: Category) => {
    setUpdateData({
      id: cate.id,
      name: cate.name,
      description: cate.description,
    });
    setShowUpdate(true);
  };

  const handleUpdate = async () => {
    try {
      const res = await API.put(`/categories/${updateData.id}`, updateData);

      if (res.status >= 200 && res.status < 300) {
        showAlerp?.(2, "Cập nhật thành công");

        setShowUpdate(false);
        setUpdateData(null);
        fetchCategories();
      }
    } catch (err) {
      console.error(err);
      showAlerp?.(1, "Cập nhật thất bại");
    }
  };

  // ================= DELETE =================
  const handleDelete = async (cate: Category) => {
    const confirm = window.confirm(`Xoá category ${cate.name}?`);
    if (!confirm) return;

    try {
      const res = await API.delete(`/categories/${cate.id}`);

      if (res.status >= 200 && res.status < 300) {
        showAlerp?.(2, "Xoá thành công");
        fetchCategories();
      }
    } catch (err) {
      console.error(err);
      showAlerp?.(1, "Xoá thất bại");
    }
  };

  return (
    <div className="p-4">
      {/* BUTTON CREATE */}
       <div className="flex justify-between mb-6">
        <h1 className="text-3xl font-bold">Categories Management</h1>
        <button onClick={() => setShowCreate(true)} className="bg-blue-600 text-white px-4 py-2 rounded-lg">
          + Add Categories
        </button>
      </div>

      {/* TABLE */}
      <DynamicTable
        columns={columns}
        data={categories}
        actions={{
          edit: handleEdit,
          delete: handleDelete,
        }}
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

export default AdminCategoryPage;