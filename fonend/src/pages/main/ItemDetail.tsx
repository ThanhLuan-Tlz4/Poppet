import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import API from "../../api/api";
import Breadcrumb from "../../components/common/Breadcrumb";
import SlideSection from "../../components/common/SlideSection";
import { useAlerp } from "../../components/common/AlerpProvider";
import { useAuth } from "../../contexts/AuthContext";

interface Media {
  media_url: string;
  is_main: boolean;
}

interface Rating {
  user_name: string;
  rating: number;
  comment: string;
}

interface Item {
  id: string;
  name: string;
  price: string;
  discount_percent: string;
  brand_name: string | null;
  is_active: boolean;
  stock: number;
  description: string | null;
  media: Media[];

  category_id?: string;
  category_name?: string;
}

const getFinalPrice = (price: number, discount: number) => {
  return price - (price * discount) / 100;
};

const formatPrice = (price: number) => {
  return price.toLocaleString("vi-VN") + "đ";
};

const ItemDetail = () => {
  const { id } = useParams();
  const { showAlerp } = useAlerp();
  const {user} = useAuth();

  const [item, setItem] = useState<Item | null>(null);
  const [mainImage, setMainImage] = useState<string>("");

  const [quantity, setQuantity] = useState(1);
  const [ratings, setRatings] = useState<Rating[]>([]);
  const [newRating, setNewRating] = useState(5);
  const [comment, setComment] = useState("");

  const isLoggedIn = !!localStorage.getItem("token");

  useEffect(() => {
    fetchItem();
    fetchRatings();
  }, [id]);

  const fetchItem = async () => {
    try {
      const res = await API.get(`/items/${id}`);
      const data = res.data;

      setItem(data);

      const img =
        data.image_url ||
        data.media?.find((m: Media) => m.is_main)?.media_url ||
        data.media?.[0]?.media_url;

      setMainImage(img);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchRatings = async () => {
    try {
      const res = await API.get(`/items/${id}/ratings`);
      setRatings(res.data || []);
    } catch (err) {
      console.error(err);
    }
  };


  const handleSubmitRating = async () => {
    try {
      await API.post(`/items/${id}/ratings`, {
        rating: newRating,
        comment,
      });

      fetchRatings();
      setComment("");
    } catch (err) {
      console.error(err);
    }
  };

  ////handle add to cart
  const handleAddToCart = async () => {
    if (!user) {
      showAlerp("Vui lòng đăng nhập!", "error");
      return;
    }

    if (!item?.id) {
      showAlerp("Lỗi sản phẩm!", "error");
      return;
    }

    try {
      await API.post("/cart", {
        user_id: user.id,
        item_id: item.id,
        quantity: quantity,
      });

      showAlerp(2, "Đã thêm vào giỏ hàng 🛒", "success"); 
      window.dispatchEvent(new Event("cart_updated"));

      setQuantity(1);
    } catch (err: any) {
      console.error(err);
      showAlerp(1,
        err.response?.data?.message || "Thêm giỏ hàng thất bại",
        "error",
      );
    }
  };

  if (!item) return <p className="text-center mt-10">Đang tải...</p>;

  const price = Number(item.price);
  const discount = Number(item.discount_percent);
  const finalPrice = discount > 0 ? getFinalPrice(price, discount) : price;

  const isOutOfStock = item.stock <= 0;

  return (
    <div className="max-w-[1200px] mx-auto p-4">
      {/* 🔥 BREADCRUMB */}
      <Breadcrumb
        items={[
          { label: "Trang chủ", path: "/" },
          item.category_name
            ? {
                label: item.category_name,
                path: `/category/${item.category_id}`,
              }
            : { label: "Sản phẩm", path: "/items" },
          { label: item.name },
        ]}
      />

      {/* MAIN */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* IMAGE */}
        <div>
          <div className="border rounded-xl p-4 flex justify-center">
            <img src={mainImage} className="h-[300px] object-contain" />
          </div>

          <div className="flex gap-2 mt-3 overflow-x-auto">
            {item.media?.map((m, i) => (
              <img
                key={i}
                src={m.media_url}
                onClick={() => setMainImage(m.media_url)}
                className={`h-16 w-16 object-cover border rounded cursor-pointer
                  ${mainImage === m.media_url ? "border-blue-500" : ""}
                `}
              />
            ))}
          </div>
        </div>

        {/* INFO */}
        <div>
          <h1 className="text-2xl font-semibold">{item.name}</h1>

          <p className="text-blue-600 mt-1">{item.brand_name || "No Brand"}</p>

          {/* PRICE */}
          <div className="mt-3">
            {discount > 0 ? (
              <>
                <p className="text-gray-400 line-through">
                  {formatPrice(price)}
                </p>
                <p className="text-red-500 text-2xl font-bold">
                  {formatPrice(finalPrice)}
                </p>
              </>
            ) : (
              <p className="text-2xl font-bold">{formatPrice(price)}</p>
            )}
          </div>

          {/* STOCK */}
          <p className="mt-2 text-sm">
            {isOutOfStock ? (
              <span className="text-red-500">Hết hàng</span>
            ) : (
              <span className="text-green-600">Còn {item.stock} sản phẩm</span>
            )}
          </p>

          {/* QUANTITY */}
          <div className="flex items-center gap-3 mt-4">
            <button
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="px-3 py-1 border"
            >
              -
            </button>
            <span>{quantity}</span>
            <button
              onClick={() => setQuantity((q) => Math.min(item.stock, q + 1))}
              className="px-3 py-1 border"
            >
              +
            </button>
          </div>

          {/* BUTTON */}
          <button
            onClick={handleAddToCart}
            disabled={isOutOfStock || !item.is_active}
            className={`mt-5 px-6 py-2 rounded-xl text-white ${
              isOutOfStock || !item.is_active
                ? "bg-gray-400"
                : "bg-blue-500 hover:bg-blue-600"
            }`}
          >
            Thêm vào giỏ hàng
          </button>

          {/* DESCRIPTION */}
          <div className="mt-6 text-gray-600">
            {item.description || "Chưa có mô tả"}
          </div>
        </div>
      </div>

      {/* RATING */}
      <div className="mt-10">
        <h2 className="text-xl font-semibold mb-3">Đánh giá</h2>

        {ratings.map((r, i) => (
          <div key={i} className="border-b py-2">
            <p className="font-semibold">{r.user_name}</p>
            <p>⭐ {r.rating}</p>
            <p className="text-sm text-gray-600">{r.comment}</p>
          </div>
        ))}

        {isLoggedIn ? (
          <div className="mt-4">
            <select
              value={newRating}
              onChange={(e) => setNewRating(Number(e.target.value))}
            >
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n} value={n}>
                  {n} sao
                </option>
              ))}
            </select>

            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="w-full border mt-2 p-2"
              placeholder="Nhận xét..."
            />

            <button
              onClick={handleSubmitRating}
              className="mt-2 px-4 py-2 bg-blue-500 text-white rounded"
            >
              Gửi đánh giá
            </button>
          </div>
        ) : (
          <p className="text-gray-500 mt-2">Đăng nhập để đánh giá sản phẩm</p>
        )}
      </div>

      {/* RELATED */}
      <div className="mt-10">
        <SlideSection
          title="Sản phẩm liên quan"
          apiUrl={`/items?category_id=${item.category_id}`} // ✅ FIX
          type={2}
        />
      </div>
    </div>
  );
};

export default ItemDetail;
