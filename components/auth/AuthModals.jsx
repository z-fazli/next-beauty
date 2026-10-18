"use client";

import { useLoginModal } from "@/context/LoginModalContext";
import LoginModal from "./LoginModal";
import RegisterModal from "./RegisterModal";

export default function AuthModals() {
  const { isOpen, mode, close, switchToLogin, switchToRegister } =
    useLoginModal();

  return (
    <>
      <LoginModal
        isOpen={isOpen && mode === "login"}
        onClose={close}
        onSwitchToRegister={switchToRegister}
      />
      <RegisterModal
        isOpen={isOpen && mode === "register"}
        onClose={close}
        onSwitchToLogin={switchToLogin}
      />
    </>
  );
}