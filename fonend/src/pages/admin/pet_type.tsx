import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import DynamicTable from "../../components/common/DynamicTable";
import FormPopup from "../../components/common/PopupForm";
import { useAlerp } from "../../components/common/AlerpProvider";
import { toFormData } from "../../helper/toForm";
import API from "../../api/api";

import type { Column } from "../../components/common/DynamicTable";

const AdminPetTypePage = () => {
  interface PetType {
    id: string;
    name: string;
    description: string;
    characteristics: string;
    avatar_url: string;
    category_id: string;
    category_name?: string;
    created_at: string;
  }

  interface Category {
    id: string;
    name: string;
  }

  const { showAlerp } = useAlerp();

  const [petTypes, setPetTypes] = useState<PetType[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [totalPages, setTotalPages] = useState(1);

  // ✅ URL pagination giống User
  const [searchParams, setSearchParams] = useSearchParams();
  const page = Number(searchParams.get("page")) || 1;
  const pageSize = 5;

  // ================= CREATE =================
  const [createData, setCreateData] = useState({
    name: "",
    description: "",
    characteristics: "",
    category_id: "",
    media: null as any,
  });

  const [showCreatePopup, setShowCreatePopup] = useState(false);

  // ================= UPDATE =================
  const [updateData, setUpdateData] = useState<any>(null);
  const [showUpdatePopup, setShowUpdatePopup] = useState(false);

  // ================= FETCH =================
  const fetchData = async (pageNumber = 1) => {
    try {
      const [petRes, cateRes] = await Promise.all([
        API.get(`/pet_types?page=${pageNumber}&limit=${pageSize}`),
        API.get("/categories"),
      ]);

      const cateMap = cateRes.data.reduce((acc: any, c: Category) => {
        acc[c.id] = c.name;
        return acc;
      }, {});

      const data = petRes.data.data.map((p: PetType) => ({
        ...p,
        category_name: cateMap[p.category_id] || "Unknown",
      }));

      setPetTypes(data);
      setCategories(cateRes.data);
      setTotalPages(petRes.data.pagination.totalPages);
    } catch (err) {
      console.error(err);
      showAlerp?.(1, "Fetch thất bại");
    }
  };

  useEffect(() => {
    fetchData(page);
  }, [page]);

  useEffect(() => {
    if (!searchParams.get("page")) {
      setSearchParams({ page: "1" });
    }
  }, []);

  // ================= TABLE =================
  const columns: Column<PetType>[] = [
    { key: "id", label: "ID", hidden: true },
    {
      key: "avatar_url",
      label: "Avatar",
      render: (v) =>
        v ? (
          <img src={v} className="w-10 h-10 rounded-full object-cover" />
        ) : (
          <div className="w-10 h-10 bg-gray-200 rounded-full" />
        ),
    },
    { key: "name", label: "Name" },
    { key: "description", label: "Description" },
    { key: "characteristics", label: "Characteristics" },
    { key: "category_name", label: "Category" },
  ];

  // ================= FORM =================
  const fieldsCreate = [
    { name: "name", label: "Name", type: "text" },
    { name: "description", label: "Description", type: "textarea" },
    { name: "characteristics", label: "Characteristics", type: "textarea" },
    {
      name: "category_id",
      label: "Category",
      type: "select",
      options: categories.map((c) => ({
        label: c.name,
        value: c.id,
      })),
    },
    {
      name: "media",
      label: "Avatar",
      type: "media",
      multiple: false,
    },
  ];

  const fieldsUpdate = [
    { name: "name", label: "Name", type: "text" },
    { name: "description", label: "Description", type: "textarea" },
    { name: "characteristics", label: "Characteristics", type: "textarea" },
    {
      name: "category_id",
      label: "Category",
      type: "select",
      options: categories.map((c) => ({
        label: c.name,
        value: c.id,
      })),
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
  const handleCreate = async () => {
    try {
      const formData = toFormData(createData);

      const res = await API.post("/pet_types", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (res.status >= 200 && res.status < 300) {
        showAlerp?.(2, "Tạo thành công");

        setCreateData({
          name: "",
          description: "",
          characteristics: "",
          category_id: "",
          media: null,
        });

        await fetchData(page);
        setShowCreatePopup(false);
      }
    } catch (err) {
      console.error(err);
      showAlerp?.(1, "Tạo thất bại");
    }
  };

  // ================= EDIT =================
  const handleEdit = (p: PetType) => {
    setUpdateData({
      ...p,
      media: null,
      preview: p.avatar_url,
    });

    setShowUpdatePopup(true);
  };

  // ================= UPDATE =================
  const handleUpdate = async () => {
    try {
      const formData = toFormData(updateData);

      const res = await API.put(`/pet_types/${updateData.id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (res.status >= 200 && res.status < 300) {
        showAlerp?.(2, "Cập nhật thành công");

        await fetchData(page);
        setShowUpdatePopup(false);
        setUpdateData(null);
      }
    } catch (err) {
      console.error(err);
      showAlerp?.(1, "Cập nhật thất bại");
    }
  };

  // ================= DELETE =================
  const handleDelete = async (p: PetType) => {
    const confirm = window.confirm(`Xoá ${p.name}?`);
    if (!confirm) return;

    try {
      const res = await API.delete(`/pet_types/${p.id}`);

      if (res.status >= 200 && res.status < 300) {
        showAlerp?.(2, "Xoá thành công");

        if (petTypes.length === 1 && page > 1) {
          changePage(page - 1);
        } else {
          await fetchData(page);
        }
      }
    } catch (err) {
      console.error(err);
      showAlerp?.(1, "Xoá thất bại");
    }
  };

  return (
    <div className="p-4">
      <div className="flex justify-between mb-6">
        <h1 className="text-3xl font-bold">Pet Type Management</h1>
        <button
          onClick={() => setShowCreatePopup(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg"
        >
          + Add Type
        </button>
      </div>

      <DynamicTable
        columns={columns}
        data={petTypes}
        pagination={totalPages > 1}
        currentPage={page}
        totalPages={totalPages}
        onPageChange={changePage}
        actions={{
          edit: handleEdit,
          delete: handleDelete,
        }}
      />

      {/* CREATE */}
      {showCreatePopup && (
        <FormPopup
          title="Create Pet Type"
          fields={fieldsCreate}
          values={createData}
          onChange={(n, v) => setCreateData({ ...createData, [n]: v })}
          onSubmit={handleCreate}
          onClose={() => setShowCreatePopup(false)}
        />
      )}

      {/* UPDATE */}
      {showUpdatePopup && updateData && (
        <FormPopup
          title="Update Pet Type"
          fields={fieldsUpdate}
          values={updateData}
          onChange={(n, v) => {
            setUpdateData((prev: any) => {
              const newData = { ...prev, [n]: v };
              console.log("newData", newData);
              return newData;
            });
          }}
          onSubmit={handleUpdate}
          onClose={() => {
            setShowUpdatePopup(false);
            setUpdateData(null);
          }}
        />
      )}
    </div>
  );
};

export default AdminPetTypePage;
