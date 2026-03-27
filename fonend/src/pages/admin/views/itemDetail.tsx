import { useLocation, useNavigate } from "react-router-dom";

type Item = {
  id: string;
  name: string;
  description: string;
  price: number;
  stock: number;

  category_name?: string;
  item_category_name?: string;
  brand_name?: string;

  is_active: boolean;
  image_url?: string;
  images?: string[];
  created_at: string;
};

export default function ItemDetailPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const item = location.state?.item as Item | undefined;

  // ❗ fallback nếu reload (không có state)
  if (!item) {
    return (
      <div className="p-6">
        <p>Không có dữ liệu item 😢</p>
        <button
          onClick={() => navigate(-1)}
          className="mt-3 text-blue-500 underline"
        >
          ← Quay lại
        </button>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-xl mx-auto bg-white shadow rounded-2xl">
      <button
        onClick={() => navigate(-1)}
        className="mb-4 text-sm text-gray-500 hover:underline"
      >
        ← Back
      </button>

      <div className="flex flex-col items-center gap-4">
        {item.image_url && (
          <img
            src={item.image_url}
            className="w-32 h-32 object-cover rounded-xl border shadow"
          />
        )}

        <h2 className="text-2xl font-bold text-center">{item.name}</h2>

        <div className="w-full mt-2 space-y-2 text-sm">
          <p><b>ID:</b> {item.id}</p>
          <p><b>Description:</b> {item.description || "-"}</p>
          <p><b>Price:</b> {item.price.toLocaleString()} VND</p>
          <p><b>Stock:</b> {item.stock}</p>

          <p><b>Category:</b> {item.category_name || "Unknown"}</p>
          <p><b>Item Type:</b> {item.item_category_name || "Unknown"}</p>
          <p><b>Brand:</b> {item.brand_name || "Unknown"}</p>

          <p>
            <b>Status:</b>{" "}
            <span
              className={`px-3 py-1 rounded-full text-sm ${
                item.is_active
                  ? "bg-green-100 text-green-700"
                  : "bg-gray-100 text-gray-600"
              }`}
            >
              {item.is_active ? "Active" : "Inactive"}
            </span>
          </p>

          <p>
            <b>Created:</b>{" "}
            {new Date(item.created_at).toLocaleString()}
          </p>
        </div>

        {item.images && item.images.length > 0 && (
          <div className="w-full mt-4">
            <b>Images:</b>
            <div className="grid grid-cols-3 gap-3 mt-2">
              {item.images.map((img, i) => (
                <img
                  key={i}
                  src={img}
                  className="w-full h-24 object-cover rounded-lg"
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}