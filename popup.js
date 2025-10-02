const timerBtn = document.getElementById("timerBtn");
const resetBtn = document.getElementById("resetBtn");
const timerDisplay = document.getElementById("timerDisplay");

let interval = null;

function formatTime(ms) {
  let totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  totalSeconds %= 3600;
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return [
    hours.toString().padStart(2, "0"),
    minutes.toString().padStart(2, "0"),
    seconds.toString().padStart(2, "0"),
  ].join(":");
}

// Fetch current state from background
function loadState() {
  chrome.runtime.sendMessage({ action: "getState" }, (response) => {
    updateUI(response.totalElapsed, response.isTiming);
    if (response.isTiming) startUIUpdater();
  });
}

// Start updating UI
function startUIUpdater() {
  if (interval) return;
  interval = setInterval(() => {
    chrome.runtime.sendMessage({ action: "getState" }, (response) => {
      updateUI(response.totalElapsed, response.isTiming);
    });
  }, 200);
}

// Stop UI updater
function stopUIUpdater() {
  clearInterval(interval);
  interval = null;
}

// Update timer display and button
function updateUI(totalElapsed, isTiming) {
  timerDisplay.textContent = formatTime(totalElapsed);
  timerBtn.textContent = isTiming ? "Pause" : "Start";
}

// Button click
timerBtn.addEventListener("click", () => {
  chrome.runtime.sendMessage({
    action: timerBtn.textContent === "Start" ? "start" : "pause",
  });
  if (timerBtn.textContent === "Start") {
    timerBtn.textContent = "Pause";
    startUIUpdater();
  } else {
    timerBtn.textContent = "Start";
    stopUIUpdater();
  }
});

// Reset button
resetBtn.addEventListener("click", () => {
  chrome.runtime.sendMessage({ action: "reset" });
  stopUIUpdater();
  updateUI(0, false);
});

// Initialize popup
loadState();
