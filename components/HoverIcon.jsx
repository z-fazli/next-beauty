"use client"
import { useState } from "react";

export default function HoverIcon({ image, label }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="relative flex items-center justify-center w-10 h-10 cursor-pointer"
    >
      {/* ...Icon... */}
      <img src={image} alt={label} className="size-6" />

      {/* ...Tool tip... */}
      {hovered && (
        <div className=" absolute left-0 translate-x-1/2 bg-black text-white text-xs p-1 rounded-md font-Vazir-Thin whitespace-nowrap">
          {label}
        </div>
      )}
    </div>
  );
}
