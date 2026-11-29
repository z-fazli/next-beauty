// context/ToastContext.jsx
"use client";

import { createContext, useContext, useState, useCallback } from "react";
import { MdCheckCircle, MdError, MdInfo, MdClose } from "react-icons/md";

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message, type = "info", duration = 3000) => {
      const id = Date.now() + Math.random();
      setToasts((prev) => [...prev, { id, message, type, duration }]);
      setTimeout(() => removeToast(id), duration);
    },
    [removeToast]
  );

  const toast = {
    success: (msg) => showToast(msg, "success"),
    error: (msg) => showToast(msg, "error", 4000),
    info: (msg) => showToast(msg, "info"),
    warning: (msg) => showToast(msg, "warning"),
  };

  const icons = {
    success: <MdCheckCircle className="text-green-600 text-xl shrink-0" />,
    error: <MdError className="text-red-600 text-xl shrink-0" />,
    info: <MdInfo className="text-blue-600 text-xl shrink-0" />,
    warning: <MdInfo className="text-yellow-600 text-xl shrink-0" />,
  };

  const styles = {
    success: "border-green-200 bg-green-50",
    error: "border-red-200 bg-red-50",
    info: "border-blue-200 bg-blue-50",
    warning: "border-yellow-200 bg-yellow-50",
  };

  return (
    <ToastContext.Provider value={toast}>
      {children}

      <div className="fixed top-4 left-4 right-4 sm:left-auto sm:right-4 sm:w-96 z-300 flex flex-col gap-2 pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`flex items-center gap-3 p-3 rounded-xl border-2 shadow-lg pointer-events-auto animate-in slide-in-from-top-5 ${styles[t.type]}`}
          >
            {icons[t.type]}
            <p className="flex-1 text-sm font-Vazir-Medium text-zinc-800">
              {t.message}
            </p>
            <button
              onClick={() => removeToast(t.id)}
              className="size-6 flex items-center justify-center rounded-full hover:bg-black/5 text-zinc-500 transition shrink-0"
            >
              <MdClose className="text-base" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    // fallback اگر Provider mount نشده
    return {
      success: (msg) => console.log("✅", msg),
      error: (msg) => console.error("❌", msg),
      info: (msg) => console.info("ℹ️", msg),
      warning: (msg) => console.warn("⚠️", msg),
    };
  }
  return ctx;
};