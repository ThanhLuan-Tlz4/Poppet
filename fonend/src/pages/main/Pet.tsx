import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import API from "../../api/api";
import PetCard from "../../components/common/PetCart"
interface Pet {
  id: string;
  name: string;
  price: string;
  pet_type_name: string | null;
  image_url?: string | null;
  is_active: boolean;
  stock: number;
  age?: number;
  gender?: string;
  weight?: string;
  vaccinated?: boolean;
  pet_type_id?: string;
}

interface Option {
  id: string;
  name: string;
}

const PetPage = () => {
  const [pets, setPets] = useState<Pet[]>([]);
  const [loading, setLoading] = useState(false);

  const [petTypes, setPetTypes] = useState<Option[]>([]);
  const [selectedPetType, setSelectedPetType] = useState<string>("");
  const [keyword, setKeyword] = useState<string>("");

  const [sortBy, setSortBy] = useState<string>("created_at");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  const [searchParams, setSearchParams] = useSearchParams();

  const PAGE_LIMIT = 16; // 16 pet/page

  useEffect(() => {
    const fetchPetTypes = async () => {
      try {
        const res = await API.get("/pet_types");
        const data = res.data.data ?? res.data;
        setPetTypes(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error(err);
        setPetTypes([]);
      }
    };
    fetchPetTypes();
  }, []);

  useEffect(() => {
    const petTypeId = searchParams.get("pet_type_id");
    if (petTypeId) setSelectedPetType(petTypeId);
  }, [searchParams]);

  useEffect(() => {
    fetchPets();
  }, [selectedPetType, keyword, sortBy, sortOrder]);

  const fetchPets = async () => {
    try {
      setLoading(true);

      const params: any = {
        page: 1,
        limit: PAGE_LIMIT,
        sort_by: sortBy,
        sort_order: sortOrder,
      };
      if (selectedPetType) params.pet_type_id = selectedPetType;
      if (keyword) params.q = keyword;

      const res = await API.get("/pets", { params });
      const data = res.data.data ?? res.data;
      setPets(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Fetch pets error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchPets();
  };

  return (
    <div className="max-w-[1200px] mx-auto p-4">
      {/* FILTERS */}
      <form
        onSubmit={handleSearch}
        className="flex flex-wrap items-center gap-4 mb-4"
      >
        <input
          type="text"
          placeholder="Tìm thú cưng..."
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          className="border px-2 py-1 rounded flex-1 min-w-[150px]"
        />
        <select
          value={selectedPetType}
          onChange={(e) => {
            setSelectedPetType(e.target.value);
            setSearchParams((prev) => {
              if (e.target.value) prev.set("pet_type_id", e.target.value);
              else prev.delete("pet_type_id");
              return prev;
            });
          }}
          className="border px-2 py-1 rounded"
        >
          <option value="">Tất cả loại thú cưng</option>
          {petTypes.map((pt) => (
            <option key={pt.id} value={pt.id}>
              {pt.name}
            </option>
          ))}
        </select>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="border px-2 py-1 rounded"
        >
          <option value="created_at">Ngày thêm</option>
          <option value="price">Giá</option>
          <option value="pet_type">Loại thú cưng</option>
        </select>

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

      <h1 className="text-2xl font-semibold mb-4">
        {keyword
          ? `Kết quả tìm kiếm: "${keyword}"`
          : selectedPetType
          ? `Thú cưng theo loại`
          : "Tất cả thú cưng"}
      </h1>

      {loading && <p className="text-center text-gray-500">Đang tải...</p>}
      {!loading && pets.length === 0 && (
        <p className="text-center text-gray-500">Không có thú cưng nào</p>
      )}

      {/* GRID: 4 pet/1 row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        {pets.map((pet) => (
          <PetCard
            key={pet.id}
            id={pet.id}
            name={pet.name}
            pet_type_name={pet.pet_type_name}
            image_url={pet.image_url}
            price={pet.price}
            is_active={pet.is_active}
            stock={pet.stock}
            age={pet.age}
            gender={pet.gender}
            weight={pet.weight}
            vaccinated={pet.vaccinated}
          />
        ))}
      </div>
    </div>
  );
};

export default PetPage;