"use client";

import { useEffect, useRef, useState } from "react";
import type { DailyWeather, HourlyWeather } from "@/types/weather";
import { getWeatherIcon } from "@/utils/weatherStatus";

interface HourlyForecastProps {
  hourly: HourlyWeather | null;
  daily: DailyWeather | null;
  selectedDayIndex: number;
  onSelectDay: (index: number) => void;
}

const DEFAULT_WEEKDAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

export function HourlyForecast({
  hourly,
  daily,
  selectedDayIndex,
  onSelectDay,
}: HourlyForecastProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  const weekdays = daily
    ? daily.time.map((time) =>
        new Date(time).toLocaleDateString("en-US", { weekday: "long" })
      )
    : DEFAULT_WEEKDAYS;

  const currentDayLabel = weekdays[selectedDayIndex] ?? weekdays[0] ?? "Tuesday";

  let hourlyItems: {
    time: string;
    temp: number;
    icon: string;
    label: string;
    isNow: boolean;
  }[] = [];

  if (hourly) {
    const now = new Date();
    const currentHourStr = `T${String(now.getHours()).padStart(2, "0")}:00`;
    const dayStart = selectedDayIndex * 24;
    const dayTimes = hourly.time.slice(dayStart, dayStart + 24);
    const relativeIndex = dayTimes.findIndex((t) => t.includes(currentHourStr));
    const finalStartIndex = dayStart + (relativeIndex !== -1 ? relativeIndex : 0);

    const selectedTimes = hourly.time.slice(finalStartIndex, finalStartIndex + 8);
    hourlyItems = selectedTimes.map((time, i) => {
      const idx = finalStartIndex + i;
      const hour = new Date(time).getHours();
      const isNow = selectedDayIndex === 0 && i === 0;
      return {
        time,
        temp: Math.round(hourly.temperature_2m[idx] ?? 0),
        icon: getWeatherIcon(hourly.weather_code[idx] ?? 0),
        label: isNow ? "Now" : `${hour}:00`,
        isNow,
      };
    });
  }

  return (
    <section className="sec3-hourly-forecast">
      <div className="sec3-title">
        <h3>Hourly forecast</h3>

        <details className="drop-day" ref={dropdownRef} open={isOpen}>
          <summary
            className="select-day"
            onClick={(e) => {
              e.preventDefault();
              setIsOpen((prev) => !prev);
            }}
          >
            {currentDayLabel}
            <img
              src="/images/icon-dropdown.svg"
              alt=""
              style={{ height: "10px" }}
            />
          </summary>
          <ul className="sec3-select-day">
            {weekdays.map((day, index) => (
              <li
                key={`${day}-${index}`}
                className={`day${index === selectedDayIndex ? " is-selected" : ""}`}
                onClick={() => {
                  onSelectDay(index);
                  setIsOpen(false);
                }}
              >
                {day}
              </li>
            ))}
          </ul>
        </details>
      </div>

      <div className="sec3-hourly">
        {hourlyItems.length > 0
          ? hourlyItems.map((item) => (
              <div
                key={item.time}
                className={`sec3-hourly-box${item.isNow ? " is-now" : ""}`}
              >
                {item.isNow ? (
                  <span className="hourly-now-badge">
                    <span className="hourly-now-dot" aria-hidden="true" />
                    Now
                  </span>
                ) : (
                  <p className="hourly-time">{item.label}</p>
                )}
                <img src={item.icon} alt="" />
                <p className="hourly-temp">{item.temp}°</p>
              </div>
            ))
          : Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="sec3-hourly-box">
                <p className="hourly-time">--</p>
                <img src="/images/icon-rain.webp" alt="" />
                <p className="hourly-temp">--°</p>
              </div>
            ))}
      </div>
    </section>
  );
}
