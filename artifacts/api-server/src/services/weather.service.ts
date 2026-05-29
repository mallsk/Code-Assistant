import axios from "axios";

if (!process.env.OPENWEATHER_API_KEY) {
  throw new Error("OPENWEATHER_API_KEY environment variable is required");
}

const OWM_BASE = "https://api.openweathermap.org/data/2.5";
const API_KEY = process.env.OPENWEATHER_API_KEY;

export interface CurrentWeather {
  temperature: number;
  feelsLike: number;
  humidity: number;
  rainfall: number;
  windSpeed: number;
  description: string;
  icon: string;
  city: string;
  country: string;
}

export interface ForecastDay {
  date: string;
  tempMin: number;
  tempMax: number;
  humidity: number;
  rainfall: number;
  windSpeed: number;
  description: string;
  icon: string;
}

export interface WeatherForecastResponse {
  city: string;
  country: string;
  forecast: ForecastDay[];
}

export interface WeatherSnapshot {
  temperature: number;
  humidity: number;
  rainfall: number;
  windSpeed: number;
  description: string;
  city: string;
}

function buildQueryParams(city?: string, lat?: number, lon?: number) {
  if (city) return { q: city, appid: API_KEY, units: "metric" };
  if (lat !== undefined && lon !== undefined)
    return { lat, lon, appid: API_KEY, units: "metric" };
  return { q: "London", appid: API_KEY, units: "metric" };
}

export async function getCurrentWeather(
  city?: string,
  lat?: number,
  lon?: number
): Promise<CurrentWeather> {
  const params = buildQueryParams(city, lat, lon);
  const { data } = await axios.get(`${OWM_BASE}/weather`, { params });

  return {
    temperature: Math.round(data.main.temp),
    feelsLike: Math.round(data.main.feels_like),
    humidity: data.main.humidity,
    rainfall: data.rain?.["1h"] ?? 0,
    windSpeed: Math.round(data.wind.speed * 3.6),
    description: data.weather[0].description,
    icon: data.weather[0].icon,
    city: data.name,
    country: data.sys.country,
  };
}

export async function getWeatherForecast(
  city?: string,
  lat?: number,
  lon?: number
): Promise<WeatherForecastResponse> {
  const params = buildQueryParams(city, lat, lon);
  const { data } = await axios.get(`${OWM_BASE}/forecast`, { params });

  const dailyMap = new Map<string, { temps: number[]; humid: number[]; rain: number[]; wind: number[]; desc: string[]; icons: string[] }>();

  for (const item of data.list) {
    const date = item.dt_txt.split(" ")[0];
    if (!dailyMap.has(date)) {
      dailyMap.set(date, { temps: [], humid: [], rain: [], wind: [], desc: [], icons: [] });
    }
    const d = dailyMap.get(date)!;
    d.temps.push(item.main.temp);
    d.humid.push(item.main.humidity);
    d.rain.push(item.rain?.["3h"] ?? 0);
    d.wind.push(item.wind.speed);
    d.desc.push(item.weather[0].description);
    d.icons.push(item.weather[0].icon);
  }

  const forecast: ForecastDay[] = Array.from(dailyMap.entries())
    .slice(0, 7)
    .map(([date, d]) => ({
      date,
      tempMin: Math.round(Math.min(...d.temps)),
      tempMax: Math.round(Math.max(...d.temps)),
      humidity: Math.round(d.humid.reduce((a, b) => a + b, 0) / d.humid.length),
      rainfall: Math.round(d.rain.reduce((a, b) => a + b, 0) * 10) / 10,
      windSpeed: Math.round((d.wind.reduce((a, b) => a + b, 0) / d.wind.length) * 3.6),
      description: d.desc[Math.floor(d.desc.length / 2)],
      icon: d.icons[Math.floor(d.icons.length / 2)],
    }));

  return { city: data.city.name, country: data.city.country, forecast };
}

export async function getWeatherSnapshot(city?: string): Promise<WeatherSnapshot | null> {
  try {
    const w = await getCurrentWeather(city);
    return {
      temperature: w.temperature,
      humidity: w.humidity,
      rainfall: w.rainfall,
      windSpeed: w.windSpeed,
      description: w.description,
      city: w.city,
    };
  } catch {
    return null;
  }
}
