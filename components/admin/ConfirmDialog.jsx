// components/admin/ConfirmDialog.jsx
"use client";

import { useEffect } from "react";
import { MdClose, MdWarning } from "react-icons/md";

export default function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title = "تأیید عملیات",
  message,
  confirmText = "تأیید",
  cancelText = "انصراف",
  variant = "danger", // "danger" | "warning" | "info"
  loading = false,
}) {
  useEffect(() => {
    if (!isOpen) return;

    const handleEscape = (e) => {
      if (e.key === "Escape" && !loading) onClose();
    };
    document.addEventListener("keydown", handleEscape);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "auto";
    };
  }, [isOpen, loading, onClose]);

  if (!isOpen) return null;

  const variantStyles = {
    danger: {
      icon: "bg-red-100 text-red-600",
      button: "bg-red-600 hover:bg-red-700",
    },
    warning: {
      icon: "bg-orange-100 text-orange-600",
      button: "bg-orange-600 hover:bg-orange-700",
    },
    info: {
      icon: "bg-blue-100 text-blue-600",
      button: "bg-btn hover:opacity-90",
    },
  };

  const styles = variantStyles[variant] || variantStyles.danger;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center px-4"
      onClick={() => !loading && onClose()}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden"
        role="dialog"
        aria-modal="true"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-200">
          <div className="flex items-center gap-3">
            <div
              className={`flex items-center justify-center w-11 h-11 rounded-full ${styles.icon}`}
            >
              <MdWarning className="text-2xl" />
            </div>
            <h3 className="font-Vazir-Bold text-lg text-zinc-800">{title}</h3>
          </div>
          <button
            onClick={onClose}
            disabled={loading}
            className="p-1 rounded-full hover:bg-header3 transition disabled:opacity-50"
            aria-label="بستن"
          >
            <MdClose className="text-2xl text-zinc-600" />
          </button>
        </div>

        <div className="px-6 py-5">
          <p className="font-Vazir-Medium text-zinc-700 leading-relaxed">
            {message}
          </p>
        </div>

        <div className="flex items-center gap-3 px-6 py-4 bg-zinc-50 border-t border-zinc-200">
          <button
            onClick={onClose}
            disabled={loading}
            className="flex-1 h-11 rounded-xl border border-zinc-300 bg-white text-zinc-700 font-Vazir-Medium hover:bg-zinc-100 transition disabled:opacity-50"
          >
            {cancelText}
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className={`flex-1 h-11 rounded-xl text-white font-Vazir-Bold transition disabled:opacity-50 flex items-center justify-center gap-2 ${styles.button}`}
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                در حال پردازش...
              </>
            ) : (
              confirmText
            )}
          </button>
        </div>
      </div>
    </div>
  );
}