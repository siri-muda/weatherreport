const BASE_URL = "https://api.weatherapi.com/v1";
const API_KEY = "6e7c5339b3da4e23b6285147260704";

const makeUrl = (endpoint, query) => `${BASE_URL}/${endpoint}.json?key=${API_KEY}&${query}`;

async function fetchJson(url) {
  if (!API_KEY || !API_KEY.trim()) {
    throw new Error("Weather API key is missing or invalid in api.js.");
  }

  let response;
  try {
    response = await fetch(url);
  } catch {
    throw new Error("Network error while connecting to WeatherAPI.");
  }

  const data = await response.json();
  if (!response.ok) {
    const apiMessage = data?.error?.message;
    if (apiMessage && /invalid|not provided|disabled/i.test(apiMessage)) {
      throw new Error(
        "WeatherAPI rejected this key. Recheck the key in api.js and wait 2-5 minutes after creating it."
      );
    }
    throw new Error(apiMessage || "Unable to fetch weather data. Check city name or API key.");
  }
  return data;
}

export async function fetchCurrentAndForecast(city, days = 7) {
  const url = makeUrl(
    "forecast",
    `q=${encodeURIComponent(city)}&days=${days}&aqi=no&alerts=no`
  );
  return fetchJson(url);
}

export async function fetchHistory(city, date) {
  const url = makeUrl("history", `q=${encodeURIComponent(city)}&dt=${date}`);
  return fetchJson(url);
}

export async function fetchLast7DaysHistory(city) {
  const tasks = [];
  for (let offset = 1; offset <= 7; offset += 1) {
    const d = new Date();
    d.setDate(d.getDate() - offset);
    const date = d.toISOString().slice(0, 10);
    tasks.push(fetchHistory(city, date));
  }
  const results = await Promise.allSettled(tasks);
  return results
    .filter((item) => item.status === "fulfilled")
    .map((item) => item.value);
}

export async function fetchCurrentByCoords(lat, lon) {
  const url = makeUrl("current", `q=${lat},${lon}&aqi=no`);
  return fetchJson(url);
}
