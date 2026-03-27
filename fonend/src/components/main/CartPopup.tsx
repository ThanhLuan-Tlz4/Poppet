import { useEffect, useState } from "react";
import API from "../../api/api";
import { ShoppingCart } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { useAlerp } from "../common/AlerpProvider";

interface CartItem {
  id: string;
  item_name?: string;
  quantity: number;
  price: string;
  total_price: string;
  item_image?: string;
}

const CartPopup = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showAlerp } = useAlerp();

  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<CartItem[]>([]);
  const [totalAmount, setTotalAmount] = useState(0);

  const [showCheckout, setShowCheckout] = useState(false);
  const [shipping_address, setShipping_address] = useState("");
  const [phone, setPhone] = useState("");

  const fetchCart = async () => {
    if (!user?.id) return;

    try {
      const res = await API.get(`/cart/user/${user.id}`);
      setItems(res.data.items || []);
      setTotalAmount(res.data.total_amount || 0);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (open) fetchCart();
  }, [open, user]);

  useEffect(() => {
    const handleUpdate = () => fetchCart();
    window.addEventListener("cart_updated", handleUpdate);
    return () => window.removeEventListener("cart_updated", handleUpdate);
  }, [user]);

  const updateQuantity = async (id: string, quantity: number) => {
    if (quantity <= 0) return;
    await API.put(`/cart/item/${id}`, { quantity });
    fetchCart();
  };

  const removeItem = async (id: string) => {
    await API.delete(`/cart/item/${id}`);
    fetchCart();
  };

  const handleCheckout = async () => {
    try {
      await API.post("/cart/checkout", {
        user_id: user?.id,
        shipping_address,
        phone,
      });

      showAlerp(2, "Đặt hàng thành công");
      setShowCheckout(false);
    } catch (err) {
      console.error(err);
    }
  };

  const totalQty = items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <>
      <div className="relative cart-popup">
        {/* ICON */}
        <button onClick={() => setOpen(!open)} className="relative">
          <ShoppingCart size={24} />

          {totalQty > 0 && (
            <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[10px] px-1.5 py-0.5 rounded-full shadow">
              {totalQty}
            </span>
          )}
        </button>

        {/* POPUP */}
        {open && (
          <div className="absolute right-0 mt-3 w-[360px] bg-white shadow-2xl rounded-2xl border border-gray-100 z-50">
            {/* HEADER */}
            <div className="px-4 py-3 border-b font-semibold text-gray-800">
              🛒 Giỏ hàng
            </div>

            {/* LIST */}
            <div className="max-h-80 overflow-y-auto">
              {items.length === 0 ? (
                <p className="p-4 text-gray-400 text-sm">Giỏ hàng trống</p>
              ) : (
                items.map((item) => (
                  <div
                    key={item.id}
                    className="flex gap-3 p-3 hover:bg-gray-50 transition rounded-xl mx-2"
                  >
                    {/* IMAGE */}
                    <img
                      src={item.item_image}
                      className="w-16 h-16 object-cover rounded-xl border"
                    />

                    {/* INFO */}
                    <div className="flex-1 flex flex-col justify-between">
                      {/* NAME */}
                      <p className="text-sm font-semibold text-gray-800 leading-tight line-clamp-2">
                        {item.item_name}
                      </p>

                      {/* PRICE */}
                      <div className="flex justify-between items-center mt-1">
                        <span className="text-xs text-gray-500">
                          {Number(item.price).toLocaleString("vi-VN")}đ
                        </span>

                        <span className="text-sm font-bold text-red-500">
                          {Number(item.total_price).toLocaleString("vi-VN")}đ
                        </span>
                      </div>

                      {/* ACTION */}
                      <div className="flex items-center gap-2 mt-1">
                        <button
                          onClick={() =>
                            updateQuantity(item.id, item.quantity - 1)
                          }
                          className="px-2 py-0.5 bg-gray-200 rounded hover:bg-gray-300"
                        >
                          -
                        </button>

                        <span className="text-sm">{item.quantity}</span>

                        <button
                          onClick={() =>
                            updateQuantity(item.id, item.quantity + 1)
                          }
                          className="px-2 py-0.5 bg-gray-200 rounded hover:bg-gray-300"
                        >
                          +
                        </button>

                        <button
                          onClick={() => removeItem(item.id)}
                          className="ml-auto text-xs text-red-500 hover:underline"
                        >
                          Xóa
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* FOOTER */}
            {items.length > 0 && (
              <div className="p-4 border-t space-y-3">
                {/* TOTAL */}
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Tổng tiền</span>
                  <span className="font-bold text-red-500 text-base">
                    {totalAmount.toLocaleString("vi-VN")}đ
                  </span>
                </div>

                {/* CHECKOUT */}
                <button
                  onClick={() => setShowCheckout(true)}
                  className="w-full py-2 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl font-semibold hover:opacity-90 transition"
                >
                  Đặt hàng nhanh
                </button>
              </div>
            )}
          </div>
        )}
      </div>
      {showCheckout && (
        <div className="fixed inset-0 z-50 text-black flex items-center justify-center bg-black/50 backdrop-blur-sm">
          {/* Modal */}
          <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-6 animate-fadeIn">
            {/* Title */}
            <h2 className="text-2xl font-semibold text-gray-800 mb-5 text-center">
              Thông tin giao hàng
            </h2>

            {/* Address */}
            <div className="mb-4">
              <label className="block text-sm text-gray-600 mb-1">
                Địa chỉ
              </label>
              <input
                type="text"
                placeholder="Nhập địa chỉ..."
                value={shipping_address}
                onChange={(e) => setShipping_address(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg 
                     focus:outline-none focus:ring-2 focus:ring-blue-500 
                     transition"
              />
            </div>

            {/* Phone */}
            <div className="mb-6">
              <label className="block text-sm text-gray-600 mb-1">
                Số điện thoại
              </label>
              <input
                type="text"
                placeholder="Nhập số điện thoại..." 
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg 
                     focus:outline-none focus:ring-2 focus:ring-blue-500 
                     transition"
              />
            </div>

            {/* Buttons */}
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowCheckout(false)}
                className="px-4 py-2 rounded-lg border border-gray-300 
                     text-gray-600 hover:bg-gray-100 transition"
              >
                Hủy
              </button>

              <button
                onClick={handleCheckout}
                className="px-4 py-2 rounded-lg bg-blue-500 text-white 
                     hover:bg-blue-600 active:scale-95 transition"
              >
                Xác nhận
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default CartPopup;
