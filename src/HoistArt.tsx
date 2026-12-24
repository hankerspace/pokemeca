import { Bolt, ink } from './Art'
import { powered, type Timeline } from './chain'
import {
  dropStart,
  liftHeight,
  loadMass,
  loadStart,
  rig,
  separation,
  travel,
  type LiftingPart,
} from './hoist'
import type { Part } from './missions'

function Wheel({
  x = 0,
  y = 0,
  turn = 0,
  mobile = false,
}: {
  x?: number
  y?: number
  turn?: number
  mobile?: boolean
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn})`}>
      <circle r="19" fill={mobile ? '#51e2bd' : '#ffb235'} />
      <circle r="13" fill={mobile ? '#348980' : '#d87626'} strokeWidth="2.5" />
      <path d="M-13 0H13M0-13V13" stroke="#fff299" strokeWidth="5" />
      <Bolt />
    </g>
  )
}
function Cord({ d }: { d: string }) {
  return (
    <g fill="none" strokeLinecap="round">
      <path d={d} strokeWidth="12" />
      <path d={d} stroke="#ffc242" strokeWidth="6.5" />
      <path d={d} stroke="#fff1a0" strokeWidth="5" strokeDasharray="2 10" />
    </g>
  )
}
function Block({ mass, load = false }: { mass: number; load?: boolean }) {
  return (
    <>
      <path d="M-10-24v-10a10 10 0 0 1 20 0v10Z" fill="#adc4df" />
      {load ? (
        <>
          <rect x="-40" y="-32" width="80" height="64" rx="4" fill="#bd642b" />
          <path d="M-34-25H34V25H-34Z" fill="#fcb74d" stroke="#823e23" strokeWidth="3" />
          <path d="M-33-24 33 24M-33 24 33-24" stroke="#8f4423" strokeWidth="9" />
          <path d="M-33-24 33 24M-33 24 33-24" stroke="#ffd277" strokeWidth="5" />
          {[-1, 1].map((n) => (
            <g key={n}>
              <Bolt x={n * 33} y={-25} />
              <Bolt x={n * 33} y={25} />
            </g>
          ))}
        </>
      ) : (
        <>
          <path d="M-34 25V10L-24-25H24L34 10V25Z" fill="#547bbb" />
          <path d="M-25-16H25M-28 18H28" stroke="#a9dcff" strokeWidth="5" />
        </>
      )}
      <rect
        x="-28"
        y="-14"
        width="56"
        height="29"
        fill={load ? '#fff5ce' : '#def9ff'}
        rx="5"
        strokeWidth="3"
      />
      <text stroke="none" fontSize="21" fontWeight="1000" textAnchor="middle" fill={ink} y="7">
        {mass} kg
      </text>
    </>
  )
}
function Outline({
  x,
  y,
  width,
  height,
  active,
}: {
  x: number
  y: number
  width: number
  height: number
  active: boolean
}) {
  return (
    <rect
      x={x - width / 2}
      y={y - height / 2}
      width={width}
      height={height}
      rx="10"
      stroke={active ? '#fffbe6' : 'none'}
      strokeDasharray="8 6"
      fill={active ? '#fffbea22' : 'transparent'}
    />
  )
}

export function HoistIcon({ kind }: { kind: LiftingPart }) {
  return (
    <svg viewBox="-57 -53 114 106" stroke={ink} strokeWidth="4" strokeLinejoin="round">
      {kind === 'counterweight' ? (
        <Block mass={3} />
      ) : kind === 'rope' ? (
        <Cord d="M-43 32V-15a15 15 0 0 1 30 0V15a15 15 0 0 0 30 0V-15a13 13 0 0 1 26 0V32" />
      ) : (
        <g transform="scale(1.46)">
          <path d="M-27-32H27V-22H-27Z" fill="#7fa8dc" />
          <Cord d="M-20 27V0a20 20 0 0 1 40 0V27" />
          <Wheel />
        </g>
      )}
    </svg>
  )
}

export function HoistArt({
  pieces,
  i,
  events,
  tick,
  active,
}: {
  pieces: Part[]
  i: number
  events: Timeline
  tick: number
  active: boolean
}) {
  const p = pieces[i]
  const { pulley, rope, weight } = rig(pieces, i)
  const mobile = pieces[pulley]?.setting === 2
  const strands = mobile ? 2 : 1
  const drop = travel(events[weight], tick)
  const lifted = travel(events[pulley], tick)
  const loadY = loadStart - lifted
  const leftY = dropStart(pieces[rope]?.setting ?? 2) + drop
  const drum = -20 * strands
  const turn = (-drop * 180) / (20 * Math.PI)
  const on = powered(events, pulley, tick)
  const missing = pulley < 0 || rope < 0 || weight < 0
  const e = events[i]
  const problem = missing || !!(e?.issue && tick >= e.at + e.delay)
  const stop = loadStart - liftHeight
  const right = mobile ? `V${loadY - 59}a20 20 0 0 0 40 0V-18` : `V${loadY - 41}`
  const cord = `M-188 ${leftY - 41}V0a20 20 0 0 1 20-20H${drum}a20 20 0 0 1 20 20${right}`
  return (
    <g stroke={ink} strokeWidth="4" strokeLinejoin="round">
      {p.kind === 'rope' && (
        <>
          {pulley >= 0 ? <Cord d={cord} /> : <Cord d={`M-188 ${leftY - 41}V45Q-188-20-119 0T-36 37`} />}
          <g transform="translate(-97 -18)">
            <Outline x={0} y={0} width={82} height={58} active={active} />
            <rect x="-27" y="-13" width="54" height="26" rx="7" fill="#784c36" />
            {[1, 2, 3].map((n) => (
              <rect
                key={n}
                x={n * 14 - 33}
                y="-7"
                width="10"
                height="14"
                rx="2"
                fill={p.setting! >= n ? '#ffde5c' : '#382b39'}
                stroke="none"
              />
            ))}
            {problem && <path d="M-8 20 8 36M-8 36 8 20" stroke="#e23f32" strokeWidth="7" />}
          </g>
        </>
      )}
      {p.kind === 'counterweight' && (
        <g transform={`translate(${-separation} ${leftY})`}>
          <Outline x={0} y={-5} width={92} height={92} active={active} />
          <Block mass={p.setting!} />
          {problem && <circle cy="-34" r="7" fill="#ff684f" />}
        </g>
      )}
      {p.kind === 'pulley' && (
        <>
          <path d="M-195-38H37V-25H-195Z" fill="#82add9" />
          <path d="M-188-34H31" stroke="#d7f0ff" strokeWidth="3" />
          <path d={`M-168-28V0 M${drum}-28V0`} strokeWidth="12" />
          <Wheel x={-168} turn={turn} />
          <Wheel x={drum} turn={turn} />
          {mobile && (
            <>
              <path d="M14-24H26V-13H14Z" fill="#ff9e38" />
              <Wheel y={loadY - 59} turn={-turn / 2} mobile />
              <path d={`M0 ${loadY - 59}v22`} strokeWidth="8" />
            </>
          )}
          <g transform={`translate(0 ${stop})`}>
            <path d="M-36 0H39" stroke="#eaffce" strokeDasharray="7 6" />
            <path d="M33 0 51-15H66V15H51Z" fill={on ? '#76ff61' : '#53c886'} />
            <circle cx="55" r="6" fill={problem ? '#ff6348' : on ? '#ffffa6' : '#226d56'} strokeWidth="2" />
          </g>
          <Outline x={drum} y={-5} width={78} height={78} active={active} />
          <g transform={`translate(0 ${loadY})`}>
            <Outline x={0} y={0} width={98} height={84} active={active} />
            <Block mass={loadMass} load />
          </g>
        </>
      )}
    </g>
  )
}
