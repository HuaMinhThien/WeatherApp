"use client";

import type { FavouriteLocation } from "@/types/weather";

interface FavouriteListProps {
  favourites: FavouriteLocation[];
  visible: boolean;
  onSelect: (fav: FavouriteLocation) => void;
  onDelete: (index: number) => void;
}

export function FavouriteList({
  favourites,
  visible,
  onSelect,
  onDelete,
}: FavouriteListProps) {
  if (!visible) return null;

  return (
    <section id="sec-favourite" className="favourite-location">
      {favourites.length === 0 ? (
        <p style={{ fontSize: "12px", color: "rgba(255, 255, 255, 0.78)", padding: "10px" }}>
          Chưa có địa điểm yêu thích
        </p>
      ) : (
        favourites.map((loc, index) => (
          <div
            key={`${loc.name}-${loc.lat}-${loc.lon}`}
            className="fav-item"
            style={{ position: "relative", display: "inline-block" }}
          >
            <button
              type="button"
              className="btn-location"
              onClick={() => onSelect(loc)}
            >
              {loc.name}
            </button>
            <button
              type="button"
              className="btn-delete"
              aria-label={`Xóa ${loc.name} khỏi yêu thích`}
              onClick={(e) => {
                e.stopPropagation();
                onDelete(index);
              }}
            >
              ×
            </button>
          </div>
        ))
      )}
    </section>
  );
}
