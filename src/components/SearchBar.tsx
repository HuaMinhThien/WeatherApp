"use client";

import { useState } from "react";

interface SearchBarProps {
  onSearch: (query: string) => void;
  isLoading: boolean;
}

export function SearchBar({ onSearch, isLoading }: SearchBarProps) {
  const [query, setQuery] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim() || isLoading) return;
    onSearch(query);
  };

  return (
    <form className="sec-search" onSubmit={handleSubmit}>
      <div className="search">
        <img src="/images/icon-search.svg" alt="" />
        <input
          id="search"
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Tìm kiếm địa điểm..."
          aria-label="Tìm kiếm địa điểm"
        />
      </div>

      <button id="btn-search" type="submit" disabled={isLoading}>
        {isLoading ? "..." : "Tìm kiếm"}
      </button>
    </form>
  );
}
