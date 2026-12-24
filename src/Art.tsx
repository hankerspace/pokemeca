import { pokemon } from './team'
import { type Item } from './missions'

export const ink = '#232440'
export function Friend({
  id,
  x,
  y,
  size,
  flip = false,
  win = false,
}: {
  id: number
  x: number
  y: number
  size: number
  flip?: boolean
  win?: boolean
}) {
  const who = pokemon(id)
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`}>
      <ellipse cx="0" cy="-1" rx={size * 0.378} ry={size * 0.057} fill="#272245" opacity=".23" />
      <image
        className={win ? 'happy' : ''}
        href={who.photo}
        aria-label={who.name}
        x={-size / 2}
        y={-size * 0.904}
        width={size}
        height={size}
      />
    </g>
  )
}

export function Cog({
  x = 0,
  y = 0,
  r = 36,
  angle = 0,
  blue = false,
  teeth = 12,
}: {
  x?: number
  y?: number
  r?: number
  angle?: number
  blue?: boolean
  teeth?: number
}) {
  const mid = blue ? '#669cd6' : '#f59d24',
    top = blue ? '#bce3ff' : '#ffdf55'
  return (
    <g
      transform={`translate(${x} ${y}) rotate(${angle}) scale(${r / 40})`}
      stroke={ink}
      strokeWidth="3.6"
      strokeLinejoin="round"
    >
      <polygon
        fill={mid}
        points={Array.from({ length: teeth * 4 }, (_, i) => {
          const a = (((i - 0.5) / teeth) * Math.PI) / 2,
            d = i % 4 < 2 ? 43 : 34
          return [d * Math.cos(a), d * Math.sin(a)].join(',')
        }).join(' ')}
      />
      <circle r="30" fill={top} stroke="none" />
      <circle r="22" fill={mid} />
      <circle r="12" fill="#e1edff" />
      <path d="M-5 0h10" strokeWidth="5" />
    </g>
  )
}

export function ObjectArt({ item }: { item: Item }) {
  if (item === 'volt' || item === 'fish')
    return <image x="-28" y="-28" width="56" height="56" href={pokemon(item === 'volt' ? 100 : 129).photo} />
  if (item === 'apple')
    return (
      <g shapeRendering="crispEdges">
        <path
          fill={ink}
          d="M-7-15v-8h-4v-7h9v5h4v-5h7v-4h14v11h-4v4h-7v4h9v5h4V9h-4v8h-5v5h-5v3H-9v-3h-7v-5h-5v-7h-4V-9h4v-6h6v-3h7Z"
        />
        <path fill="#8bd32c" d="M4-21v-4h6v-5h9v5h-5v4Z" />
        <path fill="#a45724" d="M-6-27h3v7h4v9h-4v-9h-3Z" />
        <path fill="#c6203a" d="M-14-14h7v3H4v-3h10v3h5v5h3V8h-4v7h-4v4H9v2H-9v-3h-5v-4h-4V8h-3V-6h3v-5h4Z" />
        <path fill="#ff4939" d="M-14-14h7v3H4v-3h9v4h4V3h-4v7H8v4H-9v-3h-6V6h-4V-7h5Z" />
        <path fill="#ff9271" d="M-14-10h8v4h-5v4h-4v6h-4V-6h5Z" />
        <path fill="#fffbed" d="M-14-9h7v5h-5v5h-5v-7h3Z" />
      </g>
    )
  if (item === 'balloon')
    return (
      <g stroke={ink} strokeWidth="3">
        <path d="M0 19q13 6 3 14t2 16" fill="none" />
        <ellipse rx="21" ry="25" fill="#ff6a90" />
        <ellipse cx="-8" cy="-9" rx="4" ry="7" stroke="none" fill="#ffe3e5" />
      </g>
    )
  return (
    <g stroke={ink} strokeWidth="3.5">
      <circle r="23" fill={item === 'steel' ? '#7786ac' : '#f78a29'} />
      <circle r="18" cx="-2" cy="-3" fill={item === 'steel' ? '#b8daee' : '#ffcc2e'} stroke="none" />
      {item === 'ball' && <path d="M-20 9Q9 13 13-18L21-9Q14 15-12 18Z" stroke="none" fill="#e8473c" />}
      <path d="M-14-5v-5h4v-4h6" strokeWidth="5" stroke="#fff9dc" fill="none" />
    </g>
  )
}

export function Bell({ x, y, ring = false }: { x: number; y: number; ring?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className={ring ? 'ring' : ''} stroke={ink} strokeWidth="4">
        <circle r="8" cy="-30" fill="#fcb223" />
        <circle r="10" cy="21" fill="#f58724" />
        <path d="M-30 20v-6l7-7v-13a23 23 0 0 1 46 0V7l7 7v6Z" fill="#ffce33" />
        <path d="M-15 2v-9q0-9 10-13" stroke="#fff8b6" strokeWidth="6" fill="none" />
        <path d="M-26 12h52" />
      </g>
    </g>
  )
}

export function Bolt({ x = 0, y = 0 }: { x?: number; y?: number }) {
  return (
    <g transform={`translate(${x} ${y})`} stroke={ink}>
      <circle r="5" strokeWidth="2.4" fill="#c7def4" />
      <path d="M-2 2l4-4" strokeWidth="2" />
    </g>
  )
}

export function Stand({ x, y, bottom = 360 }: { x: number; y: number; bottom?: number }) {
  const h = bottom - y
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cy={h + 4} rx="80" ry="9" fill="#2b344b" opacity=".24" />
      <g stroke={ink} strokeWidth="4" strokeLinejoin="round">
        <path d={`M-12 0h24l43 ${h - 10}H-55Z`} fill="#52729a" />
        <path d={`M-12 0h20l-39 ${h - 10}h-24Z`} fill="#84bce8" />
        <path d={`M0 44L25 ${h - 10}H-25Z`} fill="#30456b" />
        <path d={`M-14 -7h28v${h}h-28Z`} fill="#5595c5" />
        <path d={`M-9 0v${h - 12}`} stroke="#bce3f0" strokeWidth="6" />
        <g transform={`translate(0 ${h})`}>
          <path d="M-63 2v-12h9v-7H54v7h9V2Z" fill="#47638a" />
          <path d="M-53-13H53" stroke="#a8d7fd" />
          <path d="M-30 1v-13h60V1Z" fill="#ffb629" strokeWidth="3" />
          <path d="M-21 0l8-12m7 12l8-12M10 0l8-12" strokeWidth="7" />
        </g>
      </g>
    </g>
  )
}

export function Plank({
  width,
  spring = false,
  selected = false,
}: {
  width: number
  spring?: boolean
  selected?: boolean
}) {
  const a = width / 2
  return (
    <g>
      {selected && (
        <rect
          x={-a - 5}
          y="-18"
          width={width + 10}
          height="36"
          rx="8"
          stroke="#fffddd"
          strokeWidth="4"
          fill="none"
          strokeDasharray="9 6"
        />
      )}
      <rect
        x={-a}
        y="-13"
        width={width}
        height="26"
        rx="4"
        fill={spring ? '#ef4e51' : '#af5425'}
        stroke={ink}
        strokeWidth="4"
      />
      <rect x={-a + 2} y="-11" width={width - 4} height="17" fill={spring ? '#ff8b67' : '#ed963c'} />
      <path d={`M${2 - a}-8h${width - 4}`} stroke={spring ? '#ffdd9b' : '#ffce72'} strokeWidth="5" />
      {!spring &&
        Array.from({ length: Math.floor(width / 66) }, (_, i) => (
          <path
            key={i}
            d={`M${20 - a + i * 64} ${i % 2 ? -1 : 4}h22v-3h16m6 3h7`}
            stroke="#c56c2e"
            fill="none"
            strokeWidth="2.6"
          />
        ))}
      {spring &&
        [-1, 0, 1].map((n) => (
          <g key={n} transform={`translate(${n * width * 0.26} 0)`}>
            <path d="M-14 3L0-6l14 9" stroke="#fff6bb" strokeWidth="6" fill="none" />
            <path d="M-11 14l22 4-22 5 22 4-22 5" fill="none" stroke={ink} strokeWidth="4" />
          </g>
        ))}
      {spring && (
        <rect x={-a + 18} y="32" width={width - 36} height="10" fill="#628fc3" stroke={ink} strokeWidth="4" />
      )}
      {[-a + 15, a - 15].map((x) => (
        <g key={x} transform={`translate(${x} 0)`}>
          <rect x="-10" y="-14" width="20" height="28" fill="#7998be" stroke={ink} strokeWidth="3" />
          <path d="M-8-9H8" stroke="#d8eff7" strokeWidth="5" />
          <Bolt />
        </g>
      ))}
    </g>
  )
}

export function Arrow({
  x,
  y,
  angle = 0,
  size = 1,
}: {
  x: number
  y: number
  angle?: number
  size?: number
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${size})`}>
      <path
        d="M-8-14H8V-3H18V3H12V9H6V15H-6V9H-12V3H-18V-3H-8Z"
        fill="#ffcf32"
        stroke={ink}
        strokeWidth="3.7"
        strokeLinejoin="round"
      />
      <path d="M-4-10h8v10h-8Z" fill="#fff290" />
    </g>
  )
}
