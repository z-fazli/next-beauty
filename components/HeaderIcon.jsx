"use client";

import { useCart } from "@/context/CartContext";
import { useFavorites } from "@/context/FavoritesContext";
import { useCompare } from "@/context/CompareContext";
import heartIcon from "@/public/images/heart.png";
import compareIcon from "@/public/images/compare.png";
import shoppingCart from "@/public/images/shopping-cart.png";
import IconWithBadge from "@/components/IconWithBadge";

export default function HeaderIcon() {
  const { items, openCartDrawer } = useCart();
  const { count: favoritesCount } = useFavorites();
  const { count: compareCount } = useCompare();

  const totalItems =
    items?.reduce((sum, item) => sum + (item.quantity || 1), 0) ?? 0;

  const buttonClass =
    "w-10 h-10 rounded-full bg-header3 hover:bg-btnLink1 transition-all duration-300 group";

  return (
    <div className="flex gap-4 items-center justify-center">
      <IconWithBadge
        image={compareIcon}
        label="مقایسه محصولات"
        count={compareCount}
        href="/compare"
        wrapperClassName={buttonClass}
      />

      <IconWithBadge
        image={heartIcon}
        label="لیست علاقه مندی"
        count={favoritesCount}
        href="/favorites"
        wrapperClassName={buttonClass}
      />

      <IconWithBadge
        image={shoppingCart}
        label="سبد خرید"
        count={totalItems}
        onClick={openCartDrawer}
        wrapperClassName={buttonClass}
      />
    </div>
  );
}
