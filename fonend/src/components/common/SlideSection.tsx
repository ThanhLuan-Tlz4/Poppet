import { useEffect, useState, useRef } from "react";
import SmallCard from "./SmallCard";
import ProductCard from "./ProductCard";
import API from "../../api/api";

interface SlideSectionProps {
  title?: string;
  apiUrl: string;
  type: 1 | 2;
}

const SlideSection = ({ title, apiUrl, type }: SlideSectionProps) => {
  const [data, setData] = useState<any[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchData();
  }, [apiUrl]);

  const fetchData = async () => {
    try {
      const res = await API.get(apiUrl);
      const result = res.data?.data ?? res.data;

      if (Array.isArray(result)) {
        setData(result);
      } else {
        console.error("API không trả array:", res.data);
        setData([]);
      }
    } catch (err) {
      console.error(err);
      setData([]);
    }
  };

  const scroll = (direction: "left" | "right") => {
    if (!scrollRef.current) return;

    const scrollAmount = type === 1 ? 200 : 320; // 🔥 tăng cho card to

    scrollRef.current.scrollBy({
      left: direction === "left" ? -scrollAmount : scrollAmount,
      behavior: "smooth",
    });
  };

  return (
    <div className="w-full my-8">
      {/* Header */}
      {title && (
        <div className="flex justify-between items-center mb-4 px-2">
          <h2 className="text-2xl font-semibold">{title}</h2>
          <span className="text-sm text-blue-500 cursor-pointer hover:underline">
            Xem tất cả
          </span>
        </div>
      )}

      <div className="relative">
        {/* Left Button */}
        <button
          onClick={() => scroll("left")}
          className="absolute left-2 top-1/2 -translate-y-1/2 z-10 
                     bg-white shadow-lg rounded-full w-10 h-10 
                     hover:scale-110 transition"
        >
          {"<"}
        </button>

        {/* Scroll Container */}
        <div
          ref={scrollRef}
          className="
            flex gap-6 overflow-x-auto px-8
            scroll-smooth
            snap-x snap-mandatory
            scrollbar-hide
          "
        >
          {data.map((item, index) => (
            <div
              key={index}
              className={`
                flex-shrink-0 snap-start
                ${
                  type === 1
                    ? "w-[120px] sm:w-[140px] md:w-[160px]"
                    : "min-w-[260px] sm:min-w-[280px] lg:min-w-[300px]"
                }
              `}
            >
              {type === 1 ? (
                <SmallCard
                  name={item.name}
                  avatar_url={item.avatar_url}
                />
              ) : (
                <ProductCard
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
              )}
            </div>
          ))}
        </div>

        {/* Right Button */}
        <button
          onClick={() => scroll("right")}
          className="absolute right-2 top-1/2 -translate-y-1/2 z-10 
                     bg-white shadow-lg rounded-full w-10 h-10 
                     hover:scale-110 transition"
        >
          {">"}
        </button>

        {/* Hint */}
        <p className="text-xs text-gray-400 text-center mt-3">
          ← Kéo hoặc vuốt để xem thêm →
        </p>
      </div>
    </div>
  );
};

export default SlideSection;