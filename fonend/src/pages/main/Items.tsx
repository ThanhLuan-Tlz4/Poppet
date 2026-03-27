import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import API from "../../api/api";
import ProductCard from "../../components/common/ProductCard";

interface Media {
  media_url: string;
  is_main: boolean;
}

interface Item {
  id: string;
  name: string;
  price: string;
  discount_percent: string;
  brand_name: string | null;
  is_active: boolean;
  stock: number;
  image_url?: string | null;
  media?: Media[];
  category_name?: string;
  item_category_name?: string;
}

interface Option {
  id: string;
  name: string;
}

const ItemPage = () => {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(false);

  const [categories, setCategories] = useState<Option[]>([]);
  const [brands, setBrands] = useState<Option[]>([]);

  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [selectedBrand, setSelectedBrand] = useState<string>("");
  const [keyword, setKeyword] = useState<string>("");

  const [sortBy, setSortBy] = useState<string>("created_at");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  const [page, setPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);

  const [searchParams] = useSearchParams();

  // 🔹 Lấy giá trị từ URL khi mount
  useEffect(() => {
    const brandId = searchParams.get("brand_id");
    const categoryId = searchParams.get("category_id");
    const q = searchParams.get("q");

    if (brandId) setSelectedBrand(brandId);
    if (categoryId) setSelectedCategory(categoryId);
    if (q) setKeyword(q);
  }, [searchParams]);

  // 🔹 Fetch categories & brands
  useEffect(() => {
    const fetchFilters = async () => {
      try {
        const catRes = await API.get("/categories");
        setCategories(catRes.data.data ?? catRes.data ?? []);

        const brandRes = await API.get("/brands");
        setBrands(brandRes.data.data ?? brandRes.data ?? []);
      } catch (err) {
        console.error(err);
      }
    };
    fetchFilters();
  }, []);

  // Reset page khi filter/sort/keyword thay đổi
  useEffect(() => {
    setPage(1);
  }, [selectedCategory, selectedBrand, keyword, sortBy, sortOrder]);

  // Fetch items khi filter/sort/page thay đổi
  useEffect(() => {
    fetchItems();
  }, [selectedCategory, selectedBrand, keyword, sortBy, sortOrder, page]);

  const fetchItems = async () => {
    try {
      setLoading(true);
      const params: any = { page, limit: 16 };

      if (selectedCategory) params.category_id = selectedCategory;
      if (selectedBrand) params.brand_id = selectedBrand;
      if (keyword) params.q = keyword;
      if (sortBy) params.sort_by = sortBy;
      if (sortOrder) params.sort_order = sortOrder;

      const res = await API.get("/items", { params });
      const data = res.data.data ?? [];
      setItems(Array.isArray(data) ? data : []);
      setTotalPages(res.data.pagination?.totalPages || 1);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchItems();
  };

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) setPage(newPage);
  };

  return (
    <div className="max-w-[1200px] mx-auto p-4">
      {/* FILTERS */}
      <form
        onSubmit={handleSearch}
        className="flex flex-wrap items-center gap-4 mb-4"
      >
        {/* Keyword search */}
        <input
          type="text"
          placeholder="Tìm sản phẩm..."
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          className="border px-2 py-1 rounded flex-1 min-w-[150px]"
        />

        {/* Category select */}
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="border px-2 py-1 rounded"
        >
          <option value="">Tất cả danh mục</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        {/* Brand select */}
        <select
          value={selectedBrand}
          onChange={(e) => setSelectedBrand(e.target.value)}
          className="border px-2 py-1 rounded"
        >
          <option value="">Tất cả thương hiệu</option>
          {brands.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
        </select>

        {/* Sort */}
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="border px-2 py-1 rounded"
        >
          <option value="created_at">Ngày thêm</option>
          <option value="price">Giá</option>
        </select>

        {/* Sort order */}
        <select
          value={sortOrder}
          onChange={(e) => setSortOrder(e.target.value as "asc" | "desc")}
          className="border px-2 py-1 rounded"
        >
          <option value="desc">Giảm dần</option>
          <option value="asc">Tăng dần</option>
        </select>

        <button
          type="submit"
          className="bg-blue-500 text-white px-4 py-1 rounded hover:bg-blue-600"
        >
          Tìm
        </button>
      </form>

      {/* TITLE */}
      <h1 className="text-2xl font-semibold mb-4">
        {keyword
          ? `Kết quả tìm kiếm: "${keyword}"`
          : selectedCategory
          ? "Sản phẩm theo danh mục"
          : selectedBrand
          ? "Sản phẩm theo thương hiệu"
          : "Tất cả sản phẩm"}
      </h1>

      {/* LOADING */}
      {loading && <p className="text-center text-gray-500">Đang tải...</p>}

      {/* EMPTY */}
      {!loading && items.length === 0 && (
        <p className="text-center text-gray-500">Không có sản phẩm nào</p>
      )}

      {/* GRID */}
      <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-4">
        {items.map((item) => (
          <ProductCard
            key={item.id}
            id={item.id}
            name={item.name}
            brand_name={item.brand_name}
            image_url={item.image_url}
            price={item.price}
            discount_percent={item.discount_percent}
            is_active={item.is_active}
            stock={item.stock}
            media={item.media}
          />
        ))}
      </div>

      {/* PAGINATION */}
      <div className="flex justify-center mt-6 gap-2">
        <button
          onClick={() => handlePageChange(page - 1)}
          disabled={page === 1}
          className="px-3 py-1 border rounded disabled:opacity-50"
        >
          Prev
        </button>
        {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
          <button
            key={p}
            onClick={() => handlePageChange(p)}
            className={`px-3 py-1 border rounded ${
              page === p ? "bg-blue-500 text-white" : ""
            }`}
          >
            {p}
          </button>
        ))}
        <button
          onClick={() => handlePageChange(page + 1)}
          disabled={page === totalPages}
          className="px-3 py-1 border rounded disabled:opacity-50"
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default ItemPage;