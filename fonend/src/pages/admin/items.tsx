import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import DynamicTable from "../../components/common/DynamicTable";
import FormPopup from "../../components/common/PopupForm";
import { useAlerp } from "../../components/common/AlerpProvider";
import { toFormData } from "../../helper/toForm";
import API from "../../api/api";

import type { Column } from "../../components/common/DynamicTable";

const AdminItemPage = () => {
  interface Item {
    id: string;
    name: string;
    description: string;
    price: number;
    stock: number;
    discount_percent: number;
    category_id: string;
    item_categories_id: string;
    brand_id: string;
    is_active: boolean;
    image_url: string;
    created_at: string;

    category_name?: string;
    brand_name?: string;
    item_category_name?: string;
    images?: string[];
    media?: any[];
  }

  interface Category { id: string; name: string; }
  interface ItemCategory { id: string; name: string; }
  interface Brand { id: string; name: string; }

  const { showAlerp } = useAlerp();
  const navigate = useNavigate();

  const [items, setItems] = useState<Item[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [itemCategories, setItemCategories] = useState<ItemCategory[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [totalPages, setTotalPages] = useState(1);

  const [searchParams, setSearchParams] = useSearchParams();
  const page = Number(searchParams.get("page")) || 1;
  const pageSize = 5;

  // ================= CREATE =================
  const [createData, setCreateData] = useState<any>({
    name: "",
    description: "",
    price: 0,
    stock: 0,
    discount_percent: 0,
    category_id: "",
    item_categories_id: "",
    brand_id: "",
    is_active: true,
    image_url: null,
    media: null,
  });
  const [showCreate, setShowCreate] = useState(false);

  // ================= UPDATE =================
  const [updateData, setUpdateData] = useState<any>(null);
  const [showUpdate, setShowUpdate] = useState(false);

  // ================= FETCH =================
  const fetchAll = async (pageNumber = 1) => {
    try {
      const [itemRes, cateRes, itemCateRes, brandRes] = await Promise.all([
        API.get(`/items?page=${pageNumber}&limit=${pageSize}`),
        API.get("/categories"),
        API.get("/item_categories"),
        API.get("/brands"),
      ]);

      const itemsArray: Item[] = itemRes.data.data || [];
      const pagination = itemRes.data.pagination;

      setItems(itemsArray);
      setCategories(cateRes.data || []);
      setItemCategories(itemCateRes.data || []);
      setBrands(brandRes.data || []);
      setTotalPages(pagination.totalPages);
    } catch (err) {
      console.error(err);
      showAlerp?.(1, "Fetch items failed");
    }
  };

  useEffect(() => { fetchAll(page); }, [page]);
  useEffect(() => { if (!searchParams.get("page")) setSearchParams({ page: "1" }); }, []);

  const changePage = (newPage: number) => {
    if (newPage < 1 || newPage > totalPages) return;
    setSearchParams({ ...Object.fromEntries(searchParams.entries()), page: newPage.toString() });
  };

  // ================= TABLE =================
  const columns = [
    { key: "id", label: "ID", hidden: true },
    {
      key: "image_url",
      label: "Avatar",
      render: (v: string) =>
        v ? <img src={v} className="w-10 h-10 rounded object-cover" /> : <div className="w-10 h-10 bg-gray-200 rounded" />,
    },
    { key: "name", label: "Name" },
    { key: "price", label: "Price", render: (v: number) => `${v.toLocaleString()} VND` },
    { key: "discount_percent", label: "Discount", render: (v: number) => `${v || 0}%` },
    { key: "stock", label: "Stock" },
    { key: "category_name", label: "Category" },
    { key: "brand_name", label: "Brand" },
    { key: "item_category_name", label: "Item Category" },
    { key: "is_active", label: "Status", render: (v: boolean) => (v ? "Active" : "Inactive") },
  ] satisfies Column<Item>[];

  // ================= FORM =================
  const fields = [
    { name: "name", label: "Name", type: "text" },
    { name: "description", label: "Description", type: "textarea" },
    { name: "price", label: "Price", type: "number" },
    { name: "discount_percent", label: "Discount (%)", type: "number" },
    { name: "stock", label: "Stock", type: "number" },

    {
      name: "category_id",
      label: "Category",
      type: "select",
      options: categories.map(c => ({ label: c.name, value: c.id })),
    },
    {
      name: "item_categories_id",
      label: "Item Category",
      type: "select",
      options: itemCategories.map(ic => ({ label: ic.name, value: ic.id })),
    },
    {
      name: "brand_id",
      label: "Brand",
      type: "select",
      options: brands.map(b => ({ label: b.name, value: b.id })),
    },
    {
      name: "is_active",
      label: "Status",
      type: "select",
      options: [
        { label: "Active", value: true },
        { label: "Inactive", value: false },
      ],
    },
    { name: "image_url", label: "Avatar", type: "media", multiple: false },
    { name: "media", label: "Images", type: "media", multiple: true },
  ];

  // ================= CREATE =================
  const handleCreate = async () => {
    try {
      const formData = toFormData(createData);
      const res = await API.post("/items", formData, { headers: { "Content-Type": "multipart/form-data" } });
      if (res.status >= 200 && res.status < 300) {
        showAlerp?.(2, "Create item success");
        setCreateData({ name: "", description: "", price: 0, stock: 0, discount_percent: 0, category_id: "", item_categories_id: "", brand_id: "", is_active: true, image_url: null, media: null });
        setShowCreate(false);
        fetchAll(page);
      }
    } catch (err) {
      console.error(err);
      showAlerp?.(1, "Create failed");
    }
  };

  // ================= EDIT =================
  const handleEdit = (item: Item) => {
    setUpdateData({ ...item, media: item.images || [] });
    setShowUpdate(true);
  };

  // ================= UPDATE =================
  const handleUpdate = async () => {
    try {
      const formData = toFormData(updateData);
      const res = await API.put(`/items/${updateData.id}`, formData, { headers: { "Content-Type": "multipart/form-data" } });
      if (res.status >= 200 && res.status < 300) {
        showAlerp?.(2, "Update success");
        fetchAll(page);
        setShowUpdate(false);
        setUpdateData(null);
      }
    } catch (err) {
      console.error(err);
      showAlerp?.(1, "Update failed");
    }
  };

  // ================= DELETE =================
  const handleDelete = async (item: Item) => {
    if (!window.confirm(`Delete ${item.name}?`)) return;
    try {
      const res = await API.delete(`/items/${item.id}`);
      if (res.status >= 200 && res.status < 300) {
        showAlerp?.(2, "Delete success");
        if (items.length === 1 && page > 1) changePage(page - 1);
        else fetchAll(page);
      }
    } catch (err) {
      console.error(err);
      showAlerp?.(1, "Delete failed");
    }
  };

  return (
    <div className="p-4">
      <div className="flex justify-between mb-6">
        <h1 className="text-3xl font-bold">Item Management</h1>
        <button onClick={() => setShowCreate(true)} className="bg-blue-600 text-white px-4 py-2 rounded-lg">+ Add Item</button>
      </div>

      <DynamicTable<Item>
        columns={columns}
        data={items}
        canView={true}
        pagination={totalPages > 1}
        currentPage={page}
        totalPages={totalPages}
        onPageChange={changePage}
        actions={{
          view: item => navigate(`/admin/items/${item.id}`, { state: { item } }),
          edit: handleEdit,
          delete: handleDelete,
        }}
      />

      {/* CREATE */}
      {showCreate && <FormPopup title="Create Item" fields={fields} values={createData} onChange={(n, v) => setCreateData({ ...createData, [n]: v })} onSubmit={handleCreate} onClose={() => setShowCreate(false)} />}

      {/* UPDATE */}
      {showUpdate && updateData && <FormPopup title="Update Item" fields={fields} values={updateData} onChange={(n, v) => setUpdateData({ ...updateData, [n]: v })} onSubmit={handleUpdate} onClose={() => { setShowUpdate(false); setUpdateData(null); }} />}
    </div>
  );
};

export default AdminItemPage;