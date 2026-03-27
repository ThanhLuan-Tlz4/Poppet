import React from "react";
import { useNavigate } from "react-router-dom";

interface Media {
  media_url: string;
  is_main: boolean;
}

interface ProductCardProps {
  id: string;
  name: string;
  brand_name?: string | null;
  image_url?: string | null;
  price: number | string;
  discount_percent?: number | string;
  is_active?: boolean;
  stock?: number;
  media?: Media[];
  onAddToCart?: () => void;
}

const getFinalPrice = (price: number, discount: number) => {
  return price - (price * discount) / 100;
};

const formatPrice = (price: number) => {
  return price.toLocaleString("vi-VN") + "đ";
};

const ProductCard = ({
  id,
  name,
  brand_name,
  image_url,
  price,
  discount_percent = 0,
  is_active = true,
  stock = 0,
  media,
  onAddToCart,
}: ProductCardProps) => {
  const navigate = useNavigate();

  const priceNumber = Number(price);
  const discount = Number(discount_percent);
  const discountInt = Math.round(discount);

  const isOutOfStock = stock <= 0;

  const productImage =
    image_url ||
    media?.find((m) => m.is_main)?.media_url ||
    media?.[0]?.media_url ||
    "https://via.placeholder.com/150";

  const finalPrice =
    discount > 0 ? getFinalPrice(priceNumber, discount) : priceNumber;

  return (
    <div
      onClick={() => navigate(`/item/${id}`)}
      className={`
    relative cursor-pointer
    w-full min-w-[260px] sm:min-w-[280px] lg:min-w-[300px]
    bg-white rounded-2xl p-5
    transition-all duration-300
    hover:scale-[1.04] hover:shadow-2xl
    ${!is_active || isOutOfStock ? "opacity-60 grayscale" : ""}
  `}
    >
      {/* 🔥 Badge */}
      {isOutOfStock ? (
        <div className="absolute top-2 right-2 bg-gray-800 text-white text-xs px-2 py-1 rounded">
          Hết hàng
        </div>
      ) : discount > 0 ? (
        <div className="absolute top-2 right-2 bg-red-500 text-white text-xs px-2 py-1 rounded">
          -{discountInt}%
        </div>
      ) : null}

      {/* Image */}
      <div className="w-full h-[160px] flex items-center justify-center mb-2">
        <img src={productImage} alt={name} className="h-full object-contain" />
      </div>

      {/* Brand */}
      <p className="text-blue-600 text-xs font-semibold">
        {brand_name || "No Brand"}
      </p>

      {/* Name */}
      <p className="text-sm text-gray-800 line-clamp-2 min-h-[40px]">{name}</p>

      {/* Price */}
      <div className="mt-1">
        {discount > 0 ? (
          <>
            <p className="text-xs text-gray-400 line-through">
              {formatPrice(priceNumber)}
            </p>
            <p className="text-red-500 font-semibold">
              {formatPrice(finalPrice)}
            </p>
          </>
        ) : (
          <p className="text-black font-semibold">{formatPrice(priceNumber)}</p>
        )}
      </div>
    </div>
  );
};

export default ProductCard;
