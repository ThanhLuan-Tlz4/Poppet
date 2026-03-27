import { useEffect, useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import API from "../../api/api";

interface OrderItem {
  id: string;
  item_id?: string;
  price: number;
  quantity: number;
  name?: string;
  image?: string;
}

interface Order {
  id: string;
  total_amount: number;
  status: string;
  shipping_address: string;
  phone: string;
  created_at: string;
  items: OrderItem[];
}

const OrdersPage = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [openOrder, setOpenOrder] = useState<string | null>(null);
  const { user } = useAuth();

  const parseJwt = (token: string): any => {
  try {
    return JSON.parse(atob(token.split(".")[1]));
  } catch {
    return null;
  }
};
  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const accessToken = localStorage.getItem("accessToken");
        const decoded = parseJwt(accessToken || "");
        if (decoded.id){
        const res = await API.get(`/orders/user/${decoded?.id}`);
        setOrders(res.data || []);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);



  if (loading) return <div className="p-6">Loading...</div>;

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Đơn hàng của tôi</h1>

      <div className="space-y-4">
        {orders.map((order) => (
          <div
            key={order.id}
            className="border rounded-xl p-4 shadow-sm bg-white"
          >
            {/* HEADER */}
            <div className="flex justify-between items-center">
              <div>
                <div className="font-semibold">
                  Mã đơn: {order.id.slice(0, 8)}
                </div>
                <div className="text-sm text-gray-500">
                  {new Date(order.created_at).toLocaleString()}
                </div>
              </div>

              <div className="text-right">
                <div className="font-bold text-blue-600">
                  {Number(order.total_amount).toLocaleString()} VND
                </div>
                <span className="flex items-center gap-1 border-2 rounded-2xl justify-center ">
                  {order.status}
                </span>
              </div>
            </div>

            {/* ACTION */}
            <div className="mt-3">
              <button
                onClick={() =>
                  setOpenOrder(openOrder === order.id ? null : order.id)
                }
                className="text-blue-500 text-sm"
              >
                {openOrder === order.id ? "Ẩn chi tiết" : "Xem chi tiết"}
              </button>
            </div>

            {/* DETAILS */}
            {openOrder === order.id && (
              <div className="mt-4 border-t pt-4 space-y-2">
                {/* SHIPPING */}
                <div className="text-sm text-gray-600">
                  📍 {order.shipping_address}
                </div>
                <div className="text-sm text-gray-600">📞 {order.phone}</div>

                {/* ITEMS */}
                <div className="mt-2 space-y-2">
                  {order.items?.map((item) => (
                    <div
                      key={item.id}
                      className="flex justify-between items-center text-sm"
                    >
                      <div className="flex items-center gap-2">
                        {item.image && (
                          <img
                            src={item.image}
                            className="w-10 h-10 object-cover rounded"
                          />
                        )}
                        <span>{item.name || "Sản phẩm"}</span>
                      </div>

                      <div>
                        {item.quantity} x {Number(item.price).toLocaleString()}{" "}
                        VND
                      </div>
                    </div>
                  ))}
                </div>

                {/* TOTAL */}
                <div className="text-right font-semibold mt-2">
                  Tổng: {Number(order.total_amount).toLocaleString()} VND
                </div>
              </div>
            )}
          </div>
        ))}

        {orders.length === 0 && (
          <div className="text-center text-gray-500">
            Bạn chưa có đơn hàng nào
          </div>
        )}
      </div>
    </div>
  );
};

export default OrdersPage;
