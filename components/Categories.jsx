"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

// آیتم‌های منو به صورت مستقل (بدون تغییر در categoryList)
const menuItems = [
  { title: "رژ لب", slug: "lipstick" },
  { title: "کرم دست و صورت", slug: "cream" },
  { title: "پودر سایه آرایشی", slug: "eyeshadow" },
  { title: "ریمل و خط چشم", slug: "mascara" },
];

const Categories = ({ closeMenu }) => {
  const pathname = usePathname();

  const isActive = (slug) => pathname === `/category/${slug}`;

  return (
    <ul className="*:pr-5">
      {menuItems.map((item) => (
        <li key={item.slug} className="nav-item">
          <Link
            onClick={closeMenu}
            href={`/category/${item.slug}`}
            className={isActive(item.slug) ? "text-gray-700" : "text-btn"}
          >
            {item.title}
          </Link>
        </li>
      ))}
    </ul>
  );
};

export default Categories;