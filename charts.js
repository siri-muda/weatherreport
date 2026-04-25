const chartStore = {};

function getCssVar(name) {
  return getComputedStyle(document.body).getPropertyValue(name).trim();
}

function makeChart(canvasId, config) {
  const ctx = document.getElementById(canvasId);
  if (!ctx) return;
  if (chartStore[canvasId]) {
    chartStore[canvasId].destroy();
  }
  chartStore[canvasId] = new Chart(ctx, config);
}

const commonOptions = () => ({
  responsive: true,
  maintainAspectRatio: false,
  animation: { duration: 900, easing: "easeOutQuart" },
  plugins: {
    legend: { labels: { color: getCssVar("--muted") } }
  },
  scales: {
    x: { ticks: { color: getCssVar("--muted") }, grid: { color: "rgba(255,255,255,0.05)" } },
    y: { ticks: { color: getCssVar("--muted") }, grid: { color: "rgba(255,255,255,0.05)" } }
  }
});

export function renderCharts(data) {
  const primary = getCssVar("--primary");
  const secondary = getCssVar("--secondary");
  const success = getCssVar("--success");
  const warning = getCssVar("--warning");

  makeChart("tempChart", {
    type: "line",
    data: {
      labels: data.labels,
      datasets: [
        {
          label: "Temperature",
          data: data.temperature,
          borderColor: primary,
          backgroundColor: "rgba(77,163,255,0.15)",
          fill: true,
          tension: 0.35
        }
      ]
    },
    options: commonOptions()
  });

  makeChart("humidityChart", {
    type: "line",
    data: {
      labels: data.labels,
      datasets: [
        {
          label: "Humidity %",
          data: data.humidity,
          borderColor: secondary,
          backgroundColor: "rgba(127,109,255,0.15)",
          fill: true,
          tension: 0.35
        }
      ]
    },
    options: commonOptions()
  });

  makeChart("windChart", {
    type: "bar",
    data: {
      labels: data.labels,
      datasets: [
        {
          label: "Wind (kph)",
          data: data.wind,
          backgroundColor: success,
          borderRadius: 6
        }
      ]
    },
    options: commonOptions()
  });

  makeChart("rainChart", {
    type: "bar",
    data: {
      labels: data.labels,
      datasets: [
        {
          label: "Rainfall (mm)",
          data: data.rain,
          backgroundColor: warning,
          borderRadius: 6
        }
      ]
    },
    options: commonOptions()
  });
}
