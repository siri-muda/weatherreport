export function renderHourlyForecast(forecastDay, unit) {
  const nowHour = new Date().getHours();
  const next24 = forecastDay.hour
    .slice(nowHour)
    .concat(forecastDay.hour.slice(0, Math.max(0, 24 - (24 - nowHour))));
  const u = unit === "C" ? "degC" : "degF";

  return next24
    .slice(0, 24)
    .map((hour) => {
      const t = unit === "C" ? hour.temp_c : hour.temp_f;
      const label = new Date(hour.time).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit"
      });
      return `
        <article class="forecast-item">
          <div>${label}</div>
          <img src="https:${hour.condition.icon}" alt="${hour.condition.text}" />
          <strong>${t}${u}</strong>
          <div class="muted">${hour.chance_of_rain}% rain</div>
        </article>
      `;
    })
    .join("");
}

export function renderDailyForecast(days, unit) {
  const u = unit === "C" ? "degC" : "degF";
  return days
    .map((day) => {
      const date = new Date(day.date).toLocaleDateString(undefined, {
        weekday: "short",
        month: "short",
        day: "numeric"
      });
      const max = unit === "C" ? day.day.maxtemp_c : day.day.maxtemp_f;
      const min = unit === "C" ? day.day.mintemp_c : day.day.mintemp_f;
      return `
        <article class="daily-item">
          <strong>${date}</strong>
          <div class="daily-item__meta">
            <img src="https:${day.day.condition.icon}" alt="${day.day.condition.text}" />
            <span>${day.day.condition.text}</span>
          </div>
          <span>${max}${u} / ${min}${u}</span>
        </article>
      `;
    })
    .join("");
}
