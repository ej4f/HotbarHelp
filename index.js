// =========================
// VARIABLES
// =========================
let totalSlots = 9;
let keybinds = JSON.parse(localStorage.getItem("keybinds")) || {};
let round = 1;
let score = 0;
let currentSlot = null;
let timeout = null;

let showBigHint = true;
let soundEnabled = true;
let isPaused = false;

// =========================
// SOUND EFFECTS
// =========================
const sCorrect = new Audio("assets/correct.mp3");
const sWrong = new Audio("assets/wrong.mp3");
const sStage = new Audio("assets/stage.mp3");

// =========================
// SETTINGS PANEL
// =========================
document.getElementById("settings-button").onclick = () => {
    document.getElementById("settings-panel").classList.toggle("hidden");
};

document.getElementById("toggleBigHint").onchange = (e) => {
    showBigHint = e.target.checked;
    document.getElementById("bigHint").classList.toggle("hiddenBigHint", !showBigHint);
};

document.getElementById("toggleSound").onchange = (e) => {
    soundEnabled = e.target.checked;
};

document.getElementById("slotCount").onchange = (e) => {
    totalSlots = parseInt(e.target.value);
    rebuildHotbar();
    renderKeybinds();
};

// =========================
// PAUSE SYSTEM
// =========================
document.getElementById("pause").onclick = () => {
    isPaused = !isPaused;

    document.getElementById("pause").textContent = isPaused ? "Resume" : "Pause";

    if (isPaused) {
        clearTimeout(timeout);
        document.getElementById("status").textContent = "Paused";
        document.getElementById("status").style.opacity = "1";
    } else {
        document.getElementById("status").textContent = "";
        startRound();
    }
};

// =========================
// HOTBAR REBUILD
// =========================
function rebuildHotbar() {
    const hotbar = document.getElementById("hotbar");
    hotbar.innerHTML = "";

    for (let i = 1; i <= totalSlots; i++) {
        const slot = document.createElement("div");
        slot.className = "slot";
        slot.id = "slot" + i;
        slot.textContent = i;
        hotbar.appendChild(slot);
    }
}

// =========================
// KEYBINDS
// =========================
function renderKeybinds() {
    const container = document.getElementById("keybinds");
    container.innerHTML = "";

    for (let i = 1; i <= totalSlots; i++) {
        if (!keybinds["slot" + i]) keybinds["slot" + i] = "Digit" + i;

        const btn = document.createElement("button");
        btn.className = "keybind-button";
        btn.textContent = `Slot ${i}: ${keybinds["slot" + i]}`;
        btn.onclick = () => listenForKey(i, btn);
        container.appendChild(btn);
    }

    localStorage.setItem("keybinds", JSON.stringify(keybinds));
}

function listenForKey(slot, button) {
    button.textContent = "Press a key...";
    function handler(e) {
        keybinds["slot" + slot] = e.code;
        localStorage.setItem("keybinds", JSON.stringify(keybinds));
        renderKeybinds();
        document.removeEventListener("keydown", handler);
    }
    document.addEventListener("keydown", handler);
}

document.getElementById("reset").onclick = () => {
    keybinds = {};
    renderKeybinds();
};

// =========================
// DIFFICULTY
// =========================
function getTimeLimit(round) {
    if (round <= 10) return 3000;
    if (round <= 20) return 2000;
    if (round <= 30) return 1000;
    if (round <= 40) return 500;
    if (round <= 50) return 300;
    return 100;
}

function getStage(round) {
    if (round === 1) return ["Stage 1", "3 seconds"];
    if (round === 11) return ["Stage 2", "2 seconds"];
    if (round === 21) return ["Stage 3", "1 second"];
    if (round === 31) return ["Stage 4", "0.5 seconds"];
    if (round === 41) return ["Stage 5", "0.3 seconds"];
    if (round === 51) return ["Impossible Mode", "0.1 seconds"];
    return null;
}

// =========================
// STAGE FLASH
// =========================
function showStageFlash(title, time) {
    if (isPaused) return;

    const flash = document.getElementById("stageFlash");
    flash.textContent = `${title} — ${time}`;
    flash.classList.remove("hiddenFlash");

    flash.style.opacity = "1";

    if (soundEnabled) sStage.play();

    setTimeout(() => {
        if (isPaused) return;
        flash.style.opacity = "0";
        setTimeout(() => {
            flash.classList.add("hiddenFlash");
            startNormalRound();
        }, 300);
    }, 3000);
}

// =========================
// RESET GAME
// =========================
function resetGame() {
    clearTimeout(timeout);
    score = 0;
    round = 1;
    currentSlot = null;
    isPaused = false;

    document.getElementById("pause").textContent = "Pause";
    document.getElementById("score").textContent = "Score: 0";
    document.getElementById("status").textContent = "";
    document.getElementById("bigHint").textContent = "PRESS: ?";

    document.getElementById("stageFlash").classList.add("hiddenFlash");

    for (let i = 1; i <= totalSlots; i++) {
        const slot = document.getElementById("slot" + i);
        if (slot) slot.classList.remove("active", "correct", "wrong");
    }
}

document.getElementById("resetGame").onclick = resetGame;

// =========================
// NORMAL ROUND
// =========================
function startNormalRound() {
    if (isPaused) return;

    const status = document.getElementById("status");
    status.textContent = `Round ${round}`;
    status.style.opacity = "1";

    document.getElementById("score").textContent = "Score: " + score;

    if (currentSlot) {
        const prev = document.getElementById("slot" + currentSlot);
        if (prev) prev.classList.remove("active");
    }

    currentSlot = Math.floor(Math.random() * totalSlots) + 1;
    document.getElementById("slot" + currentSlot).classList.add("active");

    const key = keybinds["slot" + currentSlot];

    if (showBigHint) {
        const hint = document.getElementById("bigHint");
        hint.classList.remove("hiddenBigHint");
        hint.textContent = "PRESS: " + key;
        hint.style.opacity = "1";
    }

    const timeLimit = getTimeLimit(round);
    timeout = setTimeout(() => {
        if (!isPaused) fail();
    }, timeLimit);
}

// =========================
// MAIN ROUND
// =========================
function startRound() {
    if (isPaused) return;

    const stage = getStage(round);
    if (stage) return showStageFlash(stage[0], stage[1]);

    startNormalRound();
}

// =========================
// SUCCESS / FAIL
// =========================
function success() {
    if (isPaused) return;

    clearTimeout(timeout);
    const slot = document.getElementById("slot" + currentSlot);
    slot.classList.add("correct");

    if (soundEnabled) sCorrect.play();

    score++;
    document.getElementById("score").textContent = "Score: " + score;

    setTimeout(() => {
        slot.classList.remove("correct");
        round++;
        startRound();
    }, 200);
}

function fail() {
    if (isPaused) return;

    const slot = document.getElementById("slot" + currentSlot);
    slot.classList.add("wrong");
    document.getElementById("status").textContent = "Too slow!";

    if (soundEnabled) sWrong.play();

    setTimeout(() => {
        resetGame();
        startRound();
    }, 800);
}

// =========================
// KEY PRESS
// =========================
document.addEventListener("keydown", (e) => {
    if (!currentSlot || isPaused) return;
    if (e.code === keybinds["slot" + currentSlot]) success();
});

// =========================
// START BUTTON
// =========================
document.getElementById("start").onclick = () => {
    resetGame();
    rebuildHotbar();
    renderKeybinds();
    startRound();
};