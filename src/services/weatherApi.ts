import type { Location, WeatherResponse } from "@/types/weather";

export async function getLocationCoords(query: string): Promise<Location | null> {
  try {
    const encoded = encodeURIComponent(query.trim());
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?q=${encoded}&format=jsonv2&accept-language=vi`
    );
    if (!res.ok) return null;

    const data: Location[] = await res.json();
    return data.length > 0 ? (data[0] ?? null) : null;
  } catch (error) {
    console.error("Error fetching location data:", error);
    return null;
  }
}

export async function getWeather(
  lat: string,
  lon: string
): Promise<WeatherResponse | null> {
  try {
    const params = new URLSearchParams({
      latitude: lat,
      longitude: lon,
      current:
        "temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,wind_speed_10m,weather_code",
      hourly: "temperature_2m,weather_code,relative_humidity_2m",
      daily:
        "weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,precipitation_sum,wind_speed_10m_max",
      timezone: "Asia/Bangkok",
    });

    const res = await fetch(
      `https://api.open-meteo.com/v1/forecast?${params.toString()}`
    );
    if (!res.ok) return null;

    return (await res.json()) as WeatherResponse;
  } catch (error) {
    console.error("Error fetching weather data:", error);
    return null;
  }
}
