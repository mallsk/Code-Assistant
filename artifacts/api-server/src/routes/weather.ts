import { Router } from "express";
import { requireAuth } from "../middlewares/auth";
import { getCurrentWeather, getWeatherForecast } from "../services/weather.service";
import { GetCurrentWeatherQueryParams, GetWeatherForecastQueryParams } from "@workspace/api-zod";

const router = Router();

router.get("/current", requireAuth, async (req, res) => {
  const parsed = GetCurrentWeatherQueryParams.safeParse(req.query);
  const { city, lat, lon } = parsed.success ? parsed.data : {};

  if (!city && (lat === undefined || lon === undefined)) {
    const weather = await getCurrentWeather("London");
    res.json(weather);
    return;
  }

  const weather = await getCurrentWeather(
    city,
    lat !== undefined ? Number(lat) : undefined,
    lon !== undefined ? Number(lon) : undefined
  );
  res.json(weather);
});

router.get("/forecast", requireAuth, async (req, res) => {
  const parsed = GetWeatherForecastQueryParams.safeParse(req.query);
  const { city, lat, lon } = parsed.success ? parsed.data : {};

  const forecast = await getWeatherForecast(
    city,
    lat !== undefined ? Number(lat) : undefined,
    lon !== undefined ? Number(lon) : undefined
  );
  res.json(forecast);
});

export default router;
