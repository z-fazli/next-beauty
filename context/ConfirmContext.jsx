"use client";

import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  useRef,
} from "react";
import { MdWarning, MdCheckCircle, MdInfo, MdClose } from "react-icons/md";

const ConfirmContext = createContext(null);

export function ConfirmProvider({ children }) {
  const [state, setState] = useState(null);
  const resolveRef = useRef(null);

  // confirm() یک Promise برمی‌گرداند: true = تأیید، false = انصراف
  const confirm = useCallback((options = {}) => {
    const {
      title = "تأیید عملیات",
      message = "",
      confirmText = "تأیید",
      cancelText = "انصراف",
      variant = "default", // default | danger | success
    } = options;

    return new Promise((resolve) => {
      resolveRef.current = resolve;
      setState({ title, message, confirmText, cancelText, variant });
    });
  }, []);

  const close = useCallback((result) => {
    setState(null);
    if (resolveRef.current) {
      resolveRef.current(result);
      resolveRef.current = null;
    }
  }, []);

  // کلید Escape + قفل اسکرول بدنه هنگام باز بودن مودال
  useEffect(() => {
    if (!state) return;
    const onKey = (e) => e.key === "Escape" && close(false);
    window.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [state, close]);

  const icons = {
    default: <MdInfo className="text-header text-4xl" />,
    danger: <MdWarning className="text-btn text-4xl" />,
    success: <MdCheckCircle className="text-green-600 text-4xl" />,
  };

  const confirmBtn = {
    default: "bg-btn hover:bg-header text-white",
    danger: "bg-btn hover:bg-[#5d3a26] text-white",
    success: "bg-green-600 hover:bg-green-700 text-white",
  };

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}

      {state && (
        <div className="fixed inset-0 z-200 flex items-center justify-center p-4">
          {/* Overlay */}
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-[2px] animate-fadeIn"
            onClick={() => close(false)}
          />

          {/* Dialog */}
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-title"
            className="relative w-full max-w-sm bg-header3 border-2 border-btnLink1 rounded-2xl shadow-2xl overflow-hidden animate-scaleIn"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-3 bg-body/60 border-b border-btnLink1">
              <h3 id="confirm-title" className="font-Vazir-Bold text-base text-btn">
                {state.title}
              </h3>
              <button
                onClick={() => close(false)}
                aria-label="بستن"
                className="size-7 flex items-center justify-center rounded-full text-btn hover:bg-black/10 transition"
              >
                <MdClose className="text-lg" />
              </button>
            </div>

            {/* Body */}
            <div className="px-5 py-6 flex flex-col items-center gap-3 text-center">
              {icons[state.variant]}
              <p className="font-Vazir-Medium text-sm leading-7 text-zinc-800">
                {state.message}
              </p>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-center gap-3 px-5 py-4 bg-body/40">
              <button
                onClick={() => close(false)}
                className="px-5 py-2 rounded-xl font-Vazir-Medium text-sm bg-white/70 text-btn border border-btnLink1 hover:bg-white transition"
              >
                {state.cancelText}
              </button>
              <button
                onClick={() => close(true)}
                className={`px-5 py-2 rounded-xl font-Vazir-Medium text-sm transition ${confirmBtn[state.variant]}`}
              >
                {state.confirmText}
              </button>
            </div>
          </div>
        </div>
      )}
    </ConfirmContext.Provider>
  );
}

export const useConfirm = () => {
  const ctx = useContext(ConfirmContext);
  // Fallback اگر Provider mount نشده باشد
  if (!ctx) {
    return (options = {}) =>
      Promise.resolve(window.confirm(options.message || "تأیید می‌کنید؟"));
  }
  return ctx;
};