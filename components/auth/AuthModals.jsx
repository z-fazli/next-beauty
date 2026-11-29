
"use client";

import { Suspense } from "react";
import { useLoginModal } from "@/context/LoginModalContext";
import LoginModal from "./LoginModal";
import RegisterModal from "./RegisterModal";

export default function AuthModals() {
  const { isOpen, mode, close, switchToLogin, switchToRegister } =
    useLoginModal();

  return (
    <>
      <Suspense fallback={null}>
        <LoginModal
          isOpen={isOpen && mode === "login"}
          onClose={close}
          onSwitchToRegister={switchToRegister}
        />
      </Suspense>

      <RegisterModal
        isOpen={isOpen && mode === "register"}
        onClose={close}
        onSwitchToLogin={switchToLogin}
      />
    </>
  );
}
