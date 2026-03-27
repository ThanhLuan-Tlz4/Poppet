import React from "react";
import { useNavigate } from "react-router-dom";

interface Media {
  media_url: string;
  is_main: boolean;
}

interface PetCardProps {
  id: string;
  name: string;
  pet_type_name?: string | null;
  image_url?: string | null;
  age?: number;
  gender?: string;
  weight?: number | string;
  vaccinated?: boolean;
  price: number | string;
  is_active?: boolean;
  stock?: number;
  media?: Media[];
  onAddToCart?: () => void;
}

const formatPrice = (price: number) => {
  return price.toLocaleString("vi-VN") + "đ";
};

const PetCard = ({
  id,
  name,
  pet_type_name,
  image_url,
  age,
  gender,
  weight,
  vaccinated = false,
  price,
  is_active = true,
  stock = 0,
  media,
  onAddToCart,
}: PetCardProps) => {
  const navigate = useNavigate();

  const priceNumber = Number(price);
  const isOutOfStock = stock <= 0;

  const petImage =
    image_url ||
    media?.find((m) => m.is_main)?.media_url ||
    media?.[0]?.media_url ||
    "https://via.placeholder.com/150";

  return (
    <div
      onClick={() => navigate(`/pet/${id}`)}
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
      ) : null}

      {/* Image */}
      <div className="w-full h-[160px] flex items-center justify-center mb-2">
        <img src={petImage} alt={name} className="h-full object-contain" />
      </div>

      {/* Pet type */}
      <p className="text-blue-600 text-xs font-semibold">
        {pet_type_name || "Không xác định"}
      </p>

      {/* Name */}
      <p className="text-sm text-gray-800 line-clamp-2 min-h-[40px]">{name}</p>

      {/* Extra info */}
      <p className="text-xs text-gray-500 mt-1">
        {age !== undefined && <>Tuổi: {age} tháng</>}
        {age !== undefined && gender && " • "}
        {gender && <>Giới tính: {gender}</>}
        {(age !== undefined || gender) && weight && " • "}
        {weight && <>Cân nặng: {weight} kg</>}
        {vaccinated && " • Đã tiêm phòng"}
      </p>

      {/* Price */}
      <div className="mt-1">
        <p className="text-black font-semibold">{formatPrice(priceNumber)}</p>
      </div>
    </div>
  );
};

export default PetCard;