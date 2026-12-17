// 1. Quiz Questions (8 questions)
const questions = [
  { q: "Which CSS property controls space inside a border?", opts: ["margin", "padding", "gap", "outline"], ans: 1 },
  { q: "Which HTML tag is used for the largest heading?", opts: ["<h6>", "<head>", "<h1>", "<header>"], ans: 2 },
  { q: "Which Flexbox property aligns items on the main axis?", opts: ["align-items", "justify-content", "flex-wrap", "order"], ans: 1 },
  { q: "What does DOM stand for?", opts: ["Document Object Model", "Data Object Mode", "Design Order Map", "Document Open Method"], ans: 0 },
  { q: "Which CSS unit represents a fraction of free space in Grid?", opts: ["px", "rem", "fr", "%"], ans: 2 },
  { q: "Which JS method selects the first matching element?", opts: ["getElements", "querySelector", "selectOne", "findNode"], ans: 1 },
  { q: "Which property makes an image cover its box without stretching?", opts: ["object-fit: cover", "image-size: fill", "fit: crop", "box-fit: cover"], ans: 0 },
  { q: "Which property is safest to set user text without XSS?", opts: ["innerHTML", "outerHTML", "textContent", "insertHTML"], ans: 2 }
];

// 2. Emojis grouped by category
const emojis = {
  Faces: [
    { char: "😀", name: "smile happy" },
    { char: "😎", name: "cool" },
    { char: "🥳", name: "party" },
    { char: "🔥", name: "fire" },
    { char: "🚀", name: "rocket" }
  ],
  Animals: [
    { char: "🐶", name: "dog" },
    { char: "🐱", name: "cat" },
    { char: "🦊", name: "fox" },
    { char: "🐼", name: "panda" },
    { char: "🦁", name: "lion" }
  ],
  Food: [
    { char: "🍕", name: "pizza" },
    { char: "🍔", name: "burger" },
    { char: "🍩", name: "donut" },
    { char: "🍎", name: "apple" },
    { char: "☕", name: "coffee" }
  ]
};

// 3. Starter Leaderboard
let leaderboard = [
  { name: "Priya 😎", score: 96 },
  { name: "Karan 🚀", score: 74 },
  { name: "Meera 🐼", score: 61 },
  { name: "Dev 🍕", score: 50 }
];

// 4. Game Variables
let currentQ = 0;
let score = 0;
let streak = 0;
let timeLimit = 15;
let timeLeft = 15;
let timer = null;
let isLocked = false;
let lastSavedId = null;
let currentCategory = "Faces";

// 5. Get HTML Elements
const startScreen = document.getElementById("start-screen");
const quizScreen = document.getElementById("quiz-screen");
const resultScreen = document.getElementById("result-screen");

const difficultySelect = document.getElementById("difficulty");
const progressText = document.getElementById("q-progress");
const timerText = document.getElementById("timer-text");
const timerBar = document.getElementById("timer-bar");
const questionText = document.getElementById("question-text");
const optionsBox = document.getElementById("options-box");
const scoreText = document.getElementById("score-text");
const streakText = document.getElementById("streak-text");
const finalScoreText = document.getElementById("final-score");

const playerNameInput = document.getElementById("player-name");
const leaderboardList = document.getElementById("leaderboard-list");
const emojiToggleBtn = document.getElementById("emoji-toggle");
const emojiPanel = document.getElementById("emoji-panel");
const emojiGrid = document.getElementById("emoji-grid");
const emojiSearch = document.getElementById("emoji-search");

// --- SCREEN SWITCHER ---
function showScreen(screenToShow) {
  startScreen.classList.add("hidden");
  quizScreen.classList.add("hidden");
  resultScreen.classList.add("hidden");
  screenToShow.classList.remove("hidden");
}

// --- START QUIZ ---
function startQuiz() {
  currentQ = 0;
  score = 0;
  streak = 0;
  timeLimit = Number(difficultySelect.value);

  scoreText.textContent = "Score: 0";
  streakText.textContent = "";
  showScreen(quizScreen);
  showQuestion();
}

// --- SHOW QUESTION & TIMER ---
function showQuestion() {
  clearInterval(timer); // Stop previous timer first
  isLocked = false;
  timeLeft = timeLimit;

  const qData = questions[currentQ];
  progressText.textContent = "Q" + (currentQ + 1) + "/" + questions.length;
  questionText.textContent = qData.q;
  optionsBox.innerHTML = "";

  // Create 4 option buttons
  for (let i = 0; i < qData.opts.length; i++) {
    const btn = document.createElement("button");
    btn.className = "opt-btn";
    btn.dataset.index = i;
    btn.textContent = (i + 1) + ". " + qData.opts[i];
    optionsBox.appendChild(btn);
  }

  updateTimer();

  timer = setInterval(function () {
    timeLeft = timeLeft - 1;
    updateTimer();

    if (timeLeft <= 0) {
      clearInterval(timer);
      checkAnswer(-1); // Time ran out
    }
  }, 1000);
}

function updateTimer() {
  timerText.textContent = "Time left: " + timeLeft + "s";
  let percent = (timeLeft / timeLimit) * 100;
  timerBar.style.width = percent + "%";
}

// --- CHECK ANSWER ---
function checkAnswer(chosenIndex) {
  if (isLocked) {
    return; // Ignore extra clicks
  }
  isLocked = true;
  clearInterval(timer);

  const correctIndex = questions[currentQ].ans;
  const allButtons = optionsBox.querySelectorAll(".opt-btn");

  // Always highlight the right answer in green
  allButtons[correctIndex].classList.add("correct");

  if (chosenIndex === correctIndex) {
    streak = streak + 1;
    let points = 10 + timeLeft;

    if (streak >= 3) {
      points = points * 2; // Double points on 3+ streak
    }

    score = score + points;
    if (navigator.vibrate) navigator.vibrate(100);
  } else {
    streak = 0;
    if (chosenIndex >= 0) {
      allButtons[chosenIndex].classList.add("wrong");
    }
    if (navigator.vibrate) navigator.vibrate([100, 50, 100]);
  }

  scoreText.textContent = "Score: " + score;
  if (streak >= 3) {
    streakText.textContent = "🔥 " + streak + " Streak (2x)!";
  } else {
    streakText.textContent = "";
  }

  // Wait 1 second, then move to next question
  setTimeout(function () {
    currentQ = currentQ + 1;
    if (currentQ < questions.length) {
      showQuestion();
    } else {
      finalScoreText.textContent = "Your Score: " + score;
      showScreen(resultScreen);
    }
  }, 1000);
}

// --- CLICK ON OPTIONS (Event Delegation) ---
optionsBox.addEventListener("click", function (event) {
  if (event.target.classList.contains("opt-btn")) {
    let index = Number(event.target.dataset.index);
    checkAnswer(index);
  }
});

// --- KEYBOARD SUPPORT (1-4 & Escape) ---
document.addEventListener("keydown", function (event) {
  let quizIsOpen = !quizScreen.classList.contains("hidden");

  if (quizIsOpen) {
    if (event.key === "1") checkAnswer(0);
    if (event.key === "2") checkAnswer(1);
    if (event.key === "3") checkAnswer(2);
    if (event.key === "4") checkAnswer(3);
  }

  if (event.key === "Escape") {
    emojiPanel.classList.add("hidden");
  }
});

// --- LEADERBOARD ---
function showLeaderboard() {
  // Sort highest score first
  leaderboard.sort(function (a, b) {
    return b.score - a.score;
  });

  const top5 = leaderboard.slice(0, 5);
  const medals = ["🥇", "🥈", "🥉"];
  leaderboardList.innerHTML = "";

  for (let i = 0; i < top5.length; i++) {
    const player = top5[i];
    const li = document.createElement("li");

    if (player.id && player.id === lastSavedId) {
      li.classList.add("highlight");
    }

    let rank = (i + 1) + ".";
    if (i < 3) {
      rank = medals[i];
    }

    const nameSpan = document.createElement("span");
    nameSpan.textContent = rank + " " + player.name;

    const scoreSpan = document.createElement("span");
    scoreSpan.textContent = player.score;

    li.appendChild(nameSpan);
    li.appendChild(scoreSpan);
    leaderboardList.appendChild(li);
  }
}

document.getElementById("save-score-btn").addEventListener("click", function () {
  let name = playerNameInput.value.trim();
  if (name === "") {
    name = "Player";
  }

  lastSavedId = Date.now();
  leaderboard.push({ id: lastSavedId, name: name, score: score });
  playerNameInput.value = "";
  emojiPanel.classList.add("hidden");
  showLeaderboard();
});

// --- EMOJI PICKER ---
function showEmojis() {
  const search = emojiSearch.value.trim().toLowerCase();
  let list = [];

  if (search === "") {
    list = emojis[currentCategory];
  } else {
    // Search across all categories
    const allCats = ["Faces", "Animals", "Food"];
    for (let c = 0; c < allCats.length; c++) {
      const catList = emojis[allCats[c]];
      for (let i = 0; i < catList.length; i++) {
        if (catList[i].name.includes(search)) {
          list.push(catList[i]);
        }
      }
    }
  }

  emojiGrid.innerHTML = "";
  for (let i = 0; i < list.length; i++) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "emoji-btn";
    btn.textContent = list[i].char;

    btn.addEventListener("click", function () {
      playerNameInput.value = playerNameInput.value + btn.textContent;
      playerNameInput.focus();
    });

    emojiGrid.appendChild(btn);
  }
}

emojiToggleBtn.addEventListener("click", function () {
  emojiPanel.classList.toggle("hidden");
  showEmojis();
});

const tabButtons = document.querySelectorAll(".tab-btn");
for (let i = 0; i < tabButtons.length; i++) {
  tabButtons[i].addEventListener("click", function () {
    for (let j = 0; j < tabButtons.length; j++) {
      tabButtons[j].classList.remove("active");
    }
    this.classList.add("active");
    currentCategory = this.dataset.cat;
    emojiSearch.value = "";
    showEmojis();
  });
}

emojiSearch.addEventListener("input", showEmojis);

// Close emoji picker if clicked outside
document.addEventListener("click", function (event) {
  if (!emojiPanel.contains(event.target) && event.target !== emojiToggleBtn) {
    emojiPanel.classList.add("hidden");
  }
});

// --- BUTTONS ---
document.getElementById("start-btn").addEventListener("click", startQuiz);
document.getElementById("play-again-btn").addEventListener("click", function () {
  showScreen(startScreen);
});

// Show leaderboard when page loads
showLeaderboard();
