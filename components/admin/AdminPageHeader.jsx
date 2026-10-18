// components/admin/AdminPageHeader.jsx
"use client";

import { useRouter } from "next/navigation";
import { MdArrowForward, MdAdd } from "react-icons/md";

export default function AdminPageHeader({
  title,
  description,
  actionLabel,
  actionIcon,
  onAction,
  actionHref,
  showBack = false,
  backHref,
}) {
  const router = useRouter();

  const handleAction = () => {
    if (onAction) onAction();
    else if (actionHref) router.push(actionHref);
  };

  return (
    <div className="mb-6  ">
      <div className="flex items-start justify-between gap-4 flex-wrap ">
        <div className="flex items-start gap-3">
          {showBack && (
            <button
              onClick={() => (backHref ? router.push(backHref) : router.back())}
              className="mt-1 p-2 rounded-lg hover:bg-header3 transition"
              aria-label="بازگشت"
            >
              <MdArrowForward className="text-2xl text-zinc-700" />
            </button>
          )}
          <div>
            <h1 className="font-Vazir-Bold text-2xl md:text-3xl text-zinc-800">
              {title}
            </h1>
            {description && (
              <p className="font-Vazir-Medium text-sm text-zinc-600 mt-1">
                {description}
              </p>
            )}
          </div>
        </div>

        {actionLabel && (
          <button
            onClick={handleAction}
            className="flex items-center gap-2 h-11 px-5 rounded-xl bg-btn text-white font-Vazir-Bold hover:opacity-90 transition shadow-md hover:shadow-lg active:scale-[0.98]"
          >
            {actionIcon || <MdAdd className="text-xl" />}
            <span>{actionLabel}</span>
          </button>
        )}
      </div>
    </div>
  );
}