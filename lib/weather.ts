const MISSOULA_LAT = 46.8721;
const MISSOULA_LON = -113.994;

export type WeatherKind =
  | "clear-day"
  | "clear-night"
  | "partly-cloudy-day"
  | "partly-cloudy-night"
  | "overcast"
  | "fog"
  | "drizzle"
  | "rain"
  | "snow"
  | "thunder";

export type WeatherNow = {
  temperatureF: number;
  label: string;
  kind: WeatherKind;
};

/** WMO weather codes -> label/kind. https://open-meteo.com/en/docs — kept as
 * plain serializable data (no component refs) since this crosses the
 * server -> client boundary as a prop. */
function describeCode(code: number, isDay: boolean): { label: string; kind: WeatherKind } {
  if (code === 0) return { label: "Clear sky", kind: isDay ? "clear-day" : "clear-night" };
  if (code <= 2) return { label: "Partly cloudy", kind: isDay ? "partly-cloudy-day" : "partly-cloudy-night" };
  if (code === 3) return { label: "Overcast", kind: "overcast" };
  if (code <= 48) return { label: "Foggy", kind: "fog" };
  if (code <= 55) return { label: "Drizzle", kind: "drizzle" };
  if (code <= 67) return { label: "Rain", kind: "rain" };
  if (code <= 77) return { label: "Snow", kind: "snow" };
  if (code <= 82) return { label: "Rain showers", kind: "rain" };
  if (code <= 86) return { label: "Snow showers", kind: "snow" };
  if (code <= 99) return { label: "Thunderstorms", kind: "thunder" };
  return { label: "Weather", kind: "overcast" };
}

export async function getMissoulaWeather(): Promise<WeatherNow | null> {
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${MISSOULA_LAT}&longitude=${MISSOULA_LON}&current=temperature_2m,weather_code,is_day&temperature_unit=fahrenheit&timezone=America%2FDenver`;
    const res = await fetch(url, { next: { revalidate: 600 } });
    if (!res.ok) return null;
    const data = await res.json();
    const { label, kind } = describeCode(data.current.weather_code, data.current.is_day === 1);
    return { temperatureF: Math.round(data.current.temperature_2m), label, kind };
  } catch {
    return null;
  }
}
