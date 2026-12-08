"use client";

import { useEffect, useRef } from "react";
import type { CurrentWeather } from "@/types/weather";
import { attach3DTilt } from "@/utils/tilt3d";
import { isNightTime, startWeatherCanvas } from "@/utils/weatherCanvas";
import { getWeatherIcon } from "@/utils/weatherStatus";

interface CurrentWeatherCardProps {
  locationName: string | null;
  current: CurrentWeather | null;
  onAddFavourite: () => void;
}

export function CurrentWeatherCard({
  locationName,
  current,
  onAddFavourite,
}: CurrentWeatherCardProps) {
  const heroCardRef = useRef<HTMLDivElement>(null);
  const weatherCanvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const card = heroCardRef.current;
    if (!card) return;
    return attach3DTilt(card, 8);
  }, []);

  useEffect(() => {
    const canvas = weatherCanvasRef.current;
    if (!canvas) return;
    if (!current) {
      const ctx = canvas.getContext("2d");
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }
    return startWeatherCanvas(
      canvas,
      current.weather_code,
      isNightTime(current.time)
    );
  }, [current?.weather_code, current?.time]);

  let formattedDate = "--, --, ----";
  if (current) {
    const date = new Date(current.time);
    const weekday = date.toLocaleDateString("en-US", { weekday: "long" });
    const dayMonth = date.toLocaleDateString("en-US", {
      day: "numeric",
      month: "long",
    });
    formattedDate = `${weekday}, ${dayMonth}, ${date.getFullYear()}`;
  }

  return (
    <section className="sec1-today-Weather">
      <div className="sec1-main-box" ref={heroCardRef}>
        <canvas
          ref={weatherCanvasRef}
          className="hero-weather-canvas"
          aria-hidden="true"
        />
        <div className="sec1-m-left">
          <h3>{locationName ?? "---"}</h3>
          <p>{formattedDate}</p>
          {current && (
            <button
              id="btn-add-favourite"
              type="button"
              onClick={onAddFavourite}
            >
              ⭐ Save to favorites
            </button>
          )}
        </div>
        <div className="sec1-m-right">
          <img
            src={current ? getWeatherIcon(current.weather_code) : "/images/icon-rain.webp"}
            alt=""
          />
          <p>{current ? `${current.temperature_2m}°` : "--°"}</p>
        </div>
      </div>

      <div className="sec1-parameter">
        <div className="sec1-param-box" id="feelsLike">
          <p className="title-param">Feels Like</p>
          <p className="current-param">
            {current ? `${current.apparent_temperature}°` : "--°"}
          </p>
        </div>
        <div className="sec1-param-box" id="humidty">
          <p className="title-param">Humidity</p>
          <p className="current-param">
            {current ? `${current.relative_humidity_2m}%` : "--%"}
          </p>
        </div>
        <div className="sec1-param-box" id="wind">
          <p className="title-param">Wind</p>
          <p className="current-param">
            {current ? `${current.wind_speed_10m} km/h` : "-- km/h"}
          </p>
        </div>
        <div className="sec1-param-box" id="precipitation">
          <p className="title-param">Precipitation</p>
          <p className="current-param">
            {current ? `${current.precipitation} mm` : "-- mm"}
          </p>
        </div>
      </div>
    </section>
  );
}
