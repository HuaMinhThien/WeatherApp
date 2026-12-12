"use client";

import { useEffect, useRef, useState } from "react";

interface HeaderProps {
  onToggleFavourites: () => void;
}

export function Header({ onToggleFavourites }: HeaderProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  return (
    <header>
      <img src="/images/logo.svg" alt="Logo Ứng dụng Thời tiết" />

      <div className="settings-dropdown" ref={dropdownRef}>
        <button
          type="button"
          className="settings-summary"
          id="settings"
          aria-expanded={isOpen}
          onClick={() => setIsOpen((prev) => !prev)}
        >
          <img src="/images/icon-units.svg" alt="" />
          <span>Cài đặt</span>
          <img src="/images/icon-dropdown.svg" alt="" style={{ height: "10px" }} />
        </button>

        {isOpen && (
          <div className="settings-content">
            <button
              id="btn-show-favourite"
              type="button"
              className="btn-settings-action"
              onClick={() => {
                onToggleFavourites();
                setIsOpen(false);
              }}
            >
              ⭐ Xem yêu thích
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
