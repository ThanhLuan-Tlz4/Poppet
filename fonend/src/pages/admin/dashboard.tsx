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
    case "PENDING": return "bg-yellow-100 text-yellow-700";
    case "CONFIRMED": return "bg-blue-100 text-blue-700";
    case "SHIPPED": return "bg-purple-100 text-purple-700";
    case "COMPLETED": return "bg-green-100 text-green-700";
    case "CANCELLED": return "bg-red-100 text-red-700";
    default: return "bg-gray-100 text-gray-700";
  }
};

const AdminDashboard = () => {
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
      console.error(err);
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
        prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
      );
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(null);
    }
  };

  // metrics
  const totalOrders = orders.length;
  const totalRevenue = orders.reduce((sum, o) => sum + Number(o.total_amount), 0);

  const statusCounts = ORDER_STATUS.reduce((acc, s) => {
    acc[s] = orders.filter((o) => o.status === s).length;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="p-6 space-y-8 bg-gray-50 min-h-screen">
      {/* HEADER */}
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-gray-500">Overview of your system</p>
      </div>

      {/* TOP CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-6">
        <div className="bg-white p-5 rounded-2xl shadow flex justify-between items-center">
          <div>
            <p className="text-gray-500 text-sm">Total Orders</p>
            <h2 className="text-2xl font-bold">{totalOrders}</h2>
          </div>
          <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
            📦
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow flex justify-between items-center">
          <div>
            <p className="text-gray-500 text-sm">Revenue</p>
            <h2 className="text-2xl font-bold">
              {totalRevenue.toLocaleString()} VND
            </h2>
          </div>
          <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
            💰
          </div>
        </div>
      </div>

      {/* STATUS CARDS */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {ORDER_STATUS.map((s) => (
          <div
            key={s}
            className="bg-white p-4 rounded-xl shadow text-center"
          >
            <div className={`inline-block px-3 py-1 rounded-full text-sm ${statusColor(s)}`}>
              {s}
            </div>
            <div className="text-xl font-bold mt-2">
              {statusCounts[s]}
            </div>
          </div>
        ))}
      </div>

      {/* TABLE */}
      <div className="bg-white rounded-2xl shadow overflow-hidden">
        <div className="p-4 border-b font-semibold text-lg">
          Latest Orders
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-100 text-gray-600">
              <tr>
                <th className="py-3 px-4 text-left">ID</th>
                <th className="py-3 px-4 text-left">User</th>
                <th className="py-3 px-4 text-left">Total</th>
                <th className="py-3 px-4 text-left">Status</th>
                <th className="py-3 px-4 text-left">Phone</th>
                <th className="py-3 px-4 text-left">Update</th>
              </tr>
            </thead>

            <tbody>
              {orders.slice(0, 10).map((o) => (
                <tr
                  key={o.id}
                  className="border-t hover:bg-gray-50 transition"
                >
                  <td className="px-4 py-3">{o.id.slice(0, 8)}...</td>
                  <td className="px-4 py-3">{o.user_id.slice(0, 8)}...</td>
                  <td className="px-4 py-3 font-medium">
                    {o.total_amount.toLocaleString()} VND
                  </td>

                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColor(o.status)}`}>
                      {o.status}
                    </span>
                  </td>

                  <td className="px-4 py-3">{o.phone}</td>

                  <td className="px-4 py-3">
                    <select
                      className="border rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-400"
                      value={o.status}
                      disabled={loading === o.id}
                      onChange={(e) =>
                        handleChangeStatus(o.id, e.target.value)
                      }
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
    </div>
  );
};

export default AdminDashboard;