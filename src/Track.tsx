import { isLifting } from './hoist'
import { HoistArt } from './HoistArt'
import { DeviceArt, Links } from './ChainArt'
import { isMechanism, powered } from './chain'
import { Arrow, Bell, Bolt, Cog, Friend, ObjectArt, Plank, Stand, ink } from './Art'
import { iceLeft, isBoard, radians, type Frame } from './engine'
import { type Part, type Track, parts } from './missions'
import type { SceneProps } from './Scene'

function Crane({ x, y, open }: { x: number; y: number; open: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`} stroke={ink} strokeWidth="4" strokeLinejoin="round">
      <g transform={`translate(0 ${open ? -18 : 0})`}>
        <path fill="#5879a7" d="M-9-53v-890h18v890Z" />
        <path d="M-3-54v-890" stroke="#abd3e7" strokeWidth="5" />
        {[-1, 1].map((n) => (
          <g key={n} transform={`scale(${n} 1) translate(${open ? 14 : 0} 0)`}>
            <path d="M12-46h17l13 16v24L32 4l-6-4 5-11v-14L14-34Z" fill="#80b1da" />
            <path d="M27-44l13 15v20" fill="none" stroke="#d3ebff" strokeWidth="3" />
            <path d="M21-36h13v-10H21Z" fill="#ffc23a" />
          </g>
        ))}
        <rect x="-32" y="-62" width="64" height="25" rx="6" fill="#ec6336" />
        <path stroke="#ffb965" d="M-27-56h54" />
        <Bolt x={-23} y={-49} />
        <Bolt x={23} y={-49} />
        <path d="M-14-42v-15h28v15Z" fill="#ffda38" strokeWidth="3" />
        <path d="M-11-43l9-13m1 13l9-13" />
      </g>
    </g>
  )
}

function Tool({ p, live, tick }: { p: Part; live: boolean; tick: number }) {
  const id = p.helper ?? ({ wind: 16, magnet: 81, flame: 4, jet: 7 } as Record<string, number>)[p.kind]
  return (
    <>
      {p.kind !== 'magnet' && (
        <g transform={`rotate(${p.angle})`}>
          {live &&
            [-1, 0, 1].map((i) => (
              <path
                key={i}
                d={`M42 ${i * 10}q52 ${i * 8} 93 ${i * 12}t94 ${i * 10}`}
                fill="none"
                stroke={p.kind === 'flame' ? '#ff8b23' : p.kind === 'jet' ? '#258aef' : '#fbfff4'}
                strokeWidth="11"
                strokeLinecap="round"
                strokeDasharray="22 16"
                strokeDashoffset={-tick * 4}
              />
            ))}
          <Arrow x={69} y={0} angle={-90} />
        </g>
      )}
      <Friend id={id} x={0} y={43} size={110} flip={Math.cos(radians(p.angle)) < 0} />
      {p.kind === 'magnet' && (
        <g fill="none" stroke="#fdf19f" strokeWidth="5">
          <path d="M-51 -30l-11 13 13 4 -11 18M51 -30l11 13-13 4 11 18" />
        </g>
      )}
    </>
  )
}

function Thought({ s }: { s: Track }) {
  return (
    <g transform={`translate(${s.goal.x + (s.goal.x > 480 ? -64 : 64)} 102)`} stroke={ink} strokeWidth="4">
      <path d="M-30-32h60v5h9v9h5v36h-5v9h-9v5h-60v-5h-9v-9h-5v-36h5v-9h9Z" fill="#fffdf0" />
      <path
        d={s.goal.x > 480 ? 'M16 38h12v10H16zm16 16h6v6h-6Z' : 'M-16 38h-12v10h12zm-16 16h-6v6h6Z'}
        strokeWidth="2.7"
        fill="#fffdf0"
      />
      <g transform="translate(0 3) scale(.8)" stroke="none">
        <ObjectArt item={s.item} />
      </g>
    </g>
  )
}

function Trail({ frames, tick }: { frames: Frame[]; tick: number }) {
  return (
    <g>
      {frames
        .slice(0, tick)
        .filter((_, i) => i % 6 === 0 && frames[i].y < 365)
        .map((p, i) => (
          <circle
            key={i}
            cx={p.x}
            cy={p.y}
            r="4"
            stroke="#263b69"
            strokeWidth="1.8"
            fill="#fff6ae"
            opacity=".82"
          />
        ))}
    </g>
  )
}

export function Course({ model: s, film, tick, bind, selected, won }: SceneProps<Track>) {
  const ball = film?.frames[tick] ?? { ...s.start, spin: 0, ice: 1 }
  const live = !!film
  const events = film?.events ?? []
  const chain = s.pieces.some((p) => isMechanism(p.kind))
  const support = s.pieces.length === 1 && isBoard(s.pieces[0]) && s.pieces[0].kind !== 'spring'
  const actor = s.bell ? { x: 146, y: 365 } : { x: s.goal.x, y: 365 }
  const first = s.pieces.find(isBoard)
  const hintY = first ? first.y + (s.start.x - first.x) * Math.tan(radians(first.angle)) - 30 : 0
  return (
    <>
      {s.bell && (
        <>
          <path d={`M${s.goal.x} -850V165`} stroke={ink} strokeWidth="6" />
          <Bell {...s.goal} ring={won} />
          {!live && (
            <text x="177" y="146" className="zzz">
              Z z z
            </text>
          )}
          {live && tick < 27 && (
            <path
              d="M194 204l23-26m-3 34 31-20m-5 24 20-9"
              stroke="#fcfbea"
              strokeWidth="6"
              strokeLinecap="round"
            />
          )}
        </>
      )}
      <g
        {...(s.lab ? bind(-2, 'Déplacer la cible') : {})}
        transform={s.lab ? `translate(0 ${s.goal.y - 298})` : ''}
      >
        <Friend id={s.friend} {...actor} size={s.bell ? 224 : 206} win={won} flip={s.goal.x < 480} />
      </g>
      {!s.bell && !s.lab && !live && !chain && <Thought s={s} />}
      {!s.bell &&
        !s.lab &&
        !s.pieces.some((p) => p.kind === 'pulley' && s.start.x > p.x - 205 && s.start.x < p.x + 48) && (
          <Crane {...s.start} open={live} />
        )}
      {!live && !chain && first && !s.bell && !s.lab && hintY > s.start.y + 32 && (
        <path
          d={`M${s.start.x} ${s.start.y + 37}V${hintY}`}
          stroke="#fffbea"
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray="1 15"
          className="drop"
        />
      )}
      {support && <Stand {...s.pieces[0]} />}
      {chain && <Links pieces={s.pieces} events={events} tick={tick} selected={live ? -1 : selected} />}
      {s.pieces.map((p, i) => {
        const active = selected === i && !live
        const remaining = iceLeft(s, p, events, tick)
        return (
          <g
            key={i}
            transform={`translate(${p.x} ${p.y})`}
            {...(p.fixed ? {} : bind(i, parts[p.kind] + ' ' + (i + 1)))}
          >
            {isLifting(p.kind) ? (
              <HoistArt pieces={s.pieces} {...{ i, active, tick, events }} />
            ) : isMechanism(p.kind) ? (
              <DeviceArt
                {...{ p, i, active, tick, events }}
                item={s.item}
                source={p.input === undefined ? undefined : s.pieces[p.input]}
              />
            ) : isBoard(p) ? (
              <>
                <g transform={`rotate(${p.angle})`}>
                  <rect x={-p.width / 2 - 12} y="-33" width={p.width + 24} height={66} fill="transparent" />
                  <Plank width={p.width} spring={p.kind === 'spring'} selected={active && !support} />
                  {active &&
                    [-1, 1].map((n) => (
                      <g key={n} className="bob">
                        <Arrow x={n * (p.width / 2 - 10)} y={-49} size={1.04} />
                        <rect
                          x={n * (p.width / 2 - 10) - 33}
                          y="-82"
                          width="66"
                          height="95"
                          fill="transparent"
                        />
                      </g>
                    ))}
                </g>
                {support ? <Cog r={31} angle={p.angle} /> : <Bolt />}
              </>
            ) : p.kind === 'ice' ? (
              <g transform={`translate(0 ${46 * (1 - remaining)}) scale(1 ${remaining})`}>
                <rect
                  x="-30"
                  y="-46"
                  width="60"
                  height="92"
                  rx="7"
                  fill="#81e9fc"
                  stroke={ink}
                  strokeWidth="4"
                />
                <path d="M-24-11l29-29m-27 56l46-46m-19 57l18-18" stroke="#def9ff" strokeWidth="8" />
              </g>
            ) : (
              <>
                {active && (
                  <circle r="58" stroke="#fffadf" fill="#ffffff38" strokeWidth="4" strokeDasharray="8 5" />
                )}
                <Tool p={p} live={live && (p.input === undefined || powered(events, i, tick))} tick={tick} />
              </>
            )}
          </g>
        )
      })}
      {film && <Trail frames={film.frames} tick={tick} />}
      {film?.shots?.map(({ start, frames }, i) => {
        const b = frames[tick - start]
        if (!b) return null
        return (
          <g key={i}>
            <Trail frames={frames} tick={tick - start} />
            {b.y <= 365 && !(won && s.item === 'apple') && (
              <g transform={`translate(${b.x} ${b.y}) rotate(${(b.spin * 180) / Math.PI})`}>
                <ObjectArt item={s.item} />
              </g>
            )}
          </g>
        )
      })}
      {film && (!chain || ball.y <= 365) && !won && tick === film.frames.length - 1 && (
        <circle
          cx={ball.x}
          cy={ball.y}
          r="37"
          fill="none"
          stroke="#fff9cd"
          strokeWidth="5"
          strokeDasharray="9 6"
        />
      )}
      {(!chain || ball.y <= 365) && !(won && s.item === 'apple') && (
        <g
          {...(s.lab ? bind(-1, 'Déplacer le départ') : {})}
          transform={`translate(${ball.x} ${ball.y}) rotate(${(ball.spin * 180) / Math.PI})`}
        >
          <circle r="34" fill="transparent" />
          <ObjectArt item={s.item} />
        </g>
      )}
      {won && (
        <g transform={`translate(${actor.x} 124)`}>
          <path d="M0 19l-26-26v-14l9-8h8l9 9 9-9h8l9 8v14Z" fill="#ff5265" stroke={ink} strokeWidth="4" />
        </g>
      )}
    </>
  )
}
