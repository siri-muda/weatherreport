export function renderHeader({ unit, isDark }) {
  return `
    <div class="header">
      <div class="search-row">
        <input id="cityInput" class="input" placeholder="Search city (e.g., London, Chennai, Tokyo)" aria-label="Search city weather" />
        <button id="searchBtn" class="btn" aria-label="Search weather">Search</button>
        <button id="locateBtn" class="btn btn--outline" aria-label="Use current location">Use My Location</button>
      </div>
      <div class="toggles">
     <button id="unitToggle" class="btn btn--outline">Unit: ${unit === "C" ? "degC" : "degF"}</button>
      </div>
    </div>
  `;
}
