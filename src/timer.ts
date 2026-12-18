// The timer as plain data and functions. All times are in milliseconds.
// It remembers the moment it ends instead of counting ticks, so late or missing ticks cannot make it wrong.

export const SECOND = 1000
export const MINUTE = 60 * SECOND
export const HOUR = 60 * MINUTE
export const LONGEST = 100 * HOUR - SECOND // 99:59:59

export type Timer = {
  /** The full length of one round. */
  total: number
  /** The time left while it is not running. */
  left: number
  /** The clock time at which it ends, or null while it is not running. */
  endsAt: number | null
  repeat: boolean
  /** Rounds finished since the timer was last set or reset. */
  rounds: number
}

export const newTimer = (total: number, repeat = false): Timer => ({ total, left: total, endsAt: null, repeat, rounds: 0 })

export const remaining = ({ left, endsAt }: Timer, now: number) => (endsAt === null ? left : Math.max(0, endsAt - now))

export function start(timer: Timer, now: number): Timer {
  if (timer.endsAt !== null) return timer
  return { ...timer, endsAt: now + (timer.left || timer.total) }
}

export const pause = (timer: Timer, now: number): Timer => ({ ...timer, left: remaining(timer, now), endsAt: null })

export const reset = (timer: Timer): Timer => newTimer(timer.total, timer.repeat)

/** Gives the current round more time, running or not. */
export function addTime(timer: Timer, extra: number, now: number): Timer {
  const left = Math.min(LONGEST, remaining(timer, now) + extra)
  return { ...timer, left, total: Math.max(timer.total, left), endsAt: timer.endsAt === null ? null : now + left }
}

/** Ends the round when its time has come. Repeating keeps its rhythm, even after hours of sleep. */
export function tick(timer: Timer, now: number): Timer {
  const { endsAt, total, repeat, rounds } = timer
  if (endsAt === null || now < endsAt) return timer
  if (!repeat) return { ...timer, left: 0, endsAt: null, rounds: rounds + 1 }
  const passed = Math.floor((now - endsAt) / total) + 1
  return { ...timer, endsAt: endsAt + passed * total, rounds: rounds + passed }
}

/** Reads "25" as minutes, "1:30" as minutes and seconds, "1:30:00" with hours. Anything else is undefined. */
export function parseTime(text: string): number | undefined {
  const match = /^(?:(?:(\d{1,2}):)?(\d{1,2}):([0-5]\d)|(\d{1,4}))$/.exec(text.trim())
  if (!match) return undefined
  const [hours, minutes, seconds, onlyMinutes] = match.slice(1).map((part) => Number(part ?? 0))
  if (match[1] && minutes > 59) return undefined
  const time = hours * HOUR + (minutes + onlyMinutes) * MINUTE + seconds * SECOND
  return time >= SECOND && time <= LONGEST ? time : undefined
}

/** "25:00" or "1:30:00". Rounds up, so it shows 0:00 only when the time is really over. */
export function formatTime(time: number) {
  const all = Math.ceil(time / SECOND)
  const two = (value: number) => String(value).padStart(2, '0')
  const [hours, minutes, seconds] = [Math.floor(all / 3600), Math.floor(all / 60) % 60, all % 60]
  return hours ? `${hours}:${two(minutes)}:${two(seconds)}` : `${minutes}:${two(seconds)}`
}

const isTime = (value: unknown, least: number): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value >= least && value <= LONGEST

/** Checks a timer from the browser's storage, which anyone can edit. */
export function parseTimer(data: unknown): Timer | undefined {
  const { total, left, endsAt, repeat, rounds } = (data ?? {}) as Partial<Record<keyof Timer, unknown>>
  if (!isTime(total, SECOND) || !isTime(left, 0) || left > total) return undefined
  if (endsAt !== null && !(typeof endsAt === 'number' && Number.isFinite(endsAt) && endsAt <= Date.now() + LONGEST)) return undefined
  if (typeof repeat !== 'boolean' || typeof rounds !== 'number' || !Number.isInteger(rounds) || rounds < 0) return undefined
  return { total, left, endsAt, repeat, rounds }
}

export const parsePresets = (data: unknown): number[] =>
  Array.isArray(data) ? data.filter((item) => isTime(item, SECOND)).slice(0, 12) : []
