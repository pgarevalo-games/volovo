// Real-time weather via free, keyless Open-Meteo API with graceful offline fallback

export function describeWeatherCode(code, isDay = 1) {
  if (code === 0) return { label: isDay ? 'Clear Sky' : 'Clear Night', icon: isDay ? '☀️' : '🌙', fogDensity: 0.0001 };
  if (code <= 3) return { label: 'Partly Cloudy', icon: isDay ? '⛅' : '☁️', fogDensity: 0.0002 };
  if (code === 45 || code === 48) return { label: 'Misty Fog', icon: '🌫️', fogDensity: 0.0008 };
  if (code >= 51 && code <= 67) return { label: 'Light Rain', icon: '🌧️', fogDensity: 0.0005 };
  if (code >= 71 && code <= 77) return { label: 'Snow', icon: '❄️', fogDensity: 0.0006 };
  if (code >= 80 && code <= 82) return { label: 'Rain Showers', icon: '🌦️', fogDensity: 0.0005 };
  if (code >= 95) return { label: 'Thunderstorm', icon: '⛈️', fogDensity: 0.0007 };
  return { label: 'Fair Weather', icon: isDay ? '🌤️' : '🌙', fogDensity: 0.00015 };
}

export function windVectorMetersPerSec(speedKmh, dirFromDeg) {
  // Meteorological wind direction is where wind blows FROM (0° = from North -> pushes South)
  const speedMs = (speedKmh || 0) / 3.6;
  const toRad = ((dirFromDeg + 180) * Math.PI) / 180;
  return {
    east: Math.sin(toRad) * speedMs,
    north: Math.cos(toRad) * speedMs,
  };
}

export async function fetchCityWeather(lat, lng) {
  const fallback = {
    source: 'offline',
    windSpeedKmh: 9,
    windDirectionDeg: 225,
    isDay: 1,
    weatherCode: 1,
    temperatureC: 21,
    ...describeWeatherCode(1, 1),
    windVec: windVectorMetersPerSec(9, 225),
  };

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5500);
  try {
    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(4)}&longitude=${lng.toFixed(4)}` +
      `&current=wind_speed_10m,wind_direction_10m,is_day,weather_code,temperature_2m`;
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);
    if (!res.ok) return fallback;
    const data = await res.json();
    const cur = data?.current;
    if (!cur) return fallback;

    const windSpeedKmh = Number(cur.wind_speed_10m ?? 9);
    const windDirectionDeg = Number(cur.wind_direction_10m ?? 225);
    const isDay = Number(cur.is_day ?? 1);
    const weatherCode = Number(cur.weather_code ?? 0);
    const temperatureC = Number(cur.temperature_2m ?? 20);

    return {
      source: 'open-meteo',
      windSpeedKmh,
      windDirectionDeg,
      isDay,
      weatherCode,
      temperatureC,
      ...describeWeatherCode(weatherCode, isDay),
      windVec: windVectorMetersPerSec(windSpeedKmh, windDirectionDeg),
    };
  } catch {
    clearTimeout(timer);
    return fallback;
  }
}
