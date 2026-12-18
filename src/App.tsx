import { useCallback, useEffect, useState, type FormEvent } from 'react'
import Dial from './Dial'
import { allowSound, ring } from './sound'
import { load, save } from './storage'
import { addTime, formatTime, MINUTE, newTimer, parsePresets, parseTime, pause, remaining, reset, start } from './timer'
import { useTimer } from './useTimer'

const BUILT_IN = [5 * MINUTE, 15 * MINUTE, 25 * MINUTE, 60 * MINUTE]

export default function App() {
  const [sound, setSound] = useState(() => load('sound') !== false)
  const [presets, setPresets] = useState(() => parsePresets(load('presets')))
  const [problem, setProblem] = useState(false)
  useEffect(() => save('sound', sound), [sound])
  useEffect(() => save('presets', presets), [presets])

  const { timer, now, change } = useTimer(useCallback(() => void (sound && ring()), [sound]))
  const { total, repeat, rounds } = timer
  const running = timer.endsAt !== null
  const left = remaining(timer, now)
  const over = !running && left === 0

  useEffect(() => {
    document.title = over ? 'Time is up' : running ? `${formatTime(left)} left` : 'Countdown timer'
  }, [over, running, left])

  const toggle = () => change(running ? pause : start)

  useEffect(() => {
    window.addEventListener('click', allowSound)
    window.addEventListener('keydown', allowSound)
    return () => {
      window.removeEventListener('click', allowSound)
      window.removeEventListener('keydown', allowSound)
    }
  }, [])

  // Space and R work anywhere, except where the key already means something.
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return
      if ((event.target as Element).closest?.('input, button')) return
      if (event.code === 'Space') toggle()
      else if (event.key.toLowerCase() === 'r') change(reset)
      else return
      event.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  function setTime(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const time = parseTime(String(new FormData(form).get('time')))
    setProblem(time === undefined)
    if (time === undefined) return
    change(() => newTimer(time, repeat))
    form.reset()
  }

  const isKnown = BUILT_IN.includes(total) || presets.includes(total)

  return (
    <main className={over ? 'over' : undefined}>
      <h1>Countdown timer</h1>
      <Dial left={left} total={total} />

      <div className="controls">
        <p className="status" role="status">
          {over ? 'Time is up' : running ? (repeat ? `Running, round ${rounds + 1}` : 'Running') : left < total ? 'Paused' : 'Ready'}
        </p>
        <div className="row">
          <button className="main" onClick={toggle}>{running ? 'Pause' : over ? 'Start again' : left < total ? 'Continue' : 'Start'}</button>
          <button onClick={() => change(reset)}>Reset</button>
          <button onClick={() => change((current, time) => addTime(current, MINUTE, time))}>+1 min</button>
        </div>

        <form onSubmit={setTime} noValidate>
          <label htmlFor="time">Set a time</label>
          <div className="row">
            <input
              id="time"
              name="time"
              placeholder="10 or 1:30"
              autoComplete="off"
              maxLength={8}
              aria-invalid={problem}
              aria-describedby="time-help"
              onChange={() => setProblem(false)}
            />
            <button>Set</button>
          </div>
          <p id="time-help" className={problem ? 'problem' : undefined} role={problem ? 'alert' : undefined}>
            {problem ? 'Write minutes, like 10, or minutes and seconds, like 1:30.' : '10 is ten minutes. 1:30 is a minute and a half.'}
          </p>
        </form>

        <div className="row" role="group" aria-label="Quick times">
          {[...BUILT_IN, ...presets].map((time) => (
            <span key={time} className="preset">
              <button aria-pressed={time === total} onClick={() => change(() => newTimer(time, repeat))}>{formatTime(time)}</button>
              {!BUILT_IN.includes(time) && (
                <button aria-label={`Remove ${formatTime(time)}`} onClick={() => setPresets(presets.filter((item) => item !== time))}>×</button>
              )}
            </span>
          ))}
          {!isKnown && presets.length < 12 && (
            <button className="text" onClick={() => setPresets([...presets, total])}>Keep {formatTime(total)}</button>
          )}
        </div>

        <div className="row">
          <label className="check">
            <input type="checkbox" checked={repeat} onChange={() => change((current) => ({ ...current, repeat: !current.repeat }))} />
            Repeat
          </label>
          <label className="check">
            <input type="checkbox" checked={sound} onChange={() => setSound(!sound)} />
            Sound
          </label>
        </div>
        <p className="keys"><kbd>Space</kbd> starts and pauses, <kbd>R</kbd> resets.</p>
      </div>
    </main>
  )
}
