import { expect, it } from 'vitest'
import { addTime, formatTime, HOUR, LONGEST, MINUTE, newTimer, parsePresets, parseTime, parseTimer, pause, remaining, reset, SECOND, start, tick } from './timer'

const T = 1_800_000_000_000

it('is right however late the ticks come', () => {
  const timer = start(newTimer(10 * MINUTE), T)
  expect(remaining(tick(timer, T + 7 * MINUTE), T + 7 * MINUTE)).toBe(3 * MINUTE)
  expect(tick(timer, T + 8 * HOUR)).toMatchObject({ left: 0, endsAt: null, rounds: 1 })
})

it('pauses, continues and resets', () => {
  const paused = pause(start(newTimer(MINUTE), T), T + 20 * SECOND)
  expect(remaining(paused, T + HOUR)).toBe(40 * SECOND)
  expect(remaining(start(paused, T + HOUR), T + HOUR + 10 * SECOND)).toBe(30 * SECOND)
  expect(reset(paused)).toEqual(newTimer(MINUTE))
})

it('starts again from the full time after it ended', () => {
  const ended = tick(start(newTimer(MINUTE), T), T + MINUTE)
  expect(start(ended, T + HOUR).endsAt).toBe(T + HOUR + MINUTE)
})

it('does not move the end when start is pressed twice', () => {
  const timer = start(newTimer(MINUTE), T)
  expect(start(timer, T + 5 * SECOND)).toBe(timer)
})

it('keeps its rhythm when repeating, even after sleep', () => {
  const timer = start(newTimer(MINUTE, true), T)
  expect(tick(timer, T + MINUTE + 150)).toMatchObject({ endsAt: T + 2 * MINUTE, rounds: 1 })
  expect(tick(timer, T + 10.5 * MINUTE)).toMatchObject({ endsAt: T + 11 * MINUTE, rounds: 10 })
})

it('adds time while running and after the end, up to the longest time', () => {
  const running = addTime(start(newTimer(MINUTE), T), MINUTE, T + 30 * SECOND)
  expect(remaining(running, T + 30 * SECOND)).toBe(90 * SECOND)
  expect(running.total).toBeGreaterThanOrEqual(90 * SECOND)
  const ended = tick(start(newTimer(5 * MINUTE), T), T + HOUR)
  expect(addTime(ended, MINUTE, T + HOUR)).toMatchObject({ left: MINUTE, total: 5 * MINUTE, endsAt: null })
  expect(addTime(newTimer(LONGEST), MINUTE, T).left).toBe(LONGEST)
})

it.each([
  ['25', 25 * MINUTE],
  ['90', 90 * MINUTE],
  ['1:30', 90 * SECOND],
  ['0:05', 5 * SECOND],
  ['90:00', 90 * MINUTE],
  ['1:30:00', 90 * MINUTE],
  [' 99:59:59 ', LONGEST],
  ['0', undefined],
  ['0:00', undefined],
  ['1:5', undefined],
  ['1:75', undefined],
  ['1:75:00', undefined],
  ['9999', undefined],
  ['-5', undefined],
  ['1.5', undefined],
  ['ten', undefined],
  ['', undefined],
])('reads %j', (text, expected) => expect(parseTime(text)).toBe(expected))

it('shows zero only when the time is over', () => {
  expect([0, 1, 1000, 1001, 5 * MINUTE, HOUR, LONGEST].map(formatTime)).toEqual(['0:00', '0:01', '0:01', '0:02', '5:00', '1:00:00', '99:59:59'])
})

it('accepts its own saved timer and refuses damaged ones', () => {
  const running = start(newTimer(MINUTE, true), Date.now())
  expect(parseTimer(JSON.parse(JSON.stringify(running)))).toEqual(running)
  const bad = [null, 'x', {}, { ...running, total: 0 }, { ...running, left: 2 * MINUTE }, { ...running, endsAt: 'soon' }, { ...running, endsAt: 1e300 }, { ...running, rounds: -1 }]
  for (const data of bad) expect(parseTimer(data)).toBeUndefined()
  expect(parsePresets([MINUTE, 'x', -1, null])).toEqual([MINUTE])
  expect(parsePresets({})).toEqual([])
})
