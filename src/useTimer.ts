import { useEffect, useRef, useState } from 'react'
import { load, save } from './storage'
import { MINUTE, newTimer, parseTimer, tick, type Timer } from './timer'

/** Keeps a timer going, saves it, and calls onRoundEnd each time a round ends. */
export function useTimer(onRoundEnd: () => void) {
  const [now, setNow] = useState(() => Date.now())
  const [timer, setTimer] = useState(() => tick(parseTimer(load('timer')) ?? newTimer(5 * MINUTE), now))
  const running = timer.endsAt !== null

  /** Changes the timer with one of the functions from timer.ts. */
  function change(update: (timer: Timer, now: number) => Timer) {
    const time = Date.now()
    setNow(time)
    setTimer((current) => update(current, time))
  }

  useEffect(() => save('timer', timer), [timer])

  useEffect(() => {
    if (!running) return
    const worker = new Worker(new URL('./ticker.ts', import.meta.url), { type: 'module' })
    worker.onmessage = () => {
      const time = Date.now()
      setNow(time)
      setTimer((current) => tick(current, time))
    }
    return () => worker.terminate()
  }, [running])

  const knownRounds = useRef(timer.rounds)
  useEffect(() => {
    if (timer.rounds > knownRounds.current) onRoundEnd()
    knownRounds.current = timer.rounds
  }, [timer.rounds, onRoundEnd])

  return { timer, now, change }
}
