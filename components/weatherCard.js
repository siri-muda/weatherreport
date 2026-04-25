export function renderWeatherCards(data, unit) {
  const u = unit === "C" ? "degC" : "degF";
  const temp = unit === "C" ? data.current.temp_c : data.current.temp_f;
  const feels = unit === "C" ? data.current.feelslike_c : data.current.feelslike_f;

  const cards = [
    { label: "Location", value: `${data.location.name}, ${data.location.country}` },
    { label: "Temperature", value: `${temp}${u}` },
    { label: "Feels Like", value: `${feels}${u}` },
    { label: "Condition", value: data.current.condition.text },
    { label: "Humidity", value: `${data.current.humidity}%` },
    { label: "Wind Speed", value: `${data.current.wind_kph} kph` },
    { label: "Pressure", value: `${data.current.pressure_mb} mb` },
    { label: "UV Index", value: data.current.uv }
  ];

  const weatherIcon = `
    <article class="metric-card">
      <p>Current Icon</p>
      <h3><img src="https:${data.current.condition.icon}" alt="Weather icon" /></h3>
    </article>
  `;

  return (
    cards
      .map(
        (card) => `
          <article class="metric-card">
            <p>${card.label}</p>
            <h3>${card.value}</h3>
          </article>
        `
      )
      .join("") + weatherIcon
  );
}
