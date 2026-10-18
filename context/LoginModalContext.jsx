// context/LoginModalContext.jsx
"use client";

import { createContext, useContext, useState, useCallback } from "react";

const LoginModalContext = createContext(null);

export function LoginModalProvider({ children }) {
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState("login"); // "login" | "register"

  const openLogin = useCallback(() => {
    setMode("login");
    setIsOpen(true);
  }, []);

  const openRegister = useCallback(() => {
    setMode("register");
    setIsOpen(true);
  }, []);

  const close = useCallback(() => setIsOpen(false), []);

  const switchToRegister = useCallback(() => {
    setMode("register");
  }, []);

  const switchToLogin = useCallback(() => {
    setMode("login");
  }, []);

  return (
    <LoginModalContext.Provider
      value={{
        isOpen,
        mode,
        openLogin,
        openRegister,
        close,
        switchToLogin,
        switchToRegister,
      }}
    >
      {children}
    </LoginModalContext.Provider>
  );
}

export function useLoginModal() {
  const context = useContext(LoginModalContext);
  if (!context) {
    throw new Error("useLoginModal must be used within LoginModalProvider");
  }
  return context;
}