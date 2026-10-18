"use client";

import { useCart } from "@/context/CartContext";

// این هوک کمک میکنه بدون فراخوانی مستقیم addItem، سریع‌تر عمل کنید
export function useCartActions() {
  const { addItem, removeItem, updateQuantity, hasItem } = useCart();

  return {
    add: (product, qty = 1) => addItem(product, qty),
    remove: (id) => removeItem(id),
    increase: (id) => updateQuantity(id, +1),
    decrease: (id) => updateQuantity(id, -1),
    isInCart: (id) => hasItem(id),
  };
}