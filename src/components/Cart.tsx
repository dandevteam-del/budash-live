import { useState } from "react";
import { X, Plus, Minus, ShoppingCart } from "lucide-react";
import { useCart } from "./CartContext";
import CheckoutModal from "./CheckoutModal";

const Cart = () => {
  const { items, itemCount, total, isOpen, closeCart, updateQty, removeItem } = useCart();
  const [showCheckout, setShowCheckout] = useState(false);

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/50 z-40" onClick={closeCart} />

      {/* Drawer */}
      <div className="fixed right-0 top-0 h-full w-full max-w-sm bg-card border-l border-secondary z-50 flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-secondary">
          <div className="flex items-center gap-2">
            <ShoppingCart className="w-5 h-5 text-primary" />
            <h2 className="text-foreground font-bold" style={{ fontFamily: "var(--font-display)" }}>
              Cart ({itemCount})
            </h2>
          </div>
          <button onClick={closeCart} className="text-muted-foreground hover:text-foreground transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {items.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <ShoppingCart className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>Your cart is empty</p>
            </div>
          ) : (
            items.map((item) => (
              <div key={item.product_id} className="flex items-start gap-3">
                <div className="flex-1">
                  <p className="text-foreground text-sm font-medium">{item.name}</p>
                  <p className="text-muted-foreground text-xs mt-0.5">{item.weight && `${item.weight} · `}{item.category}</p>
                  <p className="text-primary text-sm font-semibold mt-1">${(item.price * item.quantity).toFixed(2)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => updateQty(item.product_id, item.quantity - 1)} className="w-7 h-7 rounded-lg bg-secondary/50 flex items-center justify-center text-foreground hover:bg-secondary transition-colors">
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="text-foreground text-sm w-5 text-center">{item.quantity}</span>
                  <button onClick={() => updateQty(item.product_id, item.quantity + 1)} className="w-7 h-7 rounded-lg bg-secondary/50 flex items-center justify-center text-foreground hover:bg-secondary transition-colors">
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="p-5 border-t border-secondary">
            <div className="flex justify-between text-foreground font-semibold mb-4">
              <span>Subtotal</span>
              <span>${total.toFixed(2)}</span>
            </div>
            <p className="text-muted-foreground text-xs mb-4">
              From {items[0].dispensary_name || "dispensary"} · Pickup or delivery
            </p>
            <button
              onClick={() => setShowCheckout(true)}
              className="w-full bg-primary text-primary-foreground py-3 rounded-xl font-bold uppercase tracking-wider hover:opacity-90 transition-opacity"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Checkout
            </button>
          </div>
        )}
      </div>

      {showCheckout && <CheckoutModal onClose={() => setShowCheckout(false)} />}
    </>
  );
};

export default Cart;
