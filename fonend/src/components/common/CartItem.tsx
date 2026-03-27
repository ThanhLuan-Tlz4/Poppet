interface Props {
  item: any;
  onUpdate: (id: string, quantity: number) => void;
  onDelete: (id: string) => void;
}

const CartItem = ({ item, onUpdate, onDelete }: Props) => {
  return (
    <div className="flex justify-between items-center border p-4 rounded-lg">
      <div>
        <h2>{item.item_name || item.pet_name}</h2>
        <p>Quantity: {item.quantity}</p>
      </div>

      <div className="flex gap-2">
        <button onClick={() => onUpdate(item.id, item.quantity - 1)}>
          -
        </button>

        <button onClick={() => onUpdate(item.id, item.quantity + 1)}>
          +
        </button>

        <button onClick={() => onDelete(item.id)}>Remove</button>
      </div>
    </div>
  );
};

export default CartItem;