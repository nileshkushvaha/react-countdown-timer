// Runs in a worker. Browsers slow down timers of a page in a background tab, some to once a minute.
// A worker's timers keep going, so the alarm is on time.
setInterval(() => postMessage(null), 200)
