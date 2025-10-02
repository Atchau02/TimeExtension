let timerId = null;
let startTime;
let elapsedBefore = 0;
let isTiming = false;

// Start the timer
function startTimer() {
  if (timerId) return; // already running
  startTime = Date.now();

  isTiming = true;
  chrome.storage.local.set({ elapsedBefore, isTiming });

  timerId = setInterval(() => {
    const totalElapsed = elapsedBefore + (Date.now() - startTime);
    chrome.storage.local.set({ totalElapsed, isTiming });
  }, 200);
}

// Pause the timer
function pauseTimer() {
  if (!timerId) return;
  clearInterval(timerId);
  timerId = null;

  elapsedBefore += Date.now() - startTime;
  isTiming = false;
  chrome.storage.local.set({ totalElapsed: elapsedBefore, isTiming });
}

// Reset timer
function resetTimer() {
  clearInterval(timerId);
  timerId = null;
  startTime = 0;
  elapsedBefore = 0;
  isTiming = false;
  chrome.storage.local.set({ totalElapsed: 0, isTiming });
}

// Listen to popup messages
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === "start") startTimer();
  else if (message.action === "pause") pauseTimer();
  else if (message.action === "reset") resetTimer();
  else if (message.action === "getState") {
    chrome.storage.local.get(["totalElapsed", "isTiming"], (data) => {
      sendResponse({
        totalElapsed: data.totalElapsed || 0,
        isTiming: data.isTiming || false,
      });
    });
    return true; // indicate async response
  }
});
