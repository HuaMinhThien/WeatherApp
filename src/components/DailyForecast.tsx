import type { DailyWeather } from "@/types/weather";
import { getWeatherIcon } from "@/utils/weatherStatus";

interface DailyForecastProps {
  daily: DailyWeather | null;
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

export function DailyForecast({ daily }: DailyForecastProps) {
  return (
    <section className="sec2-daily-forecast">
      <h3>Daily forecast</h3>
      <div className="sec2-daily">
        {daily
          ? daily.time.map((time, index) => {
              const weekday = new Date(time).toLocaleDateString("en-US", {
                weekday: "short",
              });
              const maxTemp = Math.round(daily.temperature_2m_max[index] ?? 0);
              const minTemp = Math.round(daily.temperature_2m_min[index] ?? 0);
              const icon = getWeatherIcon(daily.weather_code[index] ?? 0);

              return (
                <div key={time} className="sec2-daily-box">
                  <p>{weekday}</p>
                  <img src={icon} alt="" />
                  <div className="sec2-daily-box-temperature">
                    <p>{maxTemp}°</p>
                    <p>{minTemp}°</p>
                  </div>
                </div>
              );
            })
          : PLACEHOLDER_DAYS.map((day) => (
              <div key={day.label} className="sec2-daily-box">
                <p>{day.label}</p>
                <img src={day.icon} alt="" />
                <div className="sec2-daily-box-temperature">
                  <p>--°</p>
                  <p>--°</p>
                </div>
              </div>
            ))}
      </div>
    </section>
  );
}
