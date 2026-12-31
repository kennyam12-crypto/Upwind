
// UPWIND — Mathematical Engine V1.0
const ROUND_CONFIG = {
  1: { wordLength: 5, letterCount: 8 },
  2: { wordLength: 6, letterCount: 9 }
};

let currentRound = 1;
const LETTERS = {
  A: 2, E: 1, I: 3,
  C: 7, N: 4, R: 5,
  S: 8, T: 6, P: 9
};

const MULTIPLIERS = [2, 5, 1, 3, 4, 8];

let selected = [];
let bankedScore = 0;
const discoveredWords = new Set();
// Calculate word score
function calculateScore(word) {
  return [...word].reduce((total, letter, i) => {
    return total + LETTERS[letter] * MULTIPLIERS[i];
  }, 0);
}

// Display the six playing positions
function renderBoard() {
  const board = document.getElementById("board");
  board.innerHTML = "";

  MULTIPLIERS.forEach((value, i) => {
    const tile = document.createElement("button");
   tile.innerHTML = `<span class="multiplier">×${value}</span><span class="board-letter">${selected[i] || "_"}</span>`; 
    board.appendChild(tile);
  });

  document.getElementById("score").textContent =
  calculateScore(selected.join("")) || "";
}

// Display the nine keyboard letters
function renderKeyboard() {
  const keyboard = document.getElementById("keyboard");
  keyboard.innerHTML = "";

  let entries = Object.entries(LETTERS);
const history = new Set();
history.add(entries.map(e => e[0]).join(""));

const random = createDailyRandom(
  JSON.stringify(entries)
);

for (let n = 0; n < discoveredWords.size; n++) {
  let next;
  let signature;
  let moved;

  do {
    next = [...entries];

    for (let i = next.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [next[i], next[j]] = [next[j], next[i]];
    }

    signature = next.map(e => e[0]).join("");
    moved = next.filter(
      (e, i) => e[0] !== entries[i][0]
    ).length;

  } while (
    history.has(signature) ||
    moved < Math.ceil(entries.length / 2)
  );

  history.add(signature);
  entries = next;
}

entries.forEach(([letter, value]) => {
    const key = document.createElement("button");
    key.innerHTML = `<span class="key-letter">${letter}</span><span class="key-value">${value}</span>`;
    key.disabled = selected.includes(letter);

    key.onclick = () => {
     if (selected.length < ROUND_CONFIG[currentRound].wordLength) { 
        selected.push(letter);
        renderBoard();
        renderKeyboard();
      }
    };

    keyboard.appendChild(key);
  });
}

// Remove the last selected letter
document.getElementById("backspace").onclick = () => {
  selected.pop();
  renderBoard();
  renderKeyboard();
};

// Initialize game
renderBoard();
renderKeyboard();

// Expanded UPWIND dictionary
let DICTIONARY = currentRound === 1 ? UPWIND_DICTIONARY_5 : UPWIND_DICTIONARY;

// Find playable words

function getValidWords() {
  return [...DICTIONARY].filter(word =>
    [...word].every(letter =>
      Object.hasOwn(LETTERS, letter)
    )
  );
}

// Calculate the maximum possible score

function updatePuzzleStats() {
  const words = getValidWords();

  const maximum = Math.max(
    0, ...words.map(calculateScore)
  );

  document.getElementById("word-count").textContent =
    words.length;

  document.getElementById("max-score").textContent =
    maximum;

  return maximum;
}

// Validate submitted words

let vocabularyBonus = 0;

document.getElementById("submit").onclick = () => {
  const word = selected.join("");
  const message = document.getElementById("message");

  function showWordToast(text) {
     selected.length = 0;
  renderBoard();
  renderKeyboard(); 
  message.textContent = "";

  document.getElementById("upwind-word-toast")?.remove();

  const toast = document.createElement("div");
  toast.id = "upwind-word-toast";
  toast.textContent = text;
  document.body.appendChild(toast);

  setTimeout(() => toast.remove(), 3000);
}

if (word.length !== ROUND_CONFIG[currentRound].wordLength) {
  showWordToast(currentRound === 1 ? "Enter five letters." : "Enter six letters.");
  return;
}

if (!DICTIONARY.has(word)) {
  showWordToast("Word not currently supported.");
  return;
}

if (discoveredWords.has(word)) {
  showWordToast("Word already banked.");
  return;
}

  discoveredWords.add(word);
  if (currentRound === 1) {
  if (upwindDeadline - Date.now() <= 180000 && discoveredWords.size > 1) {
    vocabularyBonus += 5;
  }
} else {
  vocabularyBonus = Math.max(0, discoveredWords.size - 1) * 5;
}

  const score = calculateScore(word);
  const maximum = updatePuzzleStats();
  const percent = (score / maximum * 100).toFixed(1);
bankedScore = Math.max(bankedScore, score);
document.getElementById("banked-score").textContent = bankedScore || "";
document.getElementById("banked-percent").textContent =
  bankedScore > 0 ? (bankedScore / maximum * 100).toFixed(1) + "% of maximum" : "";

document.getElementById("words-discovered").textContent =
  [...discoveredWords].join(" · ");

document.getElementById("vocabulary-bonus").textContent =
  vocabularyBonus > 0 ? "+" + vocabularyBonus : "";

document.getElementById("total-score").textContent =
  (bankedScore + vocabularyBonus) || "";
const totalScore = bankedScore + vocabularyBonus;
const victory = totalScore >= maximum;
const margin = maximum > 0
  ? ((totalScore - maximum) / maximum) * 100
  : 0;

const marginDisplay = document.getElementById("performance-margin");

marginDisplay.textContent =
  margin > 0
    ? margin.toFixed(1) + "% ABOVE TARGET"
    : margin < 0
    ? Math.abs(margin).toFixed(1) + "% BELOW TARGET"
    : "TARGET MET";

marginDisplay.style.color =
  margin >= 0 ? "#35B779" : "#FF5055";

marginDisplay.style.display = totalScore > 0 ? "block" : "none";
document.getElementById("total-score").style.color =
  victory ? "#35B779" : "#FF5252";
  document.getElementById("total-score-label").textContent =
  victory ? "VICTORY!" : "TOTAL SCORE";

document.getElementById("total-score-label").style.color =
  victory ? "#D4AF37" : "#e8dfc8";


clearTimeout(message.upwindTimeout);
message.textContent = word + " — " + score + " points";

if (score === maximum) {
  message.textContent += " — PERFECT!";
}

message.upwindTimeout = setTimeout(() => {
  message.textContent = "";
}, 3000);

  selected.length = 0;
  renderBoard();
  renderKeyboard();

};

updatePuzzleStats();

// Randomization Engine V1.0
function getDailyDate() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/New_York",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).format(new Date());
}

function createDailyRandom(date) {
  let seed = 0;
  for (const char of date) {
    seed = (Math.imul(31, seed) + char.charCodeAt(0)) >>> 0;
  }
  return function () {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

let puzzleRandom = Math.random;


function shuffleValues(values) {
  const result = [...values];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(puzzleRandom() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
}

document.getElementById("new-puzzle").onclick = () => {
  DICTIONARY = currentRound === 1 ? UPWIND_DICTIONARY_5 : UPWIND_DICTIONARY;

    const requireS = currentRound === 1
  ? puzzleRandom() < 0.65
  : null;

const alphabet = requireS === false
  ? "ABCDEFGHIJKLMNOPQRTUVWXYZ"
  : "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

const previous = puzzleRandom === Math.random ? Object.keys(LETTERS).sort().join("") : "";

const words = [...DICTIONARY];

const seedWords = requireS === null
  ? words
  : words.filter(word => word.includes("S") === requireS);
  let chosen = null;

  for (let attempt = 0; attempt < 3000; attempt++) {
    const seed = seedWords[Math.floor(puzzleRandom() * seedWords.length)];

    const remaining = [...alphabet].filter(letter =>
      !seed.includes(letter)
    );

    const candidate = shuffleValues([
      ...seed,
      ...shuffleValues(remaining).slice(0, ROUND_CONFIG[currentRound].letterCount - seed.length)
    ]);

    if (candidate.slice().sort().join("") === previous) {
      continue;
    }

    const pool = new Set(candidate);

    const valid = words.filter(word =>
      [...word].every(letter => pool.has(letter))
    );

    if (valid.length >= 25) {
      chosen = candidate;
      break;
    }
  }


  if (!chosen) {
    document.getElementById("message").textContent =
      "Please try NEW PUZZLE again.";
    return;
  }

  const values = shuffleValues(
    [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
  );

  Object.keys(LETTERS).forEach(letter => {
    delete LETTERS[letter];
  });

  chosen.forEach((letter, i) => {
    LETTERS[letter] = values[i];
  });

  const multipliers = shuffleValues(
    [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
  );

 MULTIPLIERS.splice(0, MULTIPLIERS.length, ...multipliers.slice(0, ROUND_CONFIG[currentRound].wordLength)); 
document.documentElement.style.setProperty("--word-length", ROUND_CONFIG[currentRound].wordLength);
document.documentElement.style.setProperty("--letter-count", ROUND_CONFIG[currentRound].letterCount);
  selected = [];
bankedScore = 0;
document.getElementById("banked-score").textContent = 0;
  document.getElementById("message").textContent = "";

  renderBoard();
  renderKeyboard();
  updatePuzzleStats();
};
// UPWIND Gameplay Timer

let upwindClock = null;
let upwindDeadline = 0;
let upwindPlaying = false;

const startButton = document.getElementById("start-game");
const newButton = document.getElementById("new-puzzle");
const timerDisplay = document.getElementById("timer");
const gameKeyboard = document.getElementById("keyboard");
const bankButton = document.getElementById("submit");
const backButton = document.getElementById("backspace");
function canShareDaily() {
  const r1 = window.upwindDailyResults?.[1];
  const r2 = window.upwindDailyResults?.[2];
  return !!(r1 && r2 && (r1.finalScore >= r1.maximumScore || r2.finalScore >= r2.maximumScore));
}


function prepareGame() {
  document.getElementById("invite-button").style.display = "none";
 document.getElementById("reply-button").style.display = "none"; 
  document.getElementById("rules-button").style.display = "";
document.getElementById("rules-button").style.visibility = "visible";
document.getElementById("daily-challenge-link").style.display = "none";
document.getElementById("results-screen").style.display = "none";
document.getElementById("game").classList.remove("show-results");
document.querySelectorAll("#score-panel, #vocabulary-panel, #total-score-panel, #keyboard, #controls").forEach(panel => {
  panel.style.display = "none";
});
  discoveredWords.clear();
  vocabularyBonus = 0;
document.getElementById("score").textContent = "";
document.getElementById("banked-score").textContent = "";
  document.getElementById("banked-percent").textContent = "";
document.getElementById("words-discovered").textContent = "";
document.getElementById("vocabulary-bonus").textContent = "";
document.getElementById("total-score").textContent = "";
document.getElementById("total-score").style.color = "#FF5252";
document.getElementById("performance-margin").style.display = "none";
document.getElementById("total-score-label").textContent = "TOTAL SCORE";

document.getElementById("total-score-label").style.color = "#e8dfc8";
document.getElementById("current-score-label").textContent = "Current Score";
document.getElementById("score").style.display = "";
document.getElementById("top-five-words").style.display = "none";
document.getElementById("top-five-words").innerHTML = "";

  document.getElementById("share-button").style.display = canShareDaily() ? "" : "none";
window.upwindFinalResult = null;
  clearInterval(upwindClock);
  upwindPlaying = false;
  timerDisplay.textContent = "10:00";
document.getElementById("timer-panel").style.display = "none";
  timerDisplay.classList.remove("urgent");
  gameKeyboard.style.visibility = "hidden";
  gameKeyboard.inert = true;
  startButton.style.display = "";
  startButton.textContent = "BEGIN";
  newButton.style.display = "none";
  bankButton.disabled = true;
  backButton.disabled = true;
}

function finishGame() {
    window.upwindFinalResult = {
    bestScore: bankedScore,
    maximumScore: updatePuzzleStats(),
    wordsDiscovered: discoveredWords.size,
    validWords: getValidWords().length,
    bonus: vocabularyBonus,
    finalScore: bankedScore + vocabularyBonus
  };
  const result = window.upwindFinalResult;
  if (!isDailyPuzzle && challengeSeed && practiceSeed === challengeSeed && currentRound === challengeRound) {
  if (localStorage.getItem(challengeResultKey) === null) {
    localStorage.setItem(challengeResultKey, String(result.finalScore));
  }
}
const margin = result.maximumScore > 0
  ? ((result.finalScore - result.maximumScore) / result.maximumScore) * 100
  : 0;
const resultsScreen = document.getElementById("results-screen");
const victory = result.finalScore >= result.maximumScore;
const marginDisplay = document.getElementById("performance-margin");

marginDisplay.textContent =
  margin > 0
    ? margin.toFixed(1) + "% ABOVE TARGET"
    : margin < 0
    ? Math.abs(margin).toFixed(1) + "% BELOW TARGET"
    : "TARGET MET";

marginDisplay.style.color =
  margin >= 0 ? "#35B779" : "#FF5055";

marginDisplay.style.display = "block";
if (isDailyPuzzle) {
  recordUpwindPerformance(window.upwindFinalResult, currentRound);
  window.upwindDailyResults = window.upwindDailyResults || {};
  window.upwindDailyResults[currentRound] = {
    ...window.upwindFinalResult
  };
  localStorage.setItem(dailyStorageKey + "-results", JSON.stringify(window.upwindDailyResults));
submitRankingScore(currentRound, window.upwindFinalResult.finalScore).then(async (submitted) => {
  if (!submitted) return;
  await refreshDailyRanking();
});
}
  clearInterval(upwindClock);
  upwindPlaying = false;
  document.getElementById("rules-button").style.visibility = "visible";
  timerDisplay.textContent = "00:00";
  selected.length = 0;
renderBoard();
renderKeyboard();
const topFive = getValidWords()
  .map(word => ({
    word,
    score: calculateScore(word)
  }))
  .sort((a, b) => b.score - a.score)
  .slice(0, 5);

document.getElementById("current-score-label").textContent = "TOP FIVE WORDS";
document.getElementById("score").style.display = "none";

const topList = document.getElementById("top-five-words");
topList.innerHTML = "";

topFive.forEach(item => {
  const entry = document.createElement("div");
  entry.className = "top-word";

  if (discoveredWords.has(item.word)) {
    entry.classList.add("found-word");
  }

  if (item.score === topFive[0].score) {
    entry.classList.add("best-word");
  }

  entry.textContent = item.word + " · " + item.score;
  topList.appendChild(entry);
});

topList.style.display = "";
 resultsScreen.innerHTML = `
  <div class="result-heading">${victory ? "VICTORY!" : "FINAL SCORE"}</div>
  <div class="result-score ${victory ? 'victory-pulse' : ''}">${result.finalScore}</div>
  <div class="result-margin" style="color:${marginDisplay.style.color}">${marginDisplay.textContent}</div>
  <div class="result-grid">
    <div class="result-label">Banked Score<span class="result-value">${result.bestScore}</span></div>
    <div class="result-label">Maximum Word Score<span class="result-value">${result.maximumScore}</span></div>
    <div class="result-label">Words Discovered<span class="result-value">${result.wordsDiscovered} / ${result.validWords}</span></div>
    <div class="result-label">Vocabulary Bonus<span class="result-value">+${result.bonus}</span></div>
  </div>
  <div class="result-top-five">TOP FIVE WORDS<div class="result-word-row">${topFive.map(item => `<div class="result-word"><span style="${discoveredWords.has(item.word) ? "color:#35b97c;" : ""}">${item.word}</span><span>${item.score}</span></div>`).join("")}</div></div>
  <div class="result-letters">${Object.keys(LETTERS).map(letter => `<span>${letter}</span>`).join("")}</div>
`;
resultsScreen.style.display = "block";
document.getElementById("game").classList.add("show-results");
  document.getElementById("invite-button").style.display = isDailyPuzzle ? "none" : "";
  document.getElementById("reply-button").style.display = (!isDailyPuzzle && practiceSeed === challengeSeed && challengeRound === currentRound) ? "" : "none";
  gameKeyboard.inert = true;
  gameKeyboard.querySelectorAll("button").forEach(button => {
    button.disabled = true;
  });
  bankButton.disabled = true;
  backButton.disabled = true;
 const round2Pending =
  window.upwindDailyResults?.[1] &&
  !window.upwindDailyResults?.[2];
document.getElementById("rules-button").style.display = isDailyPuzzle ? "" : "none";
document.getElementById("rules-button").style.visibility = "visible";
document.getElementById("invite-button").style.display = isDailyPuzzle ? "none" : "";
document.getElementById("reply-button").style.display = (!isDailyPuzzle && practiceSeed === challengeSeed && challengeRound === currentRound) ? "" : "none";
document.getElementById("daily-challenge-link").style.display = (!isDailyPuzzle && practiceSeed === challengeSeed && challengeRound === currentRound) ? "" : "none";
startButton.style.display =
  round2Pending ? "" : "none";

if (round2Pending) {
  startButton.textContent = "ROUND 2";
}
  document.getElementById("message").textContent = "";
if (currentRound === 1 && isDailyPuzzle) {
  startButton.textContent = "ROUND 2";
  document.getElementById("share-button").style.display = "none";
 document.getElementById("practice-2").style.display = "";
  document.getElementById("practice-1").style.display = "";
  return;
}

if (isDailyPuzzle) {
  localStorage.setItem(dailyStorageKey, "completed");
}

document.getElementById("share-button").style.display =
  canShareDaily() ? "" : "none";

document.getElementById("practice-1").style.display = "";
document.getElementById("practice-2").style.display = "";
if (!isDailyPuzzle) refreshDailyRanking();
}

function updateClock() {
  const remaining = Math.max(0,
    Math.ceil((upwindDeadline - Date.now()) / 1000));

  const minutes = Math.floor(remaining / 60);
  const seconds = remaining % 60;

  timerDisplay.textContent =
    String(minutes).padStart(2, "0") + ":" +
    String(seconds).padStart(2, "0");
document.getElementById("timer-panel").style.display = remaining <= 180 ? "" : "none";
  timerDisplay.classList.toggle("urgent", remaining <= 30);

  if (remaining === 0) finishGame();
}

startButton.onclick = () => {
  if (upwindPlaying) return;
 if (
  startButton.textContent.trim() === "ROUND 2" &&
  window.upwindDailyResults?.[1] &&
  !window.upwindDailyResults?.[2]
) {
  currentRound = 2;
  isDailyPuzzle = true;
  puzzleRandom = createDailyRandom(dailyPuzzleDate + "-round2");
  newButton.click();
  puzzleRandom = Math.random;
  return;
}
  upwindPlaying = true;
document.getElementById("daily-summary").style.display = "none";
  document.querySelectorAll("#score-panel, #vocabulary-panel, #total-score-panel, #keyboard, #controls").forEach(panel => {
  panel.style.display = "";
  panel.style.visibility = "visible";
});
  document.getElementById("rules-button").style.visibility = "hidden";
 upwindDeadline = Date.now() + (currentRound === 1 ? 300000 : 600000); 
  document.getElementById("practice-1").style.display = "none";
document.getElementById("practice-2").style.display = "none";
  startButton.style.display = "none";
  gameKeyboard.style.visibility = "visible";
  gameKeyboard.inert = false;
  bankButton.disabled = false;
  backButton.disabled = false;
  upwindClock = setInterval(updateClock, 100);
};

newButton.addEventListener("click", prepareGame);
const dailyPuzzleDate = getDailyDate();
const dailyStorageKey = "upwind-daily-" + dailyPuzzleDate;
window.upwindDailyResults = JSON.parse(localStorage.getItem(dailyStorageKey + "-results") || "{}");
const rankingAPI = "https://upwind-rankings-api.kennyam12.workers.dev";

let rankingPlayerId = localStorage.getItem("upwind-player-id");

if (!rankingPlayerId) {
  rankingPlayerId = crypto.randomUUID();
  localStorage.setItem("upwind-player-id", rankingPlayerId);
}

async function submitRankingScore(round, score) {
  try {
    const response = await fetch(rankingAPI + "/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        puzzle_date: dailyPuzzleDate,
        player_id: rankingPlayerId,
        round: round,
        score: score
      })
    });
    if (!response.ok) return null;
    return await response.json();
  } catch (error) {
    console.warn("Ranking submission unavailable", error);
    return null;
  }
}

async function getDailyRanking() {
  try {
    const response = await fetch(
      rankingAPI + "/rank?date=" +
      encodeURIComponent(dailyPuzzleDate) +
      "&player_id=" + encodeURIComponent(rankingPlayerId),
      { cache: "no-store" }
    );
    if (!response.ok) return null;
    return await response.json();
  } catch (error) {
    console.warn("Ranking unavailable", error);
    return null;
  }
}
const dailyRound1Done = !!window.upwindDailyResults[1];
const dailyRound2Done = !!window.upwindDailyResults[2];
const dailyComplete = (dailyRound1Done && dailyRound2Done) ||
  !!localStorage.getItem(dailyStorageKey);

let isDailyPuzzle = !dailyComplete;

puzzleRandom = isDailyPuzzle
  ? createDailyRandom(dailyPuzzleDate)
  : Math.random;

newButton.click();
puzzleRandom = Math.random;

if (dailyComplete || dailyRound1Done) {
  document.getElementById("practice-1").style.display = "";
  document.getElementById("practice-2").style.display = "";

  startButton.style.display = dailyComplete ? "none" : "";
  startButton.textContent = "ROUND 2";
}
function updatePracticeLabel() {
  document.getElementById("practice-label").style.display = isDailyPuzzle ? "none" : "block";
}
async function refreshDailyRanking() {
  const summary = document.getElementById("daily-summary");
  const display = document.getElementById("daily-ranking");
  const score = document.getElementById("daily-combined-score");
  if (!summary || !display || !score) return;

  if (upwindPlaying) {
    summary.style.display = "none";
    return;
  }

  const r1 = window.upwindDailyResults?.[1]?.finalScore;
  const r2 = window.upwindDailyResults?.[2]?.finalScore;
  const hasLocalScores = Number.isSafeInteger(r1) &&
    Number.isSafeInteger(r2) && r1 >= 0 && r2 >= 0;

  if (hasLocalScores) {
    score.textContent = "Today's Combined Score: " + (r1 + r2);
    summary.style.display = "block";
  } else {
    summary.style.display = "none";
  }
  display.textContent = "";

  const ranking = await getDailyRanking();
  if (upwindPlaying) return;

  if (ranking && Number.isSafeInteger(ranking.rank) &&
      Number.isSafeInteger(ranking.total) &&
      Number.isSafeInteger(ranking.score)) {
    score.textContent = "Today's Combined Score: " + ranking.score;
    display.textContent = "Day’s Rank: " + ranking.rank + " of " + ranking.total;
    summary.style.display = "block";
  } else if (hasLocalScores) {
    display.textContent = "Day’s Rank: temporarily unavailable";
  }
}

window.addEventListener("focus", refreshDailyRanking);

document.addEventListener("visibilitychange", () => {
  if (!document.hidden) refreshDailyRanking();
});

window.addEventListener("pageshow", refreshDailyRanking);
updatePracticeLabel();
newButton.addEventListener("click", updatePracticeLabel);
// UPWIND Practice Buttons
let practiceSeed = "";

function startPractice(round, seed = null) {
  if (upwindPlaying) return;
  isDailyPuzzle = false;
  currentRound = round;
  practiceSeed = seed || String(Date.now());
  puzzleRandom = createDailyRandom(practiceSeed);
  newButton.click();
  puzzleRandom = Math.random;
}

document.getElementById("practice-1").onclick = () => startPractice(1);
document.getElementById("practice-2").onclick = () => startPractice(2);
// UPWIND Rules Panel

document.getElementById("rules-button").onclick = () => {
  document.getElementById("rules-panel").showModal();
};

document.getElementById("close-rules").onclick = () => {
  document.getElementById("rules-panel").close();
};
// UPWIND Graphical Share Card
document.getElementById("share-button").onclick = async () => {
  const r1 = window.upwindDailyResults?.[1];
const r2 = window.upwindDailyResults?.[2];

if (!r1 || !r2) return;

const win1 = r1.finalScore >= r1.maximumScore;
const win2 = r2.finalScore >= r2.maximumScore;

if (!win1 && !win2) return;

const combinedScore = r1.finalScore + r2.finalScore;

  const canvas = document.createElement("canvas");
  canvas.width = 900;
  canvas.height = 600;

  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#142630";
  ctx.fillRect(0, 0, 900, 600);
ctx.translate(0, -15);
  function text(value, x, y, size, color, align = "left", font = "Arial") {
    ctx.font = size + "px " + font;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.fillText(value, x, y);
  }

  function divider(y) {
    ctx.strokeStyle = "#405762";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(45, y);
    ctx.lineTo(855, y);
    ctx.stroke();
  }

  const cream = "#E8DCC2";
  const green = "#35B779";
  const gold = "#DDB83E";

  text("U P W 🌪️ N D", 450, 75, 48, cream, "center", "Georgia");
text(new Date(dailyPuzzleDate + "T12:00:00").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }).toUpperCase(), 450, 115, 21, "#91C4CE", "center");

  divider(145);

 function drawRound(r, win, x, round) {
  text("ROUND " + round, x, 190, 26, cream, "center");

  text(win ? "VICTORY!" : "TOTAL SCORE",
    x, 230, 24, win ? gold : cream, "center");

  text(String(r.finalScore), x, 290, 54,
    win ? green : "#FF5252", "center");

  text("Best Word: " + r.bestScore + " / " + r.maximumScore,
    x, 335, 22, cream, "center");

  text("Words Discovered: " + r.wordsDiscovered + " / " + r.validWords,
    x, 370, 22, cream, "center");

  text("Vocabulary Bonus: +" + r.bonus,
    x, 405, 22, "#91C4CE", "center");
}

drawRound(r1, win1, 235, 1);
drawRound(r2, win2, 665, 2);

divider(435);

text("COMBINED SCORE", 450, 480, 25, green, "center");
text(String(combinedScore), 450, 555, 64, green, "center"); 
text("upwind.today", 450, 582, 22, "#91C4CE", "center");
  const data = canvas.toDataURL("image/png");
  const bytes = Uint8Array.from(
    atob(data.split(",")[1]),
    c => c.charCodeAt(0)
  );

  const file = new File([bytes], "UPWIND-Results.png", {
    type: "image/png"
  });

  try {
    if (navigator.share && navigator.canShare &&
        navigator.canShare({ files: [file] })) {
      await navigator.share({
        files: [file],
        title: "UPWIND",
url: "https://upwind.today"
      });
      return;
    }
  } catch (error) {
    if (error.name === "AbortError") return;
  }

  const link = document.createElement("a");
  link.href = data;
  link.download = "UPWIND-Results.png";
  document.body.appendChild(link);
  link.click();
  link.remove();
};

function getUpwindHistory() {
  try {
    return JSON.parse(localStorage.getItem("upwind-performance-history") || "[]");
  } catch {
    return [];
  }
}

function recordUpwindPerformance(result, round) {
  if (!result || result.maximumScore <= 0) return;

  const history = getUpwindHistory();
  const margin = ((result.finalScore - result.maximumScore) / result.maximumScore) * 100;

  history.push({
    round: Number(round),
    margin: margin,
    victory: result.finalScore >= result.maximumScore,
    date: Date.now()
  });

  localStorage.setItem("upwind-performance-history", JSON.stringify(history));
}

function displayUpwindNumbers(filter = "all") {
  const history = getUpwindHistory().filter(item =>
    filter === "all" || item.round === Number(filter)
  );

  const average = items => items.length
    ? items.reduce((sum, item) => sum + item.margin, 0) / items.length
    : null;

  function showMargin(id, value) {
    const el = document.getElementById(id);
    el.textContent = value === null ? "—" :
      (value > 0 ? "+" : "") + value.toFixed(1) + "%";
    el.style.color = value === null ? "#91C5CF" :
      value >= 0 ? "#35B779" : "#FF5055";
  }

  document.getElementById("stats-played").textContent = history.length;

  document.getElementById("stats-win-rate").textContent = history.length
    ? (history.filter(item => item.victory).length / history.length * 100).toFixed(1) + "%"
    : "—";

  showMargin("stats-last-five", average(history.slice(-5)));
  showMargin("stats-last-thirty", average(history.slice(-30)));
  showMargin("stats-best", history.length
    ? Math.max(...history.map(item => item.margin))
    : null);

  document.querySelectorAll("#numbers-filters button").forEach(button => {
    button.classList.toggle("active", button.dataset.round === filter);
  });
}

document.getElementById("numbers-button").addEventListener("click", () => {
  displayUpwindNumbers("all");
  document.getElementById("numbers-panel").showModal();
});

document.getElementById("close-numbers").addEventListener("click", () => {
  document.getElementById("numbers-panel").close();
});

document.querySelectorAll("#numbers-filters button").forEach(button => {
  button.addEventListener("click", () => {
    displayUpwindNumbers(button.dataset.round);
  });
});
document.getElementById("invite-button").onclick = async () => {
  if (isDailyPuzzle || !practiceSeed || !window.upwindFinalResult) return;

  const score = window.upwindFinalResult.finalScore;
    const link = new URL("https://challenge.upwind.today/");
  link.searchParams.set("challenge", practiceSeed);
  link.searchParams.set("round", currentRound);
  link.searchParams.set("score", score);

  const message = `UPW🌪️ND CHALLENGE\n\n🟢 MY SCORE: ${score}\n\nCan you beat me? Let's play!\n\nTry the same puzzle and see how we compare!\n\n`;
  try {
    const canvas = createInviteGraphic(score);
    const blob = await new Promise(resolve =>
      canvas.toBlob(resolve, "image/png")
    );
    const file = new File([blob], "UPWIND-Challenge.png", {
      type: "image/png"
    });

    if (navigator.canShare && navigator.canShare({
      files: [file]
    })) {
      await navigator.share({
        files: [file],
        url: link.href
      });
      return;
    }
  } catch (error) {
    if (error.name === "AbortError") return;
  }
  try {
    if (navigator.share) {
      await navigator.share({
        text: message,
        url: link.href
      });
      return;
    }
  } catch (error) {
    if (error.name === "AbortError") return;
  }

  try {
    await navigator.clipboard.writeText(message + link.href);
    alert("Challenge invitation copied!");
  } catch {
    window.prompt("Copy your challenge invitation:", message + link.href);
  }
};

const challengeParams = new URLSearchParams(window.location.search);
const challengeSeed = challengeParams.get("challenge");
const challengeRound = Number(challengeParams.get("round"));
const challengeResultKey = "upwind-challenge-result:" + challengeRound + ":" + challengeSeed;
if (challengeSeed && [1, 2].includes(challengeRound)) {
  if (localStorage.getItem(challengeResultKey) !== null) {
    alert("You have already completed this challenge. Your original score is preserved.");
    window.location.replace("https://upwind.today/");
  } else {
    startPractice(challengeRound, challengeSeed);
  }
}
document.getElementById("reply-button").onclick = async () => {
  if (isDailyPuzzle || practiceSeed !== challengeSeed || currentRound !== challengeRound || !window.upwindFinalResult) return;
  if (!challengeParams.has("score") || !Number.isFinite(Number(challengeParams.get("score")))) return;

  const originalScore = Number(challengeParams.get("score"));
  const savedScore = localStorage.getItem(challengeResultKey);
if (savedScore === null) return;
const myScore = Number(savedScore);
  const difference = myScore - originalScore;

  let outcome = difference > 0
    ? `I beat your score by ${difference} points!`
    : difference < 0
    ? `You beat me by ${Math.abs(difference)} points!`
    : "It's a tie!";

  const message = `UPW🌪️ND CHALLENGE\n\nYOUR SCORE: ${originalScore}\n\n🟢 MY SCORE: ${myScore}\n\n${outcome}`;

  try {
    if (navigator.share) {
      await navigator.share({ text: message });
      return;
    }
  } catch (error) {
    if (error.name === "AbortError") return;
  }

  try {
    await navigator.clipboard.writeText(message);
    alert("Challenge reply copied!");
  } catch {
    window.prompt("Copy your challenge reply:", message);
  }
};
function createInviteGraphic(score) {
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 1240;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#14232F";
  ctx.fillRect(0, 0, 1200, 1240);
  ctx.translate(60, 0);
  ctx.textAlign = "center";

  function write(text, y, size, color, bold = false) {
    ctx.fillStyle = color;
    ctx.font = `${bold ? "bold " : ""}${size}px Arial`;
    ctx.fillText(text, 540, y);
  }

  write("UPW🌪️ND", 150, 110, "#E8DFC8", true);
  write("VOCABULARY UNLEASHED", 220, 34, "#91C5CF");

  ctx.strokeStyle = "#415966";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(100, 280);
  ctx.lineTo(980, 280);
  ctx.stroke();

  write("MY SCORE", 385, 44, "#91C5CF");
  write(String(score), 620, 240, "#35B97C", true);
  write("Can you beat me?", 765, 72, "#E8DFC8", true);
  write("Same puzzle. Your turn.", 850, 48, "#E8DFC8");
  write("Play it. Beat it. Pass it on.", 965, 54, "#35B97C", true);

  ctx.strokeStyle = "#91C5CF";
  ctx.strokeRect(200, 1020, 680, 100);
  write("TAP BELOW ↓", 1085, 42, "#91C5CF", true);
  write("upwind.today", 1195, 40, "#91C5CF");

  return canvas;
}
