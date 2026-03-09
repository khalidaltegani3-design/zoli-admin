"use client";

import { createContext, useContext, useState, useCallback, ReactNode } from "react";

interface AdminContextType {
  secret: string;
  setSecret: (s: string) => void;
  isAuthed: boolean;
  setIsAuthed: (v: boolean) => void;
  toast: string;
  showToast: (msg: string) => void;
  showModal: boolean;
  setShowModal: (v: boolean) => void;
  logout: () => void;
}

const AdminContext = createContext<AdminContextType>({
  secret: "",
  setSecret: () => {},
  isAuthed: false,
  setIsAuthed: () => {},
  toast: "",
  showToast: () => {},
  showModal: false,
  setShowModal: () => {},
  logout: () => {},
});

export function AdminProvider({ children }: { children: ReactNode }) {
  const [secret, setSecret] = useState("");
  const [isAuthed, setIsAuthed] = useState(false);
  const [toast, setToast] = useState("");
  const [showModal, setShowModal] = useState(false);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  }, []);

  const logout = useCallback(() => {
    setSecret("");
    setIsAuthed(false);
    showToast("Logged out successfully");
  }, [showToast]);

  return (
    <AdminContext.Provider
      value={{ secret, setSecret, isAuthed, setIsAuthed, toast, showToast, showModal, setShowModal, logout }}
    >
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  return useContext(AdminContext);
}

