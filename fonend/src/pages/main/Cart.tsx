import { useEffect, useState } from "react";
import API from "../../api/api";

interface CartItem {
  id: string;
  item_id?: string;
  pet_id?: string;
  quantity: number;
  item_name?: string;
  pet_name?: string;
}

const CartPage = () => {
  const userId = localStorage.getItem("userId");

  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchCart = async () => {
    try {
      const res = await API.get(`/cart/user/${userId}`);
      setItems(res.data.items);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
  }, []);

  const updateQuantity = async (id: string, quantity: number) => {
    if (quantity <= 0) return;

    await API.put(`/cart/item/${id}`, { quantity });
    fetchCart();
  };

  const removeItem = async (id: string) => {
    await API.delete(`/cart/item/${id}`);
    fetchCart();
  };

  const clearCart = async () => {
    await API.delete(`/cart/user/${userId}`);
    fetchCart();
  };

  const total = items.reduce((sum, i) => sum + i.quantity, 0);

  if (loading) return <div>Loading...</div>;

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">🛒 Cart</h1>

      {items.length === 0 ? (
        <p>Cart is empty</p>
      ) : (
        <>
          <div className="space-y-4">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex justify-between items-center border p-4 rounded-lg"
              >
                <div>
                  <h2 className="font-semibold">
                    {item.item_name || item.pet_name}
                  </h2>
                  <p>Quantity: {item.quantity}</p>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() =>
                      updateQuantity(item.id, item.quantity - 1)
                    }
                    className="px-3 py-1 bg-gray-200 rounded"
                  >
                    -
                  </button>

                  <button
                    onClick={() =>
                      updateQuantity(item.id, item.quantity + 1)
                    }
                    className="px-3 py-1 bg-gray-200 rounded"
                  >
                    +
                  </button>

                  <button
                    onClick={() => removeItem(item.id)}
                    className="px-3 py-1 bg-red-500 text-white rounded"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 flex justify-between items-center">
            <h2 className="text-lg font-bold">
              Total items: {total}
            </h2>

            <div className="flex gap-3">
              <button
                onClick={clearCart}
                className="px-4 py-2 bg-gray-400 text-white rounded"
              >
                Clear Cart
              </button>

              <button
                className="px-4 py-2 bg-green-500 text-white rounded"
              >
                Checkout
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default CartPage;