import { Arrow, Bell, Cog, Friend, Plank, Stand, ink } from './Art'
import { type Lever, type Power, type Wire } from './missions'
import { clamp, rotation, torque, trace } from './engine'
import type { SceneProps } from './Scene'

export const notch = (n: number) => 480 + (n - 5) * 73

export function Balance({ model: m, tick, bind, film, selected, won }: SceneProps<Lever>) {
  const px = notch(m.pivot),
    angle = Math.min(13, 5760 / Math.max(px - 132, 828 - px))
  const tilt = (Math.sign(torque(m)) * angle * (1 - Math.cos(Math.PI * clamp((tick - 15) / 78, 0, 1)))) / 2
  return (
    <>
      {m.lift !== 'balance' && <Bell x={notch(m[m.lift])} y={60} ring={won} />}
      <g {...bind(1, 'Pivot')}>
        <Stand x={px} y={248} />
        {!film && selected === 1 && <Arrow x={px} y={316} angle={180} />}
      </g>
      <g transform={`rotate(${tilt} ${px} 248)`}>
        <g transform="translate(480 248)">
          <Plank width={696} />
        </g>
        {Array.from({ length: 9 }, (_, i) => (
          <circle
            key={i}
            cx={notch(i + 1)}
            cy={248}
            r="6"
            fill={i + 1 === m.pivot ? ink : '#fff2a1'}
            stroke={ink}
            strokeWidth="2"
          />
        ))}
        {[0, 1].map((n) => {
          const i = n * 2,
            x = notch(n ? m.right : m.left)
          return (
            <g
              key={i}
              transform={`translate(${x} 232) rotate(${-tilt})`}
              {...bind(i, n ? 'Poids de droite' : 'Poids de gauche')}
            >
              {!film && selected === i && (
                <rect
                  x="-60"
                  y="-139"
                  width="120"
                  height="140"
                  rx="22"
                  stroke="#fffde1"
                  strokeWidth="4"
                  strokeDasharray="9 5"
                  fill="#ffffff38"
                />
              )}
              <Friend x={0} y={-28} size={122} id={m.friends[n]} win={won} flip={n === 0} />
              <rect
                x="-42"
                y="-30"
                width="84"
                height="32"
                fill={n ? '#ffcd49' : '#9ae8ff'}
                stroke={ink}
                strokeWidth="4"
                rx="7"
              />
              <text y="-7" className="tag">
                {n ? m.massR : m.massL} kg
              </text>
            </g>
          )
        })}
      </g>
      <g {...bind(1, 'Axe de la bascule')}>
        <Cog x={px} y={248} r={22} angle={tilt} />
      </g>
      {[
        [m.left, m.pivot],
        [m.pivot, m.right],
      ].map(([a, b], i) => (
        <g key={i} transform={`translate(${(notch(a) + notch(b)) / 2} 318)`}>
          <text className="measure">
            {b - a} {b - a === 1 ? 'cran' : 'crans'}
          </text>
        </g>
      ))}
    </>
  )
}

function Conductor({ wire: w, lit }: { wire: Wire; lit: boolean }) {
  const contact = w.kind === 'switch',
    path = w.kind === 'corner' ? 'M33 0H0V33' : 'M-33 0H33'
  return (
    <g transform={contact ? '' : `rotate(${w.turn * 90})`}>
      {contact ? (
        <>
          <path d="M-33 0h19M14 0h19" stroke={ink} strokeWidth="11" />
          <path
            d={w.turn ? 'M-14 0H14' : 'M-14 0L12-18'}
            stroke={w.turn ? '#098f7b' : '#df4244'}
            strokeWidth="8"
          />
          {[-14, 14].map((x) => (
            <circle key={x} r={6} cx={x} fill={lit ? '#fffad1' : '#ffb630'} stroke={ink} strokeWidth="3" />
          ))}
        </>
      ) : (
        <>
          <path d={path} fill="none" stroke={ink} strokeWidth="15" strokeLinejoin="round" />
          <path
            d={path}
            fill="none"
            stroke={lit ? '#ffdc3f' : '#8aacc9'}
            strokeWidth="8"
            strokeLinejoin="round"
          />
          {lit && <path d={path} stroke="#fffce1" strokeWidth="4" strokeDasharray="6 6" fill="none" />}
        </>
      )}
    </g>
  )
}

function LoopArrow({ reverse = false }: { reverse?: boolean }) {
  return (
    <g
      transform={`scale(${reverse ? -1 : 1} 1)`}
      fill="#ffe050"
      stroke={ink}
      strokeWidth="3.5"
      strokeLinejoin="round"
    >
      <path d="M-36 11Q-16-18 17-5L21-15L37 9L9 16L13 5Q-11-6-27 17Z" />
    </g>
  )
}

export function Generator({ model: s, selected, tick, bind, film, won }: SceneProps<Power>) {
  const gears = s.gears.length,
    circuit = !!s.rows
  const gap = circuit ? 84 : 124
  const last = circuit ? (gears ? 476 : 274) : 666
  const first = last - gap * (gears + 1)
  const speed = tick * 2
  const spinOK = !gears || rotation(s) === s.direction
  const live = !!film && spinOK && tick > (gears ? 56 : 10)
  const lit = live && film.win && tick > 99
  const bottom = 205 + (s.rows - 1) * 33,
    top = 410 - bottom
  const grid = gears ? 572 : 412,
    end = grid + 198
  const active = s.rows ? [0, s.rows - 1].flatMap((row) => trace(s, row).path) : []
  const gate = lit ? Math.max(0, 156 - (tick - 99) * 3) : 156
  const sourceTop = gears ? 191 : 152,
    sourceBase = gears ? 229 : 258
  const outputX = gears ? 860 : 760,
    destination = outputX - (s.door ? 47 : 35)
  const leads = [
    'M' + (last + 34) + ' ' + sourceTop + 'H' + (last + 54) + 'V' + top + 'H' + grid,
    'M' + (last + 34) + ' ' + sourceBase + 'H' + (last + 54) + 'V' + bottom + 'H' + grid,
    'M' + end + ' ' + top + 'H' + (end + 8) + 'V115H' + destination,
    'M' + end + ' ' + bottom + 'H' + (end + 23) + 'V153H' + (outputX - 10),
  ]
  const beamX = gears ? first - 36 : 183
  const sourceX = gears ? first - 111 : 131
  // Match the source and output transforms in the portrait layout.
  const nestedLeads = [
    'M660 -234H800V-7H100V' + (bottom * 1.5 - 141) + 'H180',
    'M660 -190H770V-30H130V' + (top * 1.5 - 141) + 'H180',
  ]
  let count = 0
  return (
    <g className={gears && circuit ? 'combined' : 'simple'}>
      <g className="drive">
        <Friend id={s.source} x={sourceX} y={336} size={gears ? 147 : 175} flip={s.source === 7} />
        {gears ? (
          <g>
            <path
              d={`M${sourceX + 25} 251Q${sourceX + 55} 116 ${beamX + 42} 179`}
              stroke={s.source === 7 ? '#166bc3' : '#479ed6'}
              strokeWidth="18"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d={`M${sourceX + 25} 251Q${sourceX + 55} 116 ${beamX + 42} 179`}
              stroke={s.source === 7 ? '#75faff' : '#f8fffe'}
              strokeWidth="10"
              strokeLinecap="round"
              fill="none"
              strokeDasharray="15 11"
              strokeDashoffset={-tick * 3}
            />
            <Stand x={first} y={210} />
            <Stand x={last} y={210} />
            <Cog x={first} y={210} angle={speed} r={gap / 2} blue />
            {s.gears.map((n, i) => {
              const x = first + (i + 1) * gap,
                offset = count
              count += n
              return (
                <g key={i} transform={`translate(${x} 210)`} {...bind(i, 'Engrenage ' + (i + 1))}>
                  <rect
                    x={-gap / 2 + 2}
                    y={-gap * 0.6}
                    width={gap - 4}
                    height={gap * 1.2}
                    rx="15"
                    fill="#fffdf330"
                    stroke={!film && selected === i ? '#fffcd7' : ink}
                    strokeDasharray="8 5"
                    strokeWidth="3"
                  />
                  {Array.from({ length: n }, (_, j) => (
                    <Cog
                      key={j}
                      x={((j - (n - 1) / 2) * gap) / n}
                      angle={speed * n * (-1) ** (offset + j + 1) + ((offset + j) % 2 ? 0 : 15 * n)}
                      r={gap / (2 * n)}
                      teeth={12 / n}
                    />
                  ))}
                </g>
              )
            })}
            <Cog x={last} y={210} r={gap / 2} angle={speed * rotation(s) + (rotation(s) < 0 ? 15 : 0)} blue />
            <g transform={`translate(${last} 104)`}>
              <LoopArrow reverse={s.direction < 0} />
            </g>
            {film && (
              <g transform={`translate(${last} 301)`}>
                <LoopArrow reverse={rotation(s) < 0} />
              </g>
            )}
            {circuit && (
              <text className="measure" x={last} y={352}>
                Générateur
              </text>
            )}
          </g>
        ) : (
          <g transform="translate(274 205)" stroke={ink} strokeWidth="5">
            <rect x="-18" y="-89" width="36" height="21" fill="#8298ad" />
            <rect x="-43" y="-74" width="86" height="156" rx="13" fill="#405783" />
            <path d="M-40-18v-45h80v45Z" fill="#ffb238" stroke="none" />
            <path d="M-12-39H12M0-51v24M-12 56H12" stroke="#fffae3" strokeWidth="8" />
          </g>
        )}
      </g>
      {gears > 0 && circuit && (
        <g className="nestedLeads">
          {nestedLeads.map((d, i) => (
            <g key={i}>
              <path d={d} fill="none" stroke={ink} strokeWidth="13" strokeLinejoin="round" />
              <path
                d={d}
                fill="none"
                stroke={lit ? '#ffde42' : '#9db9ca'}
                strokeWidth="6"
                strokeLinejoin="round"
              />
            </g>
          ))}
        </g>
      )}
      <g className="receiver">
        <Friend id={s.friend} x={outputX} y={342} size={s.door ? 134 : 145} win={won} />
        {circuit && (
          <>
            {leads.map((d, i) => (
              <g className={i < 2 ? 'horizontalLeads' : ''} key={i}>
                <path d={d} fill="none" stroke={ink} strokeWidth="10" strokeLinejoin="round" />
                <path
                  d={d}
                  fill="none"
                  stroke={lit ? '#ffde42' : '#9db9ca'}
                  strokeWidth="4"
                  strokeLinejoin="round"
                />
              </g>
            ))}
            {s.wires.map((w, i) => {
              const focused = !film && selected === i + gears
              return (
                <g
                  key={i}
                  transform={`translate(${grid + 33 + (i % 3) * 66} ${top + Math.floor(i / 3) * 66})`}
                  {...bind(i + gears, (w.kind === 'switch' ? 'Interrupteur' : 'Fil') + ' ' + (i + 1))}
                >
                  <rect
                    x="-32"
                    y="-32"
                    width="64"
                    height="64"
                    rx="7"
                    stroke={
                      film && !film.win && tick > 114 && film.fault === i + gears
                        ? '#e73728'
                        : focused
                          ? '#ffac1d'
                          : ink
                    }
                    strokeWidth="4"
                    fill={
                      film && !film.win && tick > 114 && film.fault === i + gears
                        ? '#ffb398'
                        : focused
                          ? '#fff2a6'
                          : '#fff9e2'
                    }
                  />
                  <Conductor
                    wire={w}
                    lit={!!live && active.indexOf(i) >= 0 && tick > active.indexOf(i) * 6 + (gears ? 56 : 10)}
                  />
                </g>
              )
            })}
            {s.door ? (
              <g transform={`translate(${outputX} 0)`}>
                <path d="M0 164v20" stroke={ink} strokeWidth="8" />
                <rect
                  x="-48"
                  y="106"
                  width="96"
                  height="58"
                  rx="12"
                  fill={lit ? '#58ebbe' : '#7da7d4'}
                  stroke={ink}
                  strokeWidth="5"
                />
                <Cog y={135} r={19} angle={lit ? tick * 7 : 0} />
                <text className="measure motorLabel" y={92}>
                  Moteur
                </text>
                {gate > 0 && (
                  <g stroke={ink} strokeWidth="8">
                    {[-60, -30, 0, 30, 60].map((x) => (
                      <path key={x} d={'M' + x + ' 187v' + gate} />
                    ))}
                    <path d={'M-69 190H69M-69 ' + (187 + gate) + 'H69'} />
                  </g>
                )}
              </g>
            ) : (
              <g transform={`translate(${outputX} 114)`} stroke={ink} strokeWidth="5">
                {lit && <circle r="65" fill="#ffffae8c" stroke="none" />}
                <rect x="-21" y="12" width="42" height="40" fill="#7693b4" />
                <circle r="35" fill={lit ? '#fff578' : '#b8d7e6'} />
                <path d="M-14 1l14 15L14 1" fill="none" />
              </g>
            )}
          </>
        )}
      </g>
    </g>
  )
}
