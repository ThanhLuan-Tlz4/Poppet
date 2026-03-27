import { useEffect, useState, useRef } from "react";
import API from "../../api/api";
import { useNavigate } from "react-router-dom";
import { Search, User2 } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import AuthPopup from "../main/Auth";
import CartPopup from "./CartPopup";

const Header = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [categories, setCategories] = useState<any[]>([]);
  const [petTypes, setPetTypes] = useState<any[]>([]);
  const [brands, setBrands] = useState<any[]>([]); // thêm brands
  const [showAuth, setShowAuth] = useState(false);

  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [openPetType, setOpenPetType] = useState<string | null>(null);
  const [openBrandMenu, setOpenBrandMenu] = useState(false); // dropdown brands

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openUserMenu, setOpenUserMenu] = useState(false);

  const menuRef = useRef<HTMLDivElement>(null);
  const userRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<any>(null);

  // ================= FETCH =================
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [c, p, b] = await Promise.all([
          API.get("/categories"),
          API.get("/pet_types"),
          API.get("/brands"),
        ]);

        setCategories(c.data.data ?? c.data ?? []);
        setPetTypes(p.data.data ?? p.data ?? []);
        setBrands(b.data.data ?? b.data ?? []);
      } catch (err) {
        console.error(err);
      }
    };
    fetchData();
  }, []);

  // ================= CLICK OUTSIDE =================
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) {
        setOpenMenu(null);
        setOpenPetType(null);
        setOpenBrandMenu(false);
      }

      if (!userRef.current?.contains(e.target as Node)) {
        setOpenUserMenu(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const getPetTypes = (categoryId: string) =>
    petTypes.filter((p) => p.category_id === categoryId);

  return (
    <>
      <header className="bg-gradient-to-r from-blue-700 to-blue-600 text-white sticky top-0 z-50 shadow-md">
        {/* ===== TOP ===== */}
        <div className="flex items-center justify-between px-4 md:px-8 py-3">
          <h1
            className="text-xl md:text-2xl font-bold text-yellow-400 cursor-pointer"
            onClick={() => navigate("/")}
          >
            Poppet
          </h1>

          {/* SEARCH */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const keyword = (
                e.currentTarget.elements.namedItem(
                  "keyword",
                ) as HTMLInputElement
              ).value;
              navigate(`/search?q=${keyword}`);
            }}
            className="hidden md:flex w-1/3 items-center bg-white rounded-lg overflow-hidden"
          >
            <input
              name="keyword"
              placeholder="Tìm kiếm..."
              className="flex-1 px-4 py-2 text-black focus:outline-none"
            />
            <button className="px-3 text-gray-600">
              <Search size={20} />
            </button>
          </form>

          {/* RIGHT */}
          <div className="flex items-center gap-4">
            {/* USER */}
            <div className="relative" ref={userRef}>
              {user ? (
                <div
                  className="group cursor-pointer"
                  onClick={() => setOpenUserMenu(!openUserMenu)}
                >
                  <div className="flex items-center gap-2">
                    👤 <span className="text-sm">{user.id.slice(0, 6)}</span>
                  </div>

                  {/* DROPDOWN */}
                  <div
                    className={`
                      absolute right-0 mt-2 w-48
                      bg-white text-black rounded-xl shadow-xl z-50
                      transition-all duration-200
                      ${
                        openUserMenu
                          ? "opacity-100 visible translate-y-0"
                          : "opacity-0 invisible translate-y-2"
                      }
                    `}
                  >
                    <div
                      className="px-4 py-3 hover:bg-gray-100 cursor-pointer"
                      onClick={() => {
                        navigate("/profile");
                        setOpenUserMenu(false);
                      }}
                    >
                      Thông tin
                    </div>

                    <div
                      className="px-4 py-3 hover:bg-gray-100 cursor-pointer"
                      onClick={() => {
                        navigate(`/orders/user/${user?.id}`);
                        setOpenUserMenu(false);
                      }}
                    >
                      Đơn hàng
                    </div>

                    <div
                      className="px-4 py-3 text-red-500 hover:bg-red-100 cursor-pointer"
                      onClick={() => {
                        logout();
                        setOpenUserMenu(false);
                        navigate("/");
                      }}
                    >
                      Đăng xuất
                    </div>
                  </div>
                </div>
              ) : (
                <User2
                  className="cursor-pointer"
                  onClick={() => setShowAuth(true)}
                />
              )}
            </div>

            <CartPopup />

            {/* MOBILE BTN */}
            <button
              className="md:hidden text-2xl"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              ☰
            </button>
          </div>
        </div>

        {/* ===== MENU DESKTOP ===== */}
        <div
          ref={menuRef}
          className="hidden md:flex justify-center gap-10 bg-blue-800 py-3 relative"
        >
          {categories.map((c) => (
            <div
              key={c.id}
              className="relative"
              onMouseEnter={() => {
                clearTimeout(timeoutRef.current);
                setOpenMenu(c.id);
              }}
              onMouseLeave={() => {
                timeoutRef.current = setTimeout(() => {
                  setOpenMenu(null);
                  setOpenPetType(null);
                }, 150);
              }}
            >
              <div className="cursor-pointer hover:text-yellow-300">
                {c.name}
              </div>

              {openMenu === c.id && (
                <div className="absolute top-full left-0 mt-3 bg-white text-black rounded-xl shadow-xl p-2 min-w-[200px] z-50">
                  {getPetTypes(c.id).map((pt) => (
                    <div
                      key={pt.id}
                      className="relative"
                      onMouseEnter={() => setOpenPetType(pt.id)}
                    >
                      <div
                        className="px-4 py-2 hover:bg-blue-50 cursor-pointer rounded"
                        onClick={() => {
                          navigate(`/pets?pet_type_id=${pt.id}`);
                          setOpenMenu(null);
                          setOpenPetType(null);
                        }}
                      >
                        {pt.name}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}

          {/* ===== NHÃN HÀNG ===== */}
          {/* ===== NHÃN HÀNG ===== */}
          <div
            className="relative cursor-pointer hover:text-yellow-300"
            onMouseEnter={() => {
              clearTimeout(timeoutRef.current);
              setOpenBrandMenu(true);
            }}
            onMouseLeave={() => {
              timeoutRef.current = setTimeout(
                () => setOpenBrandMenu(false),
                200,
              );
            }}
          >
            Nhãn hàng
            {openBrandMenu && (
              <div
                className="absolute top-full left-0 mt-2 bg-white text-black rounded-xl shadow-xl p-2 min-w-[200px] z-50"
                onMouseEnter={() => {
                  clearTimeout(timeoutRef.current); // giữ dropdown khi rê chuột vào dropdown
                }}
                onMouseLeave={() => {
                  timeoutRef.current = setTimeout(
                    () => setOpenBrandMenu(false),
                    200,
                  ); // ẩn khi chuột ra ngoài
                }}
              >
                {brands.map((b) => (
                  <div
                    key={b.id}
                    className="px-4 py-2 hover:bg-blue-50 cursor-pointer rounded"
                    onClick={() => navigate(`/items?brand_id=${b.id}`)}
                  >
                    {b.name}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div onClick={() => navigate("/items")} className="cursor-pointer">
            Sản phẩm
          </div>

          <div
            onClick={() => navigate("/items?discount=true")}
            className="cursor-pointer"
          >
            Khuyến mại
          </div>
        </div>

        {/* ===== MOBILE MENU ===== */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-blue-800 px-4 py-3 space-y-3">
            {categories.map((c) => (
              <div key={c.id}>
                <div className="font-semibold text-yellow-300">{c.name}</div>

                {getPetTypes(c.id).map((pt) => (
                  <div
                    key={pt.id}
                    className="pl-4 py-1 text-sm cursor-pointer"
                    onClick={() => {
                      navigate(`/pets?pet_type_id=${pt.id}`);
                      setMobileMenuOpen(false);
                    }}
                  >
                    - {pt.name}
                  </div>
                ))}
              </div>
            ))}

            {/* Mobile brands */}
            <div className="font-semibold text-yellow-300">Nhãn hàng</div>
            {brands.map((b) => (
              <div
                key={b.id}
                className="pl-4 py-1 text-sm cursor-pointer"
                onClick={() => {
                  navigate(`/items?brand_id=${b.id}`);
                  setMobileMenuOpen(false);
                }}
              >
                - {b.name}
              </div>
            ))}
          </div>
        )}
      </header>

      {showAuth && !user && <AuthPopup onClose={() => setShowAuth(false)} />}
    </>
  );
};

export default Header;
