import { isCable, liftHeight, loadStart } from './hoist'
import { Bolt, Cog, ObjectArt, Plank, ink } from './Art'
import { aligned, closed, elapsed, leverPose, pivot, powered, type Timeline } from './chain'
import type { Item, Part } from './missions'

function socket(p: Part) {
  if (p.kind === 'pulley') return { x: p.x + 55, y: p.y + loadStart - liftHeight }
  if (p.kind === 'counterweight') return { x: p.x - 168, y: p.y }
  const x = p.x + (p.kind === 'lever' ? pivot(p) : 0)
  const y = p.y - (p.kind === 'gate' ? 70 : p.kind === 'dropper' ? 44 : 0)
  return { x, y }
}
export function Links({
  pieces,
  events,
  tick,
  selected,
}: {
  pieces: Part[]
  events: Timeline
  tick: number
  selected: number
}) {
  return (
    <g pointerEvents="none">
      {pieces.map((p, i) => {
        if (p.input === undefined) return null
        const source = pieces[p.input]
        if (isCable(source.kind, p.kind)) return null
        const a = socket(source),
          b = socket(p)
        const length = Math.hypot(b.x - a.x, b.y - a.y)
        const angle = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI
        const live = powered(events, p.input, tick)
        const electric = source.kind === 'circuit'
        const bright = i === selected || p.input === selected
        return (
          <g
            key={i}
            transform={`translate(${a.x} ${a.y}) rotate(${angle})`}
            stroke={ink}
            fill="none"
            strokeLinecap="round"
          >
            {bright && <path d={`M0 0H${length}`} stroke="#fff9c8" strokeWidth="17" />}
            <path d={`M0 0H${length}`} strokeWidth="11" />
            {electric ? (
              <>
                <path d={`M0 -2.6H${length}`} stroke={live ? '#ffe942' : '#ff7162'} strokeWidth="3.3" />
                <path d={`M0 2.6H${length}`} stroke={live ? '#fff9a3' : '#78ceff'} strokeWidth="3.3" />
              </>
            ) : (
              <path
                d={`M0 0H${length}`}
                strokeWidth="5"
                strokeDasharray="9 7"
                strokeDashoffset={live ? -tick : 0}
                stroke={live ? '#ffcd49' : '#becde5'}
              />
            )}
            <path
              d="M-7-10 9 0-7 10Z"
              transform={`translate(${length / 2} 0)`}
              fill={live ? '#6cf473' : '#fff8da'}
              strokeWidth="3"
              strokeLinejoin="round"
            />
            {live && <circle cx={((tick % 34) * length) / 34} r="5" fill="#ffffbf" strokeWidth="2" />}
          </g>
        )
      })}
    </g>
  )
}

function Rotation({
  x = 0,
  y = 0,
  sign = 1,
  live = false,
}: {
  x?: number
  y?: number
  sign?: number
  live?: boolean
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${sign} 1)`}>
      <path
        d="M-18 5Q-10-11 7-5L8-13 22 3 2 9 5 2Q-5-3-12 9Z"
        fill={live ? '#74ff70' : '#fff18b'}
        stroke={ink}
        strokeWidth="3"
        strokeLinejoin="round"
      />
    </g>
  )
}

export function DeviceArt({
  p,
  item,
  events = [],
  i = 0,
  tick = 0,
  active = false,
  source,
}: {
  p: Part
  item: Item
  events?: Timeline
  i?: number
  tick?: number
  active?: boolean
  source?: Part
}) {
  const e = events[i]
  const started = e && tick >= e.at
  const unplugged = p.move && p.kind !== 'lever' && p.input === undefined
  const error = unplugged || (started && e.issue)
  const markerY =
    p.kind === 'gate'
      ? -70
      : p.kind === 'dropper'
        ? -43
        : p.kind === 'circuit' && started && e.drive > 0
          ? closed(p)
            ? 21
            : -21
          : 0
  const progress = elapsed(events, i, tick)
  const on = powered(events, i, tick)
  const opening = e?.output ? progress : 0
  const pose = leverPose(p, e, tick)
  const count = p.setting === 1 ? 3 : 2
  const r = count === 3 ? 23 : 34
  const color = error ? '#ff684f' : on ? '#86ff53' : '#aec2d9'
  const wire = on ? '#ffeb52' : '#90dcff'
  const height = p.kind === 'gate' ? 94 : p.kind === 'lever' ? 44 : 56
  return (
    <g stroke={ink} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
      <rect
        x={-p.width / 2 - 9}
        y={-height}
        width={p.width + 18}
        height={height * 2}
        fill={active ? '#fffbd523' : 'transparent'}
        stroke={active ? '#fffade' : 'none'}
        strokeDasharray="9 6"
        rx="14"
      />
      {p.kind === 'lever' && (
        <>
          <path transform={`translate(${pivot(p)})`} d="M0 -6 29 44H-29Z" fill="#749bc5" />
          <path transform={`translate(${pivot(p)})`} d="M-12 32 -1 12" stroke="#dcfaff" />
          <g transform={`translate(${pose.x - p.x} ${pose.y - p.y}) rotate(${pose.angle})`} stroke="none">
            <Plank width={p.width} />
            {[-1, 0, 1].map((n) => (
              <circle key={n} cx={n * p.width * 0.26} r="5" fill="#854b32" />
            ))}
          </g>
          <circle cx={pivot(p)} r="15" fill={on ? '#7def54' : '#f57439'} />
          <Bolt x={pivot(p)} />
          {started && <Rotation y={-39} x={pivot(p)} sign={e.drive} live />}
        </>
      )}
      {p.kind === 'gear' && (
        <>
          <rect x="-55" y="-19" width="110" height="38" rx="14" fill="#607298" />
          {Array.from({ length: count }, (_, n) => (
            <Cog
              key={n}
              r={r}
              x={(n - (count - 1) / 2) * 1.92 * r}
              angle={(n % 2 ? 15 : 0) + progress * (e?.drive ?? 0) * 185 * (n % 2 ? -1 : 1)}
              blue={n % 2 === 0}
            />
          ))}
          <Rotation x={r * (count - 1)} y={-r - 12} sign={started ? e.output : 1} live={!!started} />
        </>
      )}
      {p.kind === 'circuit' && (
        <>
          <rect x="-74" y="-46" width="148" height="92" rx="14" fill="#536694" />
          <rect x="-67" y="-39" width="134" height="78" rx="10" strokeWidth="3" fill="#283450" />
          <path d="M-43 0V-21H-16 M21-21H53V21H21 M-16 21H-43V0" fill="none" strokeWidth="6" stroke={wire} />
          <path d={closed(p) ? 'M-16-21H21' : 'M-16-21 17-39'} stroke="#ffa242" strokeWidth="7" />
          <path d={aligned(p) ? 'M-16 21H21' : 'M2 5V35'} stroke={wire} strokeWidth="7" />
          {[-16, 21].map((x) =>
            [-21, 21].map((y) => (
              <circle key={x + ',' + y} cx={x} cy={y} r={5} fill="#ffbf3f" strokeWidth="2" />
            )),
          )}
          <Cog x={-43} r={19} angle={progress * 120 * (e?.drive ?? 0)} />
          <circle cx="53" r="10" fill={color} />
          <Rotation x={-43} y={-43} />
        </>
      )}
      {p.kind === 'lamp' && (
        <>
          {on && (
            <g stroke="#fff87d" strokeWidth="6">
              <circle cy="-10" r="45" fill="#ffff9944" stroke="none" />
              <path d="M-30-31-40-41M0-44V-54M30-31 40-41M-35-5H-47M35-5H47" />
            </g>
          )}
          <path d="M-13 14Q-41-10-19-30Q0-47 19-30Q41-10 13 14V27H-13Z" fill={on ? '#ffe431' : '#c3d7ec'} />
          <path d="M-7 13-9-9 0-2 9-9 7 13" fill="none" />
          <path d="M-15 13H15V29H8V35H-8V29H-15Z" fill="#8597bc" />
          <path d="M-12 20H12" stroke="#dee9ff" />
        </>
      )}
      {p.kind === 'gate' && (
        <>
          <g transform={`translate(0 -70) scale(1 ${1 - opening})`}>
            <rect x="-16" width="32" height="140" fill="#ffc339" />
            {[0, 1, 2, 3].map((n) => (
              <path key={n} d={`M-15 ${9 + n * 32}l30 16v14l-30-16Z`} fill={ink} stroke="none" />
            ))}
            <rect x="-19" y="126" width="38" height="14" rx="3" fill="#df5342" />
          </g>
          <rect x="-32" y="-89" width="64" height="36" rx="7" fill="#7fa8dc" />
          <circle cy="-71" r="10" fill={color} />
          <Bolt x={-22} y={-71} />
          <Bolt x={22} y={-71} />
        </>
      )}
      {p.kind === 'dropper' && (
        <>
          {!on && (
            <g stroke="none">
              <ObjectArt item={item} />
            </g>
          )}
          {[-1, 1].map((n) => (
            <g key={n} transform={`scale(${n} 1) rotate(${-opening * 35} 12 -38)`}>
              <path d="M7-39H24L43-16V12L26 27 18 18 30 5V-12L12-25Z" fill="#91bcec" />
              <path d="M34-15L20-31" stroke="#d9f4ff" />
            </g>
          ))}
          <rect x="-29" y="-57" width="58" height="28" rx="6" fill="#f58939" />
          <circle cy="-43" r="8" fill={color} />
          <Bolt x={-19} y={-43} />
          <Bolt x={19} y={-43} />
        </>
      )}
      {source && source.kind !== 'circuit' && (p.kind === 'gate' || p.kind === 'dropper') && !started && (
        <Rotation x={p.kind === 'gate' ? -44 : 42} y={p.kind === 'gate' ? -84 : -51} />
      )}
      {error && (
        <g transform={`translate(0 ${markerY})`}>
          <circle r="19" fill="#e84f40" />
          <path d="M-7-7 7 7M-7 7 7-7" stroke="white" strokeWidth="5" />
        </g>
      )}
    </g>
  )
}
