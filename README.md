# React countdown timer

A kitchen timer for the browser. **It stays exact when the tab is in the background, the computer sleeps or the page is reloaded.**

**[Try the live demo →](https://nileshkushvaha.github.io/react-countdown-timer/)**

![React 19](https://img.shields.io/badge/React-19-1d1a10) ![TypeScript](https://img.shields.io/badge/TypeScript-6-1d1a10) [![31 tests](https://img.shields.io/github/actions/workflow/status/nileshkushvaha/react-countdown-timer/tests.yml?branch=main&label=31%20tests)](https://github.com/nileshkushvaha/react-countdown-timer/actions/workflows/tests.yml) [![MIT licence](https://img.shields.io/badge/licence-MIT-d6336c)](LICENSE)

<a href="https://nileshkushvaha.github.io/react-countdown-timer/">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/dark.png">
  <img src="docs/light.png" alt="A round kitchen timer with 17:42 left and a coloured band that shrinks as time passes. Next to it are the buttons, quick times and settings.">
</picture>
</a>

- **Exact:** it remembers when it ends and never counts seconds
- **On time:** the alarm also rings from a background tab
- **Safe to reload:** a running timer goes on where it should be
- **Quick:** type `10` or `1:30`, pick a quick time or keep your own
- **By keyboard too:** <kbd>Space</kbd> starts and pauses, <kbd>R</kbd> resets

## Run it

You need Node.js 22.12 or newer.

```bash
git clone https://github.com/nileshkushvaha/react-countdown-timer.git
cd react-countdown-timer
npm install
npm run dev
```

Open http://localhost:5173.

## Why most countdown timers are wrong

The usual way is to take one second off every time `setInterval` fires. But browsers slow that down in a background tab, and stop it while the computer sleeps. Every late or missing tick makes the timer wrong for good.

| | Counting ticks | This timer |
| --- | --- | --- |
| **What it stores** | Seconds left | The clock time at which it ends |
| **Tab in the background** | Falls behind | Right |
| **Computer sleeps** | Stops | Right as soon as it wakes |
| **Page is reloaded** | Starts over | Goes on |
| **Repeat** | Drifts a little each round | Keeps its rhythm |

Two parts make this work:

1. **The end time.** The time left is always "end minus now", so a late tick only redraws late. See [`src/timer.ts`](src/timer.ts).
2. **A small worker.** It does the ticking, because browsers do not slow down a worker the way they slow down a background page. In a 6:30 test in a hidden tab, the page's own timers ran four times slower, and this one ended 0.16 seconds late. See [`src/ticker.ts`](src/ticker.ts).

## Where things are

```text
src/timer.ts     The timer as plain functions, without React
src/useTimer.ts  Connects it to React, the worker and the saved state
src/ticker.ts    The worker that ticks
src/sound.ts     The bell, made with Web Audio
src/Dial.tsx     The kitchen timer, drawn in SVG
src/App.tsx      The screen
```

## Tests

```bash
npm test
npm run lint
```

The tests cover late ticks, sleep, reloads, repeating, damaged saved data and the keyboard.

## Good to know

- A web page cannot wake a sleeping computer. If the time ends during sleep, the timer says so when the computer wakes.
- Browsers allow sound only after a click or key press. After a reload, click anywhere once to hear the bell.
- It follows the computer's clock. If someone changes the clock, the time left changes too.

---

Built by [Nilesh Kushvaha](https://nileshkushvaha.com), founder of [Cloudsoft Zone](https://www.cloudsoftzone.com).

**Need a web app built or fixed?** [Tell me about it](https://nileshkushvaha.com/#contact).
