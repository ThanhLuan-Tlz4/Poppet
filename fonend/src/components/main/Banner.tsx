import banner from "../../assets/banner.jpg";

import shippingIcon from "../../assets/cate_icon/shipping.png";
import officialIcon from "../../assets/cate_icon/official.png";
import paymentIcon from "../../assets/cate_icon/payment.png";
import supportIcon from "../../assets/cate_icon/support.png";

const Banner = () => {
  const features = [shippingIcon, officialIcon, paymentIcon, supportIcon];

  return (
    <div className="w-full">
      {/* ===== BANNER ===== */}
      <div className="w-full overflow-hidden">
        <img
          src={banner}
          className="w-full h-[200px] md:h-fit object-cover rounded-xl"
        />
      </div>

      {/* ===== ICON LIST ===== */}
      <div className="mt-4 px-2">
        <div className="flex gap-4 overflow-x-auto overflow-x-hidden overflow-y-hidden  ">
          {features.map((icon, index) => (
            <div
              key={index}
              className="
          flex-shrink-0  
          flex items-center justify-center
          cursor-pointer group
        "
            >
              <img
                src={icon}
                className="
            h-[120px] md:h-[100px]  
            object-contain
            transition-all duration-300
            group-hover:scale-110
          "
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Banner;
