import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import DynamicTable from "../../components/common/DynamicTable";
import FormPopup from "../../components/common/PopupForm";
import { useAlerp } from "../../components/common/AlerpProvider";
import { toFormData } from "../../helper/toForm";
import API from "../../api/api";  

import type { Column } from "../../components/common/DynamicTable";

const AdminPetPage = () => {
  interface Pet {
    id: string;
    name: string;
    description: string;
    price: number;
    stock: number;
    category_id?: string;
    category_name?: string;
    pet_type_id?: string;
    pet_type_name?: string;
    is_active: boolean;
    image_url: string;
    weight?: number;
    age?: number;
    gender?: string;
    vaccinated?: boolean;

    media?: { id: string; media_url: string }[];
    images?: string[];
  }

  interface Category {
    id: string;
    name: string;
  }

  interface PetType {
    id: string;
    name: string;
  }

  const { showAlerp } = useAlerp();
  const navigate = useNavigate();

  const [pets, setPets] = useState<Pet[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [petTypes, setPetTypes] = useState<PetType[]>([]);
  const [totalPages, setTotalPages] = useState(1);

  const [searchParams, setSearchParams] = useSearchParams();
  const page = Number(searchParams.get("page")) || 1;
  const pageSize = 5;

  // CREATE
  const [createData, setCreateData] = useState<any>({
    name: "",
    description: "",
    price: 0,
    stock: 0,
    category_id: "",
    pet_type_id: "",
    image_url: null,
    media: null,
    weight: undefined,
    age: undefined,
    gender: "",
    vaccinated: false,
  });
  const [showCreate, setShowCreate] = useState(false);

  // UPDATE
  const [updateData, setUpdateData] = useState<any>(null);
  const [showUpdate, setShowUpdate] = useState(false);

  // ================= FETCH =================
  const fetchAll = async (pageNumber = 1) => {
    try {
      const [petRes, cateRes, typeRes] = await Promise.all([
        API.get(`/pets?page=${pageNumber}&limit=${pageSize}`),
        API.get("/categories"),
        API.get("/pet_types"),
      ]);

      const petsArray: Pet[] = petRes.data.data || [];
      const pagination = petRes.data.pagination;
      const categoriesArray: Category[] = cateRes.data || [];
      const petTypesArray: PetType[] = typeRes.data.data || [];

      const cateMap: Record<string, string> = categoriesArray.reduce(
        (acc, c) => ({ ...acc, [c.id]: c.name }),
        {}
      );

      const typeMap: Record<string, string> = petTypesArray.reduce(
        (acc, t) => ({ ...acc, [t.id]: t.name }),
        {}
      );

      const data = petsArray.map((pet) => ({
        ...pet,
        category_name: cateMap[pet.category_id || ""] || "Unknown",
        pet_type_name: typeMap[pet.pet_type_id || ""] || "Unknown",
        images: pet.media?.map((m) => m.media_url) || [],
      }));

      setPets(data);
      setCategories(categoriesArray);
      setPetTypes(petTypesArray);
      setTotalPages(pagination.totalPages);
    } catch (err) {
      console.error(err);
      showAlerp?.(1, "Failed to fetch pets");
    }
  };

  useEffect(() => {
    fetchAll(page);
  }, [page]);

  useEffect(() => {
    if (!searchParams.get("page")) setSearchParams({ page: "1" });
  }, []);

  const changePage = (newPage: number) => {
    if (newPage < 1 || newPage > totalPages) return;
    setSearchParams({
      ...Object.fromEntries(searchParams.entries()),
      page: newPage.toString(),
    });
  };

  // ================= TABLE =================
  const columns: Column<Pet>[] = [
    { key: "id", label: "ID", hidden: true },
    {
      key: "image_url",
      label: "Avatar",
      render: (v) =>
        v ? (
          <img src={v} className="w-10 h-10 rounded-full object-cover" />
        ) : (
          <div className="w-10 h-10 rounded-full bg-gray-200" />
        ),
    },
    { key: "name", label: "Name" },
    { key: "price", label: "Price", render: (v) => `$${v}` },
    { key: "stock", label: "Stock" },
    {
      key: "is_active",
      label: "Status",
      render: (v) => (
        <span
          className={`px-3 py-1 rounded-full text-sm font-medium ${
            v ? "bg-green-100 text-green-700" : "bg-red-100 text-red-600"
          }`}
        >
          {v ? "Active" : "Off"}
        </span>
      ),
    },
    { key: "category_name", label: "Category" },
    { key: "pet_type_name", label: "Pet Type" },
  ];

  // ================= FORM =================
  const fields = [
    { name: "name", label: "Name", type: "text" },
    { name: "description", label: "Description", type: "textarea" },
    { name: "price", label: "Price", type: "number" },
    { name: "stock", label: "Stock", type: "number" },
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
      name: "category_id",
      label: "Category",
      type: "select",
      options: categories.map((c) => ({ label: c.name, value: c.id })),
    },
    {
      name: "pet_type_id",
      label: "Pet Type",
      type: "select",
      options: petTypes.map((t) => ({ label: t.name, value: t.id })),
    },
    { name: "weight", label: "Weight", type: "number" },
    { name: "age", label: "Age", type: "number" },
    { name: "gender", label: "Gender", type: "text" },
    {
      name: "vaccinated",
      label: "Vaccinated",
      type: "select",
      options: [
        { label: "Yes", value: true },
        { label: "No", value: false },
      ],
    },
    { name: "image_url", label: "Avatar", type: "media", multiple: false },
    { name: "media", label: "Images", type: "media", multiple: true },
  ];

  // ================= CREATE =================
  const handleCreate = async () => {
    try {
      const formData = toFormData({
        name: createData.name,
        description: createData.description,
        price: createData.price,
        stock: createData.stock,
        category_id: createData.category_id || null,
        pet_type_id: createData.pet_type_id || null,
        weight: createData.weight,
        age: createData.age,
        gender: createData.gender,
        vaccinated: createData.vaccinated,
        image_url: createData.image_url,
        media: createData.media,
      });

      const res = await API.post("/pets", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (res.status >= 200 && res.status < 300) {
        showAlerp?.(2, "Pet created");

        setCreateData({
          name: "",
          description: "",
          price: 0,
          stock: 0,
          category_id: "",
          pet_type_id: "",
          image_url: null,
          media: null,
        });

        setShowCreate(false);
        fetchAll(page);
      }
    } catch (err) {
      console.error(err);
      showAlerp?.(1, "Create failed");
    }
  };

  // ================= EDIT =================
  const handleEdit = (pet: Pet) => {
    setUpdateData({
      id: pet.id,
      name: pet.name,
      description: pet.description,
      price: pet.price,
      stock: pet.stock,
      is_active: pet.is_active,
      category_id: pet.category_id,
      pet_type_id: pet.pet_type_id,
      weight: pet.weight,
      age: pet.age,
      gender: pet.gender,
      vaccinated: pet.vaccinated,
      image_url: pet.image_url,
      media: pet.images || [],
    });

    setShowUpdate(true);
  };

  // ================= UPDATE =================
  const handleUpdate = async () => {
    try {
      console.log(updateData)
      const formData = toFormData({
        name: updateData.name,
        description: updateData.description,
        price: updateData.price,
        stock: updateData.stock,
        is_active: updateData.is_active,
        category_id: updateData.category_id || null,
        pet_type_id: updateData.pet_type_id || null,
        weight: updateData.weight,
        age: updateData.age,
        gender: updateData.gender,
        vaccinated: updateData.vaccinated,  
        image_url: updateData.image_url,
        media: updateData.media,
      });

      const res = await API.put(`/pets/${updateData.id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (res.status >= 200 && res.status < 300) {
        showAlerp?.(2, "Pet updated");

        setShowUpdate(false);
        setUpdateData(null);
        fetchAll(page);
      }
    } catch (err) {
      console.error(err);
      showAlerp?.(1, "Update failed");
    }
  };

  // ================= DELETE =================
  const handleDelete = async (pet: Pet) => {
    if (!window.confirm(`Delete ${pet.name}?`)) return;

    try {
      const res = await API.delete(`/pets/${pet.id}`);

      if (res.status >= 200 && res.status < 300) {
        showAlerp?.(2, "Pet deleted");

        if (pets.length === 1 && page > 1) changePage(page - 1);
        else fetchAll(page);
      }
    } catch (err) {
      console.error(err);
      showAlerp?.(1, "Delete failed");
    }
  };

  return (
    <div className="p-8">
      <div className="flex justify-between mb-6">
        <h1 className="text-3xl font-bold">Pet Management</h1>
        <button
          onClick={() => setShowCreate(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg"
        >
          + Add Pet
        </button>
      </div>

      <DynamicTable
        columns={columns}
        data={pets}
        pagination={totalPages > 1}
        currentPage={page}
        totalPages={totalPages}
        onPageChange={changePage}
        actions={{
          view: (pet) => navigate(`/admin/pets/${pet.id}`),
          edit: handleEdit,
          delete: handleDelete,
        }}
        canView={true}
      />

      {showCreate && (
        <FormPopup
          title="Create Pet"
          fields={fields}
          values={createData}
          onChange={(name, value) =>
            setCreateData({ ...createData, [name]: value })
          }
          onSubmit={handleCreate}
          onClose={() => setShowCreate(false)}
        />
      )}

      {showUpdate && updateData && (
        <FormPopup
          title="Update Pet"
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

export default AdminPetPage;