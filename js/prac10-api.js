// ===== PART A: POKEMON APP =====
const typeColors = {
  electric: "#fef9c3",
  fire: "#ffedd5",
  water: "#dbeafe",
  grass: "#dcfce7",
  psychic: "#fce7f3",
  normal: "#f1f5f9",
  bug: "#ecfccb",
  poison: "#f3e8ff",
  ground: "#fef3c7"
};

let currentPage = 0; // 0 = first 12 Pokemon
let team = [];

const pokeForm = document.getElementById("poke-form");
const pokeInput = document.getElementById("poke-input");
const pokeLoading = document.getElementById("poke-loading");
const pokeError = document.getElementById("poke-error");
const pokeResult = document.getElementById("poke-result");
const pokeGrid = document.getElementById("poke-grid");
const prevBtn = document.getElementById("prev-btn");
const nextBtn = document.getElementById("next-btn");
const pageNum = document.getElementById("page-num");
const teamBar = document.getElementById("team-bar");
const teamCount = document.getElementById("team-count");

// Search a single Pokemon
async function searchPokemon(name) {
  const cleanName = name.trim().toLowerCase();
  if (cleanName === "") return;

  pokeError.classList.add("hidden");
  pokeResult.innerHTML = "";
  pokeLoading.classList.remove("hidden");

  try {
    const response = await fetch("https://pokeapi.co/api/v2/pokemon/" + encodeURIComponent(cleanName));

    if (!response.ok) {
      if (response.status === 404) {
        pokeError.textContent = "Pokémon not found. Check the spelling.";
      } else {
        pokeError.textContent = "Something went wrong. Please try again.";
      }
      pokeError.classList.remove("hidden");
      return;
    }

    const data = await response.json();
    showPokemonCard(data);
  } catch (err) {
    pokeError.textContent = "Something went wrong. Check your internet connection.";
    pokeError.classList.remove("hidden");
  } finally {
    pokeLoading.classList.add("hidden");
  }
}

function showPokemonCard(p) {
  const firstType = p.types[0].type.name;
  const bgColor = typeColors[firstType] || "#f8fafc";
  const imgUrl = p.sprites.other["official-artwork"].front_default || p.sprites.front_default;

  // Build types text
  let typeNames = [];
  for (let i = 0; i < p.types.length; i++) {
    typeNames.push(p.types[i].type.name);
  }

  // Build stat bars (max stat = 255)
  let statsHtml = "";
  for (let i = 0; i < p.stats.length; i++) {
    const s = p.stats[i];
    const percent = Math.min(100, Math.round((s.base_stat / 255) * 100));
    statsHtml +=
      '<div class="stat-row">' +
        '<span class="stat-name">' + s.stat.name + '</span>' +
        '<div class="stat-bar-bg"><div class="stat-bar-fill" style="width:' + percent + '%"></div></div>' +
        '<span>' + s.base_stat + '</span>' +
      '</div>';
  }

  pokeResult.innerHTML =
    '<div class="poke-card" style="background:' + bgColor + '">' +
      '<div class="poke-header">' +
        '<img src="' + imgUrl + '" alt="' + p.name + '">' +
        '<div>' +
          '<h2 style="margin:0; text-transform:capitalize;">' + p.name + ' #' + p.id + '</h2>' +
          '<p style="margin:4px 0 10px;">Type: ' + typeNames.join(", ") + '</p>' +
          '<button id="add-team-btn" class="btn">+ Add to Team</button>' +
        '</div>' +
      '</div>' +
      statsHtml +
    '</div>';

  document.getElementById("add-team-btn").addEventListener("click", function () {
    addToTeam(p.name);
  });
}

// Own-design: Team Builder
function addToTeam(name) {
  if (team.length >= 6) {
    alert("Your team is full (max 6 Pokémon).");
    return;
  }
  team.push(name);
  renderTeam();
}

function renderTeam() {
  teamCount.textContent = team.length;
  teamBar.innerHTML = "";

  for (let i = 0; i < team.length; i++) {
    const chip = document.createElement("div");
    chip.className = "team-chip";
    chip.textContent = team[i];

    const removeBtn = document.createElement("button");
    removeBtn.textContent = "×";
    removeBtn.addEventListener("click", function () {
      team.splice(i, 1);
      renderTeam();
    });

    chip.appendChild(removeBtn);
    teamBar.appendChild(chip);
  }
}

// Browse 12 Pokemon at the same time using Promise.all
async function loadBrowsePage() {
  const offset = currentPage * 12;
  pokeGrid.innerHTML = "Loading...";
  pageNum.textContent = "Page " + (currentPage + 1);
  prevBtn.disabled = currentPage === 0;

  try {
    const res = await fetch("https://pokeapi.co/api/v2/pokemon?limit=12&offset=" + offset);
    if (!res.ok) throw new Error("Failed");
    const listData = await res.json();

    // Fetch all 12 details in parallel
    const promises = [];
    for (let i = 0; i < listData.results.length; i++) {
      promises.push(fetch(listData.results[i].url).then(function (r) { return r.json(); }));
    }
    const details = await Promise.all(promises);

    pokeGrid.innerHTML = "";
    for (let i = 0; i < details.length; i++) {
      const p = details[i];
      const card = document.createElement("div");
      card.className = "mini-card";
      card.innerHTML = '<img src="' + p.sprites.front_default + '" alt="' + p.name + '"><div>' + p.name + '</div>';
      card.addEventListener("click", function () {
        showPokemonCard(p);
      });
      pokeGrid.appendChild(card);
    }
  } catch (err) {
    pokeGrid.innerHTML = "Could not load Pokémon list.";
  }
}

pokeForm.addEventListener("submit", function (e) {
  e.preventDefault();
  searchPokemon(pokeInput.value);
});

prevBtn.addEventListener("click", function () {
  if (currentPage > 0) {
    currentPage--;
    loadBrowsePage();
  }
});

nextBtn.addEventListener("click", function () {
  currentPage++;
  loadBrowsePage();
});

// ===== PART B: WEATHER APP =====
const weatherForm = document.getElementById("weather-form");
const cityInput = document.getElementById("city-input");
const weatherLoading = document.getElementById("weather-loading");
const weatherError = document.getElementById("weather-error");
const weatherResult = document.getElementById("weather-result");

function getWeatherInfo(code) {
  if (code === 0) return { emoji: "☀️", text: "Clear sky" };
  if (code <= 3) return { emoji: "⛅", text: "Cloudy" };
  if (code <= 48) return { emoji: "🌫️", text: "Fog" };
  if (code <= 67 || (code >= 80 && code <= 82)) return { emoji: "🌧️", text: "Rain" };
  if (code <= 77) return { emoji: "❄️", text: "Snow" };
  return { emoji: "⛈️", text: "Thunderstorm" };
}

async function searchWeather(city) {
  const cleanCity = city.trim();
  weatherError.classList.add("hidden");
  weatherResult.innerHTML = "";

  // Error 1: Empty input
  if (cleanCity === "") {
    weatherError.textContent = "Please enter a city name.";
    weatherError.classList.remove("hidden");
    return;
  }

  weatherLoading.classList.remove("hidden");

  try {
    // Step 1: Geocoding (City -> Latitude & Longitude)
    const geoRes = await fetch(
      "https://geocoding-api.open-meteo.com/v1/search?name=" + encodeURIComponent(cleanCity) + "&count=1"
    );
    if (!geoRes.ok) throw new Error("Network error");
    const geoData = await geoRes.json();

    // Error 2: City not found
    if (!geoData.results || geoData.results.length === 0) {
      weatherError.textContent = "City not found. Check the spelling.";
      weatherError.classList.remove("hidden");
      return;
    }

    const place = geoData.results[0];

    // Step 2: Weather Forecast
    const wUrl =
      "https://api.open-meteo.com/v1/forecast?latitude=" + place.latitude +
      "&longitude=" + place.longitude +
      "&current=temperature_2m,wind_speed_10m,weather_code" +
      "&daily=temperature_2m_max,temperature_2m_min" +
      "&forecast_days=5&timezone=auto";

    const wRes = await fetch(wUrl);
    if (!wRes.ok) throw new Error("Weather error");
    const wData = await wRes.json();

    const info = getWeatherInfo(wData.current.weather_code);

    // 5-day forecast cards
    let daysHtml = "";
    for (let i = 0; i < wData.daily.time.length; i++) {
      const dateObj = new Date(wData.daily.time[i]);
      const dayName = dateObj.toLocaleDateString("en-US", { weekday: "short" });
      const high = Math.round(wData.daily.temperature_2m_max[i]);
      const low = Math.round(wData.daily.temperature_2m_min[i]);

      daysHtml +=
        '<div class="day-card">' +
          '<strong>' + dayName + '</strong>' +
          '<div>' + high + '° / ' + low + '°</div>' +
        '</div>';
    }

    weatherResult.innerHTML =
      '<div class="weather-card">' +
        '<div class="weather-main">' +
          '<div class="weather-emoji">' + info.emoji + '</div>' +
          '<div>' +
            '<h2 style="margin:0;">' + place.name + ', ' + (place.country || "") + '</h2>' +
            '<p class="temp">' + Math.round(wData.current.temperature_2m) + '°C</p>' +
            '<p style="margin:0;">' + info.text + ', wind ' + wData.current.wind_speed_10m + ' km/h</p>' +
          '</div>' +
        '</div>' +
        '<strong>5-Day Forecast (High / Low)</strong>' +
        '<div class="forecast-grid">' + daysHtml + '</div>' +
      '</div>';
  } catch (err) {
    // Error 3: No internet / offline
    weatherError.textContent = "No internet connection or network error. Please check your connection.";
    weatherError.classList.remove("hidden");
  } finally {
    weatherLoading.classList.add("hidden");
  }
}

weatherForm.addEventListener("submit", function (e) {
  e.preventDefault();
  searchWeather(cityInput.value);
});

// Load starter data on page open
loadBrowsePage();
searchPokemon("pikachu");
searchWeather("Jaipur");
