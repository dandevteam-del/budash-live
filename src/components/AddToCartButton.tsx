import { ShoppingCart, Check } from "lucide-react";
import { useCart, CartItem } from "./CartContext";
import { useState } from "react";

interface AddToCartButtonProps {
  item: Omit<CartItem, "quantity">;
  className?: string;
}

const AddToCartButton = ({ item, className = "" }: AddToCartButtonProps) => {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);

  const handleAdd = () => {
    addItem({ ...item, quantity: 1 });
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <button
      onClick={handleAdd}
      className={`flex items-center gap-2 bg-primary text-primary-foreground text-xs font-semibold uppercase tracking-wider px-4 py-2 rounded-lg hover:opacity-90 transition-all ${className}`}
      style={{ fontFamily: "var(--font-display)" }}
    >
      {added ? (
        <><Check className="w-3.5 h-3.5" /> Added</>
      ) : (
        <><ShoppingCart className="w-3.5 h-3.5" /> Add to Cart</>
      )}
    </button>
  );
};

export default AddToCartButton;
