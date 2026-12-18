import { formatTime } from './timer'

const MARKS = Array.from({ length: 60 }, (_, i) => i)

/** The kitchen timer: a coloured band that shrinks towards twelve o'clock. */
export default function Dial({ left, total }: { left: number; total: number }) {
  const text = formatTime(left)
  return (
    <div className="dial">
      <svg viewBox="-100 -100 200 200" aria-hidden="true">
        <circle className="face" r="98" />
        <circle className="band" r="64" pathLength="1" strokeDasharray={`${left / total} 2`} transform="rotate(-90)" />
        {MARKS.map((mark) => (
          <line key={mark} y1="-94" y2={mark % 5 ? -90 : -86} transform={`rotate(${mark * 6})`} />
        ))}
        <circle className="knob" r="46" />
      </svg>
      <p className={text.length > 5 ? 'time long' : 'time'} role="timer">{text}</p>
    </div>
  )
}
