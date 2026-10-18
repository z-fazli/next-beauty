"use client";
import { createContext, useContext, useState } from "react";
import { useRouter } from "next/navigation";

const SearchContext = createContext(null);

export function SearchProvider({ children }) {
  const router = useRouter();
  const [query, setQuery] = useState("");

  const search = (searchQuery) => {
    const q = (searchQuery || query).trim();
    if (!q) return false;

    const url = `/search?q=${encodeURIComponent(q)}`;
    router.push(url);

    setQuery("");
    return true;
  };

  return (
    <SearchContext.Provider value={{ query, setQuery, search }}>
      {children}
    </SearchContext.Provider>
  );
}

export const useSearch = () => {
  const ctx = useContext(SearchContext);
  if (!ctx) throw new Error("useSearch باید داخل SearchProvider باشد");
  return ctx;
};