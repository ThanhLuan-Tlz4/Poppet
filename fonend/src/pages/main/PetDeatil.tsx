import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../../api/api";
import PetCard from "../../components/common/PetCart";
import { useAlerp } from "../../components/common/AlerpProvider";

interface Pet {
  id: string;
  name: string;
  price: string;
  pet_type_name?: string;
  pet_type_id?: string;
  image_url?: string;
  is_active: boolean;
  stock: number;
  age?: number;
  gender?: string;
  weight?: string;
  vaccinated?: boolean;
}

const PetDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const {showAlerp} = useAlerp();

  const [pet, setPet] = useState<Pet | null>(null);
  const [relatedPets, setRelatedPets] = useState<Pet[]>([]);
  const [loading, setLoading] = useState(false);

  const [showModal, setShowModal] = useState(false);
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");

  // format tiền VND
  const formatPrice = (price: string | number) =>
    new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(Number(price));

  // load data
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        const res = await API.get(`/pets/${id}`);
        const data = res.data.data ?? res.data;
        setPet(data);

        if (data.pet_type_id) {
          const related = await API.get("/pets", {
            params: { pet_type_id: data.pet_type_id, limit: 4 },
          });
          setRelatedPets(related.data.data ?? []);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  // mua ngay
  const handleBuy = async () => {
    if (!address || !phone) {
      showAlerp(1,"Nhập đầy đủ thông tin!");
      return;
    }

    try {
      await API.post("/orders/direct", {
        pet_id: pet?.id,
        quantity: 1,
        shipping_address: address,
        phone,
      });

      showAlerp(2,"Đặt hàng thành công!");
      setShowModal(false);
    } catch (err) {
      console.error(err);
      showAlerp(1,"Lỗi đặt hàng!");
    }
  };

  if (loading) return <p className="text-center">Loading...</p>;
  if (!pet) return <p className="text-center">Not found</p>;

  return (
    <div className="max-w-[1100px] mx-auto p-4">
      {/* ===== MAIN ===== */}
      <div className="grid md:grid-cols-2 gap-6 bg-white p-4 rounded-xl shadow">
        
        {/* IMAGE */}
        <img
          src={pet.image_url}
          alt={pet.name}
          className="w-full h-[400px] object-cover rounded-xl"
        />

        {/* INFO */}
        <div>
          <h1 className="text-3xl font-bold">{pet.name}</h1>
          <p className="text-gray-500">{pet.pet_type_name}</p>

          <p className="text-red-500 text-2xl font-bold mt-2">
            {formatPrice(pet.price)}
          </p>

          <div className="mt-4 space-y-1 text-sm">
            <p>Giới tính: {pet.gender}</p>
            <p>Tuổi: {pet.age} năm</p>
            <p>Cân nặng: {pet.weight} kg</p>
            <p>
              Tiêm chủng: {pet.vaccinated ? "Đã tiêm" : "Chưa tiêm"}
            </p>
            <p>Tồn kho: {pet.stock}</p>
          </div>

          <button
            onClick={() => setShowModal(true)}
            disabled={!pet.is_active || pet.stock === 0}
            className="mt-6 w-full bg-red-500 text-white py-3 rounded-xl hover:bg-red-600 disabled:bg-gray-400"
          >
            Mua ngay
          </button>
        </div>
      </div>

      {/* ===== RELATED ===== */}
      {relatedPets.length > 0 && (
        <div className="mt-8">
          <h2 className="text-xl font-semibold mb-4">
            Thú cưng cùng loại
          </h2>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {relatedPets.map((p) => (
              <div
                key={p.id}
                onClick={() => navigate(`/pets/${p.id}`)}
                className="cursor-pointer"
              >
                <PetCard {...p} />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ===== MODAL ===== */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center">
          <div className="bg-white p-6 rounded-xl w-[400px]">
            <h2 className="text-lg font-semibold mb-4">
              Nhập thông tin
            </h2>

            <input
              placeholder="Địa chỉ"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="border w-full mb-3 px-2 py-2 rounded"
            />

            <input
              placeholder="Số điện thoại"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="border w-full mb-3 px-2 py-2 rounded"
            />

            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowModal(false)}
                className="border px-3 py-1 rounded"
              >
                Hủy
              </button>
              <button
                onClick={handleBuy}
                className="bg-blue-500 text-white px-4 py-1 rounded"
              >
                Mua
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PetDetailPage;