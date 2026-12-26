// ===== STORAGE HELPERS (Safe Load & Save) =====
function load(key, fallback) {
  try {
    const text = localStorage.getItem(key);
    if (!text) return fallback;
    return JSON.parse(text);
  } catch (err) {
    console.warn("Corrupted data for " + key, err);
    return fallback;
  }
}

function save(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (err) {
    console.warn("Could not save to localStorage:", err);
  }
}

// ===== 1. THEME SWITCH =====
const themeBtn = document.getElementById("theme-btn");
themeBtn.addEventListener("click", function () {
  const current = document.documentElement.dataset.theme;
  const next = current === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  localStorage.setItem("theme", next);
});

// ===== 2. TO-DO LIST (Versioned Key + 2-Tab Sync) =====
const TODO_KEY = "todo-app:v1";
let tasks = load(TODO_KEY, []);

const todoForm = document.getElementById("todo-form");
const todoInput = document.getElementById("todo-input");
const todoList = document.getElementById("todo-list");

function renderTodos() {
  todoList.innerHTML = "";

  for (let i = 0; i < tasks.length; i++) {
    const t = tasks[i];
    const li = document.createElement("li");

    const left = document.createElement("span");
    const box = document.createElement("input");
    box.type = "checkbox";
    box.checked = t.done;
    box.addEventListener("change", function () {
      t.done = box.checked;
      renderTodos();
    });

    const text = document.createElement("span");
    text.textContent = " " + t.text;
    if (t.done) text.className = "done";

    left.appendChild(box);
    left.appendChild(text);

    const del = document.createElement("button");
    del.textContent = "×";
    del.className = "btn-outline";
    del.addEventListener("click", function () {
      tasks.splice(i, 1);
      renderTodos();
    });

    li.appendChild(left);
    li.appendChild(del);
    todoList.appendChild(li);
  }

  save(TODO_KEY, tasks); // Save once at end of render
}

todoForm.addEventListener("submit", function (e) {
  e.preventDefault();
  const text = todoInput.value.trim();
  if (text === "") return;
  tasks.push({ id: Date.now(), text: text, done: false });
  todoInput.value = "";
  renderTodos();
});

document.getElementById("clear-done-btn").addEventListener("click", function () {
  const active = [];
  for (let i = 0; i < tasks.length; i++) {
    if (!tasks[i].done) active.push(tasks[i]);
  }
  tasks = active;
  renderTodos();
});

// Sync when another tab updates localStorage
window.addEventListener("storage", function (e) {
  if (e.key === TODO_KEY) {
    tasks = load(TODO_KEY, []);
    renderTodos();
  }
});

// ===== 3. SAVED LEADERBOARD =====
const LB_KEY = "quiz:leaderboard:v1";
const PLAYER_KEY = "quiz:lastPlayer:v1";
let scores = load(LB_KEY, []);

const lbForm = document.getElementById("lb-form");
const playerName = document.getElementById("player-name");
const playerScore = document.getElementById("player-score");
const lbList = document.getElementById("lb-list");

// Pre-fill last player name
playerName.value = load(PLAYER_KEY, "");

function renderLeaderboard() {
  scores.sort(function (a, b) { return b.score - a.score; });
  lbList.innerHTML = "";
  const top5 = scores.slice(0, 5);

  for (let i = 0; i < top5.length; i++) {
    const li = document.createElement("li");
    li.textContent = (i + 1) + ". " + top5[i].name + " — " + top5[i].score;
    lbList.appendChild(li);
  }
  save(LB_KEY, scores);
}

lbForm.addEventListener("submit", function (e) {
  e.preventDefault();
  const name = playerName.value.trim();
  const sc = Number(playerScore.value);
  if (name === "") return;

  scores.push({ name: name, score: sc });
  save(PLAYER_KEY, name);
  playerScore.value = "";
  renderLeaderboard();
});

document.getElementById("reset-lb-btn").addEventListener("click", function () {
  if (confirm("Are you sure you want to delete all saved scores?")) {
    scores = [];
    localStorage.removeItem(LB_KEY);
    renderLeaderboard();
  }
});

// ===== 4. WEATHER CACHE (10 Minutes) =====
const weatherForm = document.getElementById("weather-form");
const cityInput = document.getElementById("city-input");
const weatherBox = document.getElementById("weather-box");
const cacheStats = document.getElementById("cache-stats");
let savedRequests = 0;

weatherForm.addEventListener("submit", async function (e) {
  e.preventDefault();
  const city = cityInput.value.trim().toLowerCase();
  if (city === "") return;

  const key = "weather:" + city;
  const cached = load(key, null);
  const tenMinutes = 10 * 60 * 1000;

  // Use cached result if less than 10 minutes old
  if (cached && (Date.now() - cached.savedAt) < tenMinutes) {
    savedRequests++;
    cacheStats.textContent = "Network requests saved: " + savedRequests;
    weatherBox.innerHTML =
      "<strong>" + cached.name + "</strong>: " + cached.temp + "°C " +
      '<span class="badge">cached</span>';
    return;
  }

  weatherBox.textContent = "Loading...";
  try {
    const geoRes = await fetch("https://geocoding-api.open-meteo.com/v1/search?name=" + encodeURIComponent(city) + "&count=1");
    const geo = await geoRes.json();
    if (!geo.results) {
      weatherBox.textContent = "City not found.";
      return;
    }

    const place = geo.results[0];
    const wRes = await fetch("https://api.open-meteo.com/v1/forecast?latitude=" + place.latitude + "&longitude=" + place.longitude + "&current=temperature_2m");
    const wData = await wRes.json();

    const entry = {
      name: place.name,
      temp: wData.current.temperature_2m,
      savedAt: Date.now()
    };

    save(key, entry);
    weatherBox.innerHTML = "<strong>" + entry.name + "</strong>: " + entry.temp + "°C (live)";
  } catch (err) {
    weatherBox.textContent = "Error fetching weather.";
  }
});

// ===== 5. OWN-DESIGN: EXPENSE TRACKER (JSON Export & Import) =====
const EXP_KEY = "expenses:v1";
let expenses = load(EXP_KEY, []);

const expForm = document.getElementById("exp-form");
const expTitle = document.getElementById("exp-title");
const expAmount = document.getElementById("exp-amount");
const expList = document.getElementById("exp-list");
const expTotal = document.getElementById("exp-total");

function renderExpenses() {
  expList.innerHTML = "";
  let total = 0;

  for (let i = 0; i < expenses.length; i++) {
    const item = expenses[i];
    total = total + item.amount;

    const li = document.createElement("li");
    li.textContent = item.date + " — " + item.title + " (₹" + item.amount + ")";
    expList.appendChild(li);
  }

  expTotal.textContent = total;
  save(EXP_KEY, expenses);
}

expForm.addEventListener("submit", function (e) {
  e.preventDefault();
  const title = expTitle.value.trim();
  const amount = Number(expAmount.value);
  if (title === "" || amount <= 0) return;

  const today = new Date().toISOString().split("T")[0];
  expenses.push({ date: today, title: title, amount: amount });
  expTitle.value = "";
  expAmount.value = "";
  renderExpenses();
});

// Export to downloadable .json file
document.getElementById("export-btn").addEventListener("click", function () {
  const blob = new Blob([JSON.stringify(expenses, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "expenses.json";
  a.click();
  URL.revokeObjectURL(url);
});

// Import from .json file
document.getElementById("import-file").addEventListener("change", function (e) {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function () {
    try {
      const data = JSON.parse(reader.result);
      if (Array.isArray(data)) {
        expenses = data;
        renderExpenses();
      }
    } catch (err) {
      alert("Invalid JSON file.");
    }
  };
  reader.readAsText(file);
});

// Initial Renders
renderTodos();
renderLeaderboard();
renderExpenses();
