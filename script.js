import {
  fetchCurrentAndForecast,
  fetchCurrentByCoords,
  fetchLast7DaysHistory
} from "./api.js";
import { renderCharts } from "./charts.js";
import { buildHistoricalMetrics, generateInsights } from "./analysis.js";
import { renderHeader } from "./components/header.js";
import { renderWeatherCards } from "./components/weatherCard.js";
import { renderHourlyForecast, renderDailyForecast } from "./components/forecast.js";

const storageKeys = {
  history: "weather_history",
  favorites: "weather_favorites",
  cache: "weather_last_payload",
  unit: "weather_unit",
  theme: "weather_theme"
};

const state = {
  unit: localStorage.getItem(storageKeys.unit) || "C",
  theme: localStorage.getItem(storageKeys.theme) || "dark",
  city: "",
  currentPayload: null,
  loading: false
};

const dom = {
  headerRoot: document.getElementById("headerRoot"),
  weatherCards: document.getElementById("weatherCards"),
  hourlyForecast: document.getElementById("hourlyForecast"),
  dailyForecast: document.getElementById("dailyForecast"),
  insightsList: document.getElementById("insightsList"),
  statusSection: document.getElementById("statusSection"),
  emptyState: document.getElementById("emptyState"),
  dashboard: document.getElementById("dashboardContent"),
  historyList: document.getElementById("historyList"),
  favoritesList: document.getElementById("favoritesList"),
  addFavoriteBtn: document.getElementById("addFavoriteBtn")
};

function readList(key) {
  return JSON.parse(localStorage.getItem(key) || "[]");
}

function writeList(key, list) {
  localStorage.setItem(key, JSON.stringify(list));
}

function setTheme() {
  document.body.classList.toggle("light", state.theme === "light");
}

function setStatus(message, type = "loading") {
  dom.statusSection.className = `status status--${type}`;
  dom.statusSection.textContent = message;
  dom.statusSection.classList.remove("hidden");
}

function clearStatus() {
  dom.statusSection.classList.add("hidden");
}

function renderSkeletonCards() {
  const cards = Array.from({ length: 8 }, () => {
    return `
      <article class="metric-card skeleton">
        <div class="line line--w40"></div>
        <div class="line line--w60"></div>
      </article>
    `;
  }).join("");
  dom.weatherCards.innerHTML = cards;
}



function renderSearchChips(container, items, onClick) {
  if (!items.length) {
    container.innerHTML = `<span class="muted">No items yet</span>`;
    return;
  }
  container.innerHTML = items
    .map((item) => `<button class="chip" data-city="${item}">${item}</button>`)
    .join("");
  container.querySelectorAll(".chip").forEach((chip) => {
    chip.addEventListener("click", () => onClick(chip.dataset.city));
  });
}

function updateSidebarLists() {
  renderSearchChips(dom.historyList, readList(storageKeys.history), runSearch);
  renderSearchChips(dom.favoritesList, readList(storageKeys.favorites), runSearch);
}

function pushUnique(key, value) {
  const list = readList(key);
  const filtered = [value, ...list.filter((item) => item !== value)].slice(0, 10);
  writeList(key, filtered);
}

function bindSidebarNav() {
  const navButtons = document.querySelectorAll(".sidebar__nav .nav-item");
  navButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const targetId = button.dataset.target;
      if (!targetId) return;

      if (!state.currentPayload) {
        setStatus("Search for a city first to open Forecast, Historical and Insights sections.", "error");
        return;
      }

      navButtons.forEach((b) => b.classList.remove("nav-item--active"));
      button.classList.add("nav-item--active");

      const target = document.getElementById(targetId);
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });
}

function bindHeaderEvents() {
  const cityInput = document.getElementById("cityInput");
  const searchBtn = document.getElementById("searchBtn");
  const locateBtn = document.getElementById("locateBtn");
  const unitToggle = document.getElementById("unitToggle");


  searchBtn.addEventListener("click", () => runSearch(cityInput.value.trim()));
  cityInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") runSearch(cityInput.value.trim());
  });

  locateBtn.addEventListener("click", () => {
    if (!navigator.geolocation) {
      setStatus("Geolocation not supported by this browser.", "error");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          setStatus("Detecting your location...");
          const current = await fetchCurrentByCoords(position.coords.latitude, position.coords.longitude);
          runSearch(current.location.name);
        } catch (error) {
          setStatus(error.message, "error");
        }
      },
      () => setStatus("Unable to access your location.", "error")
    );
  });

  unitToggle.addEventListener("click", () => {
    state.unit = state.unit === "C" ? "F" : "C";
    localStorage.setItem(storageKeys.unit, state.unit);
    renderHeaderUI();
    if (state.currentPayload) renderAll(state.currentPayload);
  });

 

}

function renderHeaderUI() {
  dom.headerRoot.innerHTML = renderHeader({
    unit: state.unit,
    isDark: state.theme === "dark"
  });
  bindHeaderEvents();
}

function setDynamicBackground(currentData) {
  const condition = currentData.current.condition.text.toLowerCase();
  const temp = currentData.current.temp_c;

  let bgImage = "";

  if (condition.includes("rain")) {
    bgImage = "images/rainy.jpg";
  } else if (condition.includes("cloud")) {
    bgImage = "images/cloudy.jpg";
  } else if (temp >= 30) {
    bgImage = "images/sunny.jpg";
  } else if (temp <= 15) {
    bgImage = "images/cold.jpg";
  } else {
    bgImage = "images/sunny.jpg";
  }

  document.body.style.backgroundImage = `url(${bgImage})`;
  document.body.style.backgroundSize = "cover";
  document.body.style.backgroundPosition = "center";
  document.body.style.backgroundRepeat = "no-repeat";
}


function renderAll(payload) {
  state.currentPayload = payload;
  localStorage.setItem(storageKeys.cache, JSON.stringify(payload));

  dom.emptyState.classList.add("hidden");
  dom.dashboard.classList.remove("hidden");

  const { currentData, forecastData, historyData } = payload;
 
  setDynamicBackground(currentData);
  let historicalMetrics;
  if (historyData?.length) {
    historicalMetrics = buildHistoricalMetrics(historyData, state.unit);
  } else {
    // Fallback for accounts/plans where the history endpoint is restricted.
    historicalMetrics = {
      labels: forecastData.forecast.forecastday.map((d) =>
        new Date(d.date).toLocaleDateString(undefined, { weekday: "short" })
      ),
      temperature: forecastData.forecast.forecastday.map((d) =>
        state.unit === "C" ? d.day.avgtemp_c : d.day.avgtemp_f
      ),
      humidity: forecastData.forecast.forecastday.map((d) => d.day.avghumidity),
      wind: forecastData.forecast.forecastday.map((d) => d.day.maxwind_kph),
      rain: forecastData.forecast.forecastday.map((d) => d.day.totalprecip_mm)
    };
  }
  const insights = generateInsights(currentData, forecastData, historicalMetrics, state.unit);

  dom.weatherCards.innerHTML = renderWeatherCards(currentData, state.unit);
  dom.hourlyForecast.innerHTML = renderHourlyForecast(forecastData.forecast.forecastday[0], state.unit);
  dom.dailyForecast.innerHTML = renderDailyForecast(forecastData.forecast.forecastday, state.unit);
  dom.insightsList.innerHTML = insights.map((line) => `<li>${line}</li>`).join("");
  renderCharts(historicalMetrics);
}

async function runSearch(city) {
  if (!city || state.loading) return;
  try {
    state.loading = true;
    setStatus("Loading weather analytics...");
    dom.emptyState.classList.add("hidden");
    dom.dashboard.classList.remove("hidden");
    renderSkeletonCards();

    const forecastData = await fetchCurrentAndForecast(city, 7);
    const historyData = await fetchLast7DaysHistory(city);

    const payload = { currentData: forecastData, forecastData, historyData };
    state.city = forecastData.location.name;
    renderAll(payload);
    pushUnique(storageKeys.history, state.city);
    updateSidebarLists();
    if (!historyData.length) {
      setStatus("Loaded current + forecast data. Historical API is unavailable for this key/plan.", "loading");
      setTimeout(clearStatus, 2800);
    } else {
      clearStatus();
    }
  } catch (error) {
    setStatus(error.message, "error");
  } finally {
    state.loading = false;
  }
}

document.addEventListener("keydown", (event) => {
  const cityInput = document.getElementById("cityInput");
  if (!cityInput) return;

  const activeTag = document.activeElement?.tagName;
  const typingInInput = activeTag === "INPUT" || activeTag === "TEXTAREA";

  if (event.key === "/" && !typingInInput) {
    event.preventDefault();
    cityInput.focus();
    cityInput.select();
    return;
  }

  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    cityInput.focus();
    cityInput.select();
    return;
  }

  if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
    event.preventDefault();
    runSearch(cityInput.value.trim());
  }
});

function bootFromCache() {
  const cached = localStorage.getItem(storageKeys.cache);
  if (!cached) return;
  try {
    const parsed = JSON.parse(cached);
    renderAll(parsed);
  } catch {
    localStorage.removeItem(storageKeys.cache);
  }
}

dom.addFavoriteBtn.addEventListener("click", () => {
  if (!state.city) return;
  pushUnique(storageKeys.favorites, state.city);
  updateSidebarLists();
});

setTheme();
renderHeaderUI();
updateSidebarLists();
bindSidebarNav();
bootFromCache();

if (!state.currentPayload) {
  dom.emptyState.classList.remove("hidden");
}
