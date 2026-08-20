const API_KEY = "YOUR_OPENWEATHER_API_KEY";
const BASE_URL = "https://api.openweathermap.org/data/2.5/weather";

const form = document.getElementById("searchForm");
const cityInput = document.getElementById("cityInput");
const message = document.getElementById("message");
const panel = document.getElementById("weatherPanel");

const ui = {
  city: document.getElementById("cityName"),
  condition: document.getElementById("condition"),
  icon: document.getElementById("weatherIcon"),
  temp: document.getElementById("temperature"),
  feels: document.getElementById("feelsLike"),
  humidity: document.getElementById("humidity"),
  wind: document.getElementById("wind"),
  pressure: document.getElementById("pressure"),
  visibility: document.getElementById("visibility"),
  updated: document.getElementById("updated"),
  coordinates: document.getElementById("coordinates")
};

const icons = {
  "01": "☀", "02": "◒", "03": "☁", "04": "☁",
  "09": "☂", "10": "☂", "11": "ϟ", "13": "❄", "50": "≋"
};

function showMessage(text = "", type = "") {
  message.textContent = text;
  message.className = type ? `message ${type}` : "message";
}

function setLoading(isLoading) {
  const button = form.querySelector("button");
  button.disabled = isLoading;
  button.innerHTML = isLoading ? "Loading…" : 'Search <span>↗</span>';
}

function renderWeather(data) {
  const weather = data.weather?.[0] ?? {};
  const main = data.main ?? {};
  const wind = data.wind ?? {};

  ui.city.textContent = `${data.name}, ${data.sys?.country ?? ""}`;
  ui.condition.textContent = weather.description ?? "Conditions unavailable";
  ui.icon.textContent = icons[weather.icon?.slice(0, 2)] ?? "◒";
  ui.temp.textContent = Math.round(main.temp);
  ui.feels.textContent = `Feels like ${Math.round(main.feels_like)}°C`;
  ui.humidity.textContent = main.humidity ?? "—";
  ui.wind.textContent = wind.speed ?? "—";
  ui.pressure.textContent = main.pressure ?? "—";
  ui.visibility.textContent = data.visibility ? (data.visibility / 1000).toFixed(1) : "—";
  ui.updated.textContent = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  ui.coordinates.textContent = data.coord
    ? `${data.coord.lat.toFixed(2)}°, ${data.coord.lon.toFixed(2)}°`
    : "Coordinates unavailable";

  panel.classList.remove("hidden");
}

async function fetchWeather(city) {
  if (!city.trim()) {
    showMessage("Please enter a city name.", "error");
    panel.classList.add("hidden");
    return;
  }

  if (API_KEY === "YOUR_OPENWEATHER_API_KEY") {
    showMessage("Add your OpenWeather API key in script.js before searching.", "error");
    panel.classList.add("hidden");
    return;
  }

  setLoading(true);
  showMessage("Fetching live weather data…", "info");

  try {
    const url = `${BASE_URL}?q=${encodeURIComponent(city.trim())}&appid=${API_KEY}&units=metric`;
    const response = await fetch(url);

    if (!response.ok) {
      if (response.status === 404) throw new Error("City not found. Check the spelling and try again.");
      if (response.status === 401) throw new Error("API key rejected. Check your OpenWeather API key.");
      if (response.status === 429) throw new Error("Too many requests. Please try again shortly.");
      throw new Error("Weather service is temporarily unavailable.");
    }

    const data = await response.json();
    renderWeather(data);
    showMessage("");
  } catch (error) {
    console.error("Weather request failed:", error);
    panel.classList.add("hidden");
    showMessage(error.message || "Something went wrong while fetching weather data.", "error");
  } finally {
    setLoading(false);
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  fetchWeather(cityInput.value);
});

cityInput.addEventListener("keydown", (event) => {
  if (event.key === "Escape") cityInput.value = "";
});
