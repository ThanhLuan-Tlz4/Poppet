import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import API from "../../api/api";
import PetCard from "../../components/common/PetCart";
import ProductCard from "../../components/common/ProductCard";

interface Pet {
  id: string;
  name: string;
  price: string;
  image_url?: string;
  stock: number;
}

interface Item {
  id: string;
  name: string;
  price: string;
  image_url?: string;
  stock: number;
}

const SearchPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  // 🔥 SUPPORT BOTH q & keyword
  const keyword =
    searchParams.get("q") ||
    searchParams.get("keyword") ||
    "";

  const type = searchParams.get("type") || "all";
  const sort = searchParams.get("sort") || "";
  const page = Number(searchParams.get("page") || 1);

  const [pets, setPets] = useState<Pet[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(false);


  useEffect(() => {
    if (!keyword) return;

    const fetchData = async () => {
      setLoading(true);
      try {
        const res = await API.get(
          `/search?keyword=${keyword}&type=${type}&sort=${sort}&page=${page}&limit=8`
        );

        setPets(res.data.pets || []);
        setItems(res.data.items || []);
      } catch (err) {
        console.error(err);
      }
      setLoading(false);
    };

    fetchData();
  }, [keyword, type, sort, page]);


  const updateQuery = (newParams: any) => {
    setSearchParams({
      q: keyword,
      type,
      sort,
      page: "1",
      ...newParams,
    });
  };

  return (
    <div className="p-4 max-w-7xl mx-auto">
      {/* TITLE */}
      <h2 className="text-2xl font-bold mb-4">
        Kết quả cho: "{keyword}"
      </h2>

      {/* FILTER */}
      <div className="flex gap-3 mb-6 flex-wrap">
        {/* TYPE */}
        <select
          value={type}
          onChange={(e) => updateQuery({ type: e.target.value })}
          className="border p-2 rounded"
        >
          <option value="all">Tất cả</option>
          <option value="pet">Thú cưng</option>
          <option value="item">Sản phẩm</option>
        </select>

        {/* SORT */}
        <select
          value={sort}
          onChange={(e) => updateQuery({ sort: e.target.value })}
          className="border p-2 rounded"
        >
          <option value="">Mặc định</option>
          <option value="price_asc">Giá tăng dần</option>
          <option value="price_desc">Giá giảm dần</option>
        </select>
      </div>

      {/* LOADING */}
      {loading && <p>Đang tìm kiếm...</p>}

      {/* PET */}
      {(type === "all" || type === "pet") && (
        <>
          <h3 className="text-xl font-semibold mb-3">🐶 Thú cưng</h3>

          {pets.length === 0 ? (
            <p>Không có thú cưng</p>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {pets.map((pet) => (
                <PetCard key={pet.id} {...pet} />
              ))}
            </div>
          )}
        </>
      )}

      {/* ITEM */}
      {(type === "all" || type === "item") && (
        <>
          <h3 className="text-xl font-semibold mt-8 mb-3">
            🛒 Sản phẩm
          </h3>

          {items.length === 0 ? (
            <p>Không có sản phẩm</p>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {items.map((item) => (
                <ProductCard key={item.id} {...item} />
              ))}
            </div>
          )}
        </>
      )}

      {/* PAGINATION */}
      <div className="flex justify-center mt-8 gap-2">
        <button
          disabled={page <= 1}
          onClick={() => updateQuery({ page: page - 1 })}
          className="px-4 py-2 border rounded disabled:opacity-50"
        >
          Prev
        </button>

        <span className="px-4 py-2">Trang {page}</span>

        <button
          onClick={() => updateQuery({ page: page + 1 })}
          className="px-4 py-2 border rounded"
        >
          Next
        </button>
      </div>

      {/* EMPTY */}
      {!loading && pets.length === 0 && items.length === 0 && (
        <p className="mt-6 text-center text-gray-500">
          Không tìm thấy kết quả
        </p>
      )}
    </div>
  );
};

export default SearchPage;