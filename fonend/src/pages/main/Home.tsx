import Banner from "../../components/main/Banner";
import PetCategoryBanner from "../../components/main/PetCategoryBanner";
import SlideSection from "../../components/common/SlideSection";
const Home = () => {
  return (
    <main>
      <Banner />
      <PetCategoryBanner />
      <div className="w-full md:w-[80%] mx-auto">
        <SlideSection
          title="Thương Hiệu Boss Thích"
          apiUrl="/brands"
          type={1}
        />

        <SlideSection
          title="Những loại thú cung được ưa chọn"
          apiUrl="/pet_types?limit=20"
          type={1}
        />
         <SlideSection
          title="Những sản phẩm được tinh dùng  "
          apiUrl="/items?limit=20"
          type={2}
        />
      </div>
    </main>
  );
};

export default Home;
