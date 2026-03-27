import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../../../api/api";

type Pet = {
  id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  category_name?: string;
  pet_type_name?: string;
  is_active: boolean;
  image_url: string;
  images?: string[];
  weight?: number;
  age?: number;
  gender?: string;
  vaccinated?: boolean;
  created_at: string;
};

export default function PetDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [pet, setPet] = useState<Pet | null>(null);

  const fetchPet = async () => {
    try {
      const res = await API.get(`/pets/${id}`);
      // Nếu API trả về price/weight dưới dạng string, convert sang number
      const data = {
        ...res.data,
        price: Number(res.data.price),
        weight: res.data.weight ? Number(res.data.weight) : undefined,
        images: res.data.images || (res.data.image_url ? [res.data.image_url] : []),
      };
      setPet(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchPet();
  }, [id]);

  if (!pet) return <div className="p-4">Loading...</div>;

  return (
    <div className="p-6 max-w-xl mx-auto bg-white shadow rounded-2xl">
      <button
        onClick={() => navigate(-1)}
        className="mb-4 text-sm text-gray-500 hover:underline"
      >
        ← Back
      </button>

      <div className="flex flex-col items-center gap-4">
        {/* Avatar chính */}
        <img
          src={pet.image_url}
          className="w-28 h-28 rounded-full object-cover"
        />

        <h2 className="text-2xl font-bold">{pet.name}</h2>

        {/* Thông tin cơ bản */}
        <div className="w-full mt-4 space-y-2 text-sm">
          <p><b>ID:</b> {pet.id}</p>
          <p><b>Category:</b> {pet.category_name || "Unknown"}</p>
          <p><b>Pet Type:</b> {pet.pet_type_name || "Unknown"}</p>
          <p><b>Description:</b> {pet.description}</p>
          <p><b>Price:</b> ${pet.price.toFixed(2)}</p>
          <p><b>Stock:</b> {pet.stock}</p>
          <p><b>Weight:</b> {pet.weight ?? "-"} kg</p>
          <p><b>Age:</b> {pet.age ?? "-"} years</p>
          <p><b>Gender:</b> {pet.gender ?? "-"}</p>
          <p>
            <b>Vaccinated:</b> {pet.vaccinated ? "Yes" : "No"}
          </p>
          <p>
            <b>Status:</b>{" "}
            <span
              className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold ${
                pet.is_active
                  ? "bg-green-100 text-green-800 ring-1 ring-green-200"
                  : "bg-gray-100 text-gray-800 ring-1 ring-gray-300"
              }`}
            >
              {pet.is_active ? "Active" : "Inactive"}
            </span>
          </p>
          <p><b>Created:</b> {new Date(pet.created_at).toLocaleString()}</p>
        </div>

        {/* Hiển thị các ảnh phụ */}
         {pet.images && pet.images.length > 0 && (
          <div className="w-full mt-4">
            <b>Images:</b>
            <div className="mt-2 grid grid-cols-3 gap-3">
              {pet.images.map((img, idx) => (
                <img
                  key={idx}
                  src={img}
                  alt={`pet-${idx}`}
                  className="w-full h-24 object-cover rounded-lg border hover:scale-105 transition"
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}