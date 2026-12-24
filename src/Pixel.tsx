const ink = '#23233f'

const art = {
  map: (
    <>
      <path d="M0 4h3V2h5v1h3v1h3V2h3V1h3v16h-4v2h-4v-1H9v-1H6v1H3v1H0Z" />
      <path d="M2 6h3V4h2v11H5v1H2zm12 0h2V5h2v10h-2v1h-2Z" fill="#ffe38b" />
      <path d="M7 5h3v1h4v11h-2v-1H9v-1H7Z" fill="#df9b59" />
      <path d="M3 11h2V9h2v2H5v3H3zm5-2h2v2H8zm3-3h4v4h-4z" fill="#e24a39" />
    </>
  ),
  play: <path d="M3 1h3v2h3v2h3v2h3v2h3v3h-3v2h-3v2H9v2H6v2H3Z" />,
  pause: <path d="M3 2h5v16H3zm9 0h5v16h-5Z" />,
  flag: (
    <>
      <path d="M2 0h3v1h6v2h7v10h-7v-2H5v9H2Z" />
      <path d="M5 3h5v2h6v6h-4V9H5Z" fill="#ff5449" />
      <path d="M5 3h4v2H5Z" fill="#ffb57d" />
    </>
  ),
  add: <path d="M8 1h4v7h7v4h-7v7H8v-7H1V8h7Z" />,
  tool: (
    <>
      <path d="M11 0h4v3h-2v3h3V4h4v6h-2v2h-6v2h-2v2H8v2H6v2H1v-2H0v-4h2v-2h2v-2h2V8h2V3h2V1h1Z" />
      <path fill="#8fbbda" d="M10 3h1v5h6V7h1v3h-7v2H9v2H7v2H5v2H2v-3h2v-2h2v-2h2V9h2Z" />
      <path d="M3 15h2v2H3Z" />
    </>
  ),
  replay: (
    <>
      <path d="M1 1h3v3h2V2h9v2h3v3h2v7h-2v3h-3v2H6v-2H3v-4h4v2h7v-2h2V8h-2V6H8v2h2v3H1Z" />
      <path fill="#fffbed" d="M3 6h2v2h2v1H3Z" />
    </>
  ),
  speaker: (
    <>
      <path d="M1 6h4V4h2V2h2V1h3v18H9v-1H7v-2H5v-2H1Z" />
      <path fill="#66bffa" d="M3 8h3V6h2V5h2v10H8v-1H6v-2H3Z" />
      <path d="M13 6h2v2h1v4h-1v2h-2v-2h1V8h-1zm3-3h2v2h1v2h1v6h-1v2h-1v2h-2v-3h1v-2h1V8h-1V6h-1Z" />
    </>
  ),
  stop: (
    <>
      <path d="M2 2h16v16H2Z" />
      <path fill="#e65550" d="M4 4h12v12H4Z" />
    </>
  ),
  disk: (
    <>
      <path d="M1 1h15v2h2v2h1v14H1Z" />
      <path fill="#6299e7" d="M3 3h12v2h2v12H3Z" />
      <path d="M5 2h10v6H5zm0 8h10v8H5Z" />
      <path fill="#fffbed" d="M7 2h6v4H7zm0 10h6v5H7Z" />
      <path d="M10 3h2v3h-2z" />
    </>
  ),
  star: (
    <>
      <path d="M8 0h4v3h2v3h6v5h-2v2h-2v3h1v4h-4v-1h-2v-1H9v1H7v1H3v-4h1v-3H2v-2H0V6h6V3h2Z" />
      <path fill="#ff981a" d="M9 2h2v3h1v3h6v2h-2v2h-2v3h1v3h-2v-1h-2v-1H9v1H7v1H5v-3h1v-3H4v-2H2V8h6V5h1Z" />
      <path fill="#ffdb31" d="M9 2h2v3h1v3h5v1h-2v2h-2v5h-2v-2H9v1H7v1H6v-4H4v-2H2V8h6V5h1Z" />
      <path fill="#fff7a4" d="M9 4h1v4H9v2H4V9h5Z" />
    </>
  ),
  dex: (
    <>
      <path d="M2 0h15v2h2v16h-2v2H2V18H1V2h1Z" />
      <path fill="#dc3948" d="M3 2h13v1h1v14h-1v1H3Z" />
      <path fill="#ff6858" d="M3 2h13v2h-6v2H8v2H3Z" />
      <path d="M3 8h5V6h2V4h7v2h-6v2H9v2H3zm2 3h10v5H5Z" />
      <path fill="#7ce7f3" d="M6 12h8v3H6Z" />
      <path fill="#ffec75" d="M14 7h2v2h-2z" />
      <path d="M4 1h4v1h1v4H8v1H4V6H3V2h1Z" />
      <path fill="#45b6ff" d="M4 2h4v4H4z" />
      <path fill="#f1fbff" d="M4 2h2v2H4z" />
    </>
  ),
  bolt: (
    <>
      <path d="M9 0h10v2h-2v2h-2v2h-1v1h4v3h-2v2h-2v2h-2v2h-2v2H8v2H3v-2h1v-3h1v-2H1v-3h2V8h1V6h2V4h1V2h2Z" />
      <path fill="#ff9d16" d="M10 2h5v2h-2v2h-2v3h4v1h-2v2h-2v2H9v2H7v1H6v-2h1v-4H4V9h2V7h1V5h2V3h1Z" />
      <path fill="#ffe635" d="M10 2h4v1h-2v2h-2v4h3v1h-2v2H9v1H8v-3H5V9h1V7h1V5h2V3h1Z" />
    </>
  ),
  gear: (
    <>
      <path d="M7 0h6v3h2V2h3v3h-1v2h3v6h-3v2h1v3h-3v-1h-2v3H7v-3H5v1H2v-3h1v-2H0V7h3V5H2V2h3v1h2Z" />
      <path fill="#677699" d="M9 2h2v3h3v1h1v3h3v2h-3v3h-1v1h-3v3H9v-3H6v-1H5v-3H2V9h3V6h1V5h3Z" />
      <path fill="#a2b3d2" d="M9 2h2v3h3v1h1v3H5V6h1V5h3Z" />
      <path d="M8 6h4v1h1v1h1v4h-1v1h-1v1H8v-1H7v-1H6V8h1V7h1z" />
      <path fill="#fffbed" d="M9 8h2v1h1v2h-1v1H9v-1H8V9h1z" />
    </>
  ),
  heart: (
    <>
      <path d="M2 2h6v2h4V2h6v2h2v7h-2v2h-2v2h-2v2h-2v2H8v-2H6v-2H4v-2H2v-2H0V4h2z" />
      <path fill="#e83452" d="M2 5h2V4h3v2h2v1h2V6h2V4h3v1h2v5h-2v2h-2v2h-2v2H8v-2H6v-2H4v-2H2Z" />
      <path fill="#ff655e" d="M2 5h2V4h3v2h2v1h2V6h2V4h3v5h-2v2h-2v2H8v-1H6v-2H4V9H2Z" />
      <path fill="#fff5db" d="M4 5h3v2H4v2H3V6h1z" />
    </>
  ),
  fire: (
    <>
      <path fill="#882335" d="M9 0h3v2h2v2h2v5h1V7h1v3h1v6h-2v2h-2v1H5v-1H3v-2H1v-6h1V8h2V6h1V4h1v4h1V6h2Z" />
      <path fill="#ff5c26" d="M10 2h1v1h2v2h1v3h1v4h1v-1h1v5h-2v1H5v-1H3v-5h1V9h1v2h2V9h2V7h1Z" />
      <path fill="#ffae15" d="M10 6h1v2h2v4h1v2h1v2h-2v2H7v-1H5v-4h2v1h1v-3h2Z" />
      <path fill="#fff373" d="M10 12h1v2h2v3h-2v1H8v-3h2Z" />
    </>
  ),
  leaf: (
    <>
      <path
        fill="#165745"
        d="M15 1h4v10h-1v2h-2v2h-2v1h-3v1H6v-1H5v1H4v1H3v1H0v-2h1v-1h1v-1h1V9h1V7h2V5h2V4h3V3h4Z"
      />
      <path fill="#43be57" d="M16 3h1v8h-1v2h-2v1h-3v1H6v-1H5V9h1V7h2V6h3V5h4V4h1Z" />
      <path fill="#a5ef42" d="M16 3h1v3h-2v1h-2v1h-2v2H9v2H7v1H5V9h1V7h2V6h3V5h4V4h1Z" />
      <path fill="#18703b" d="M3 15h2v-2h2v-2h2v-1h2V8h2V7h2V6h1v2h-1v1h-2v1h-2v2H9v1H7v2H5v1H3Z" />
    </>
  ),
  water: (
    <>
      <path fill="#22376b" d="M9 0h2v2h2v3h2v3h2v2h1v6h-2v2h-3v2H7v-2H4v-2H2v-6h1V8h2V5h2V2h2Z" />
      <path fill="#2989f5" d="M9 3h2v2h1v2h2v2h1v2h1v4h-2v2H6v-2H4v-4h1V9h1V7h2V5h1Z" />
      <path fill="#52d9fc" d="M9 3h2v2h1v2h2v2h1v3h-2v2H7v-1H5V9h1V7h2V5h1Z" />
      <path fill="#ecfcff" d="M7 8h2v2H7v3H6V9h1Z" />
    </>
  ),
  bulb: (
    <>
      <path d="M6 0h8v2h2v2h2v7h-2v2h-2v5h-2v2H8v-2H6v-5H4v-2H2V4h2V2h2Z" />
      <path fill="#ffb628" d="M7 2h6v2h2v1h1v5h-2v2h-2v2H8v-2H6v-2H4V5h1V4h2Z" />
      <path fill="#ffe65f" d="M7 2h5v2h2v6h-2v2H8v-2H6V9H4V5h1V4h2Z" />
      <path fill="#fffce1" d="M7 4h3v1H8v1H7v2H6V5h1Z" />
      <path fill="#ef8221" d="M9 10h2v4H9z" />
      <path fill="#a2bad3" d="M8 16h4v1H8Z" />
    </>
  ),
  sparkle: <path fill="currentColor" d="M9 0h2v5h2v2h2v2h5v2h-5v2h-2v2h-2v5H9v-5H7v-2H5v-2H0V9h5V7h2V5h2Z" />,
  lock: (
    <>
      <path d="M7 1h6v1h2v2h1v5h2v10H2V9h2V4h1V2h2zm0 4v4h6V5h-1V4H8v1Z" fillRule="evenodd" />
      <path fill="#abbad0" d="M4 11h12v6H4z" />
      <path d="M9 12h2v4H9z" />
    </>
  ),
  close: <path d="M2 4l2-2 6 6 6-6 2 2-6 6 6 6-2 2-6-6-6 6-2-2 6-6Z" />,
  check: <path d="M0 10l3-3 5 5L17 3l3 3L8 18Z" />,
  arrow: <path d="M10 2h3v2h2v2h2v2h2v4h-2v2h-2v2h-2v2h-3v-4h2v-2H1V8h11V6h-2Z" />,
}

export type Icon = keyof typeof art
export function Pixel({ name, size = 24 }: { name: Icon; size?: number }) {
  return (
    <svg
      className={`pixel icon-${name}`}
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill={ink}
      aria-hidden="true"
      focusable="false"
      shapeRendering="crispEdges"
    >
      {art[name]}
    </svg>
  )
}
