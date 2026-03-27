import { useEffect, useState } from "react";
import API from "../../api/api";

interface Order {
  id: string;
  total_amount: number;
  status: string;
  phone: string;
  user_id: string;
}

const ORDER_STATUS = ["PENDING", "CONFIRMED", "SHIPPED", "COMPLETED", "CANCELLED"];

const statusColor = (status: string) => {
  switch (status) {
    case "PENDING": return "bg-yellow-400";
    case "CONFIRMED": return "bg-blue-400";
    case "SHIPPED": return "bg-purple-400";
    case "COMPLETED": return "bg-green-400";
    case "CANCELLED": return "bg-red-400";
    default: return "bg-gray-400";
  }
};

const AdminOrderPage = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState<string | null>(null);

  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem("token"); 
      const res = await API.get("/orders", {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      setOrders(res.data);
    } catch (err) {
      console.error("Fetch orders error:", err);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleChangeStatus = async (orderId: string, newStatus: string) => {
    setLoading(orderId);
    try {
      const token = localStorage.getItem("token");
      await API.put(
        `/orders/${orderId}/status`,
        { status: newStatus },
        { headers: token ? { Authorization: `Bearer ${token}` } : {} }
      );

      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId ? { ...o, status: newStatus } : o
        )
      );
    } catch (err) {
      console.error("Update status error:", err);
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-6">Admin Orders</h1>
      <div className="overflow-x-auto">
        <table className="min-w-full bg-white border rounded-lg shadow-md">
          <thead className="bg-gray-100">
            <tr>
              <th className="py-2 px-4 border-b">ID</th>
              <th className="py-2 px-4 border-b">User</th>
              <th className="py-2 px-4 border-b">Total</th>
              <th className="py-2 px-4 border-b">Status</th>
              <th className="py-2 px-4 border-b">Phone</th>
              <th className="py-2 px-4 border-b">Change Status</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id} className="text-center border-b hover:bg-gray-50">
                <td className="py-2 px-4">{o.id.slice(0, 8)}...</td>
                <td className="py-2 px-4">{o.user_id.slice(0, 8)}...</td>
                <td className="py-2 px-4">{o.total_amount} VND</td>
                <td className="py-2 px-4">
                  <span
                    className={`px-2 py-1 rounded text-white ${statusColor(o.status)}`}
                  >
                    {o.status}
                  </span>
                </td>
                <td className="py-2 px-4">{o.phone}</td>
                <td className="py-2 px-4">
                  <select
                    className="border px-2 py-1 rounded text-gray-700"
                    value={o.status}
                    disabled={loading === o.id}
                    onChange={(e) => handleChangeStatus(o.id, e.target.value)}
                  >
                    {ORDER_STATUS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminOrderPage;