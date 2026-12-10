import type { DailyWeather } from "@/types/weather";
import { getWeatherIcon } from "@/utils/weatherStatus";

interface DailyForecastProps {
  daily: DailyWeather | null;
  selectedDayIndex: number;
  onSelectDay: (index: number) => void;
}

const PLACEHOLDER_DAYS = [
  { label: "Tue", icon: "/images/icon-rain.webp" },
  { label: "Wed", icon: "/images/icon-overcast.webp" },
  { label: "Thu", icon: "/images/icon-drizzle.webp" },
  { label: "Fri", icon: "/images/icon-partly-cloudy.webp" },
  { label: "Sat", icon: "/images/icon-snow.webp" },
  { label: "Sun", icon: "/images/icon-storm.webp" },
  { label: "Mon", icon: "/images/icon-sunny.webp" },
];

export function DailyForecast({
  daily,
  selectedDayIndex,
  onSelectDay,
}: DailyForecastProps) {
  const weekMin = daily ? Math.min(...daily.temperature_2m_min.map(Math.round)) : 0;
  const weekMax = daily ? Math.max(...daily.temperature_2m_max.map(Math.round)) : 1;
  const weekSpan = Math.max(weekMax - weekMin, 1);

  return (
    <section className="sec2-daily-forecast">
      <h3>Daily forecast</h3>
      <div className="sec2-daily">
        {daily
          ? daily.time.map((time, index) => {
              const weekday =
                index === 0
                  ? "Today"
                  : new Date(`${time}T12:00`).toLocaleDateString("en-US", {
                      weekday: "short",
                    });
              const maxTemp = Math.round(daily.temperature_2m_max[index] ?? 0);
              const minTemp = Math.round(daily.temperature_2m_min[index] ?? 0);
              const icon = getWeatherIcon(daily.weather_code[index] ?? 0);
              const leftPct = ((minTemp - weekMin) / weekSpan) * 100;
              const widthPct = Math.max(((maxTemp - minTemp) / weekSpan) * 100, 14);
              const clampedLeft = Math.min(leftPct, 100 - widthPct);
              const isSelected = index === selectedDayIndex;

              return (
                <button
                  key={time}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => onSelectDay(index)}
                  className={`sec2-daily-box${index === 0 ? " is-today" : ""}${isSelected ? " is-active" : ""}`}
                >
                  <p>{weekday}</p>
                  <img src={icon} alt="" />
                  <div className="temp-range-track" aria-hidden="true">
                    <div
                      className="temp-range-fill"
                      style={{
                        left: `${clampedLeft.toFixed(1)}%`,
                        width: `${widthPct.toFixed(1)}%`,
                      }}
                    >
                      {index === 0 && (
                        <span
                          className="temp-range-dot"
                          style={{ left: "50%" }}
                        />
                      )}
                    </div>
                  </div>
                  <div className="sec2-daily-box-temperature">
                    <p>{maxTemp}°</p>
                    <p className="temp-min">{minTemp}°</p>
                  </div>
                </button>
              );
            })
          : PLACEHOLDER_DAYS.map((day) => (
              <div key={day.label} className="sec2-daily-box">
                <p>{day.label}</p>
                <img src={day.icon} alt="" />
                <div className="temp-range-track" aria-hidden="true" />
                <div className="sec2-daily-box-temperature">
                  <p>--°</p>
                  <p className="temp-min">--°</p>
                </div>
              </div>
            ))}
      </div>
    </section>
  );
}
