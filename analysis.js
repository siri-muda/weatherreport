export function buildHistoricalMetrics(historyData, unit) {
  const labels = [];
  const temperature = [];
  const humidity = [];
  const wind = [];
  const rain = [];

  historyData
    .slice()
    .reverse()
    .forEach((day) => {
      const d = day.forecast.forecastday[0];
      const date = new Date(d.date);
      labels.push(date.toLocaleDateString(undefined, { weekday: "short" }));
      temperature.push(unit === "C" ? d.day.avgtemp_c : d.day.avgtemp_f);
      humidity.push(d.day.avghumidity);
      wind.push(d.day.maxwind_kph);
      rain.push(d.day.totalprecip_mm);
    });

  return { labels, temperature, humidity, wind, rain };
}

export function generateInsights(currentData, forecastData, historyMetrics, unit) {
  const insights = [];
  const currentTemp =
    unit === "C" ? currentData.current.temp_c : currentData.current.temp_f;
  const yesterday = historyMetrics.temperature[historyMetrics.temperature.length - 1];
  const diff = +(currentTemp - yesterday).toFixed(1);
  const unitSymbol = unit === "C" ? "degC" : "degF";

  if (!Number.isNaN(diff)) {
    if (diff > 0) insights.push(`Temperature increased by ${diff}${unitSymbol} compared to yesterday.`);
    if (diff < 0) insights.push(`Temperature dropped by ${Math.abs(diff)}${unitSymbol} compared to yesterday.`);
    if (diff === 0) insights.push("Temperature is stable compared to yesterday.");
  }

  const avgHumidity =
    historyMetrics.humidity.reduce((a, b) => a + b, 0) / historyMetrics.humidity.length;
  if (currentData.current.humidity > avgHumidity) {
    insights.push("Humidity is above the 7-day average.");
  }

  const rainIn24h = forecastData.forecast.forecastday[0].hour.some((h) => h.chance_of_rain >= 50);
  if (rainIn24h) insights.push("Rain is likely within the next 24 hours.");

  const avgWind = historyMetrics.wind.reduce((a, b) => a + b, 0) / historyMetrics.wind.length;
  if (currentData.current.wind_kph > avgWind) {
    insights.push("Current wind speed is higher than usual this week.");
  }

  if (currentData.current.uv >= 7) {
    insights.push("UV index is high. Outdoor safety precautions are advised.");
  }

  if (insights.length === 0) {
    insights.push("Weather pattern appears stable across the available data.");
  }

  return insights;
}
