import banner from "../../assets/banner.jpg";

const categories = [
  { name: "Cún", icon: "🐶" },
  { name: "Mèo", icon: "🐱" },
  { name: "Sản Phẩm", icon: "📦" },
  { name: "Mèo Con", icon: "🐈" },
];

const PetCategoryBanner = () => {
  return (
    <div className="px-4 md:px-8 py-4 bg-gray-100">
      {/* TITLE */}
      <h2 className="text-xl md:text-2xl font-bold mb-4">
        Mua sắm theo giống thú cưng
      </h2>

      {/* CATEGORY */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
        {categories.map((c, index) => (
          <div
            key={index}
            className="
              flex items-center justify-center gap-3
              bg-blue-600 hover:bg-blue-700
              text-white font-bold text-lg md:text-xl
              rounded-lg py-4
              cursor-pointer
              transition-all duration-200
              hover:scale-105
            "
          >
            <span className="text-2xl">{c.icon}</span>
            {c.name}
          </div>
        ))}
      </div>

      {/* BANNER */}
      <div className="w-full overflow-hidden rounded-lg shadow-md">
        <img
          src={banner}
          alt="banner"
          className="w-full h-[180px] md:h-[300px] object-cover"
        />
      </div>
    </div>
  );
};

export default PetCategoryBanner;