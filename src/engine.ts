import {
  pt,
  type Lever,
  type Machine,
  type Part,
  type Point,
  type Power,
  type Track,
  type Wire,
} from './missions.ts'

export const clamp = (x: number, min: number, max: number) => Math.min(max, Math.max(min, x))
export const radians = (deg: number) => (deg * Math.PI) / 180
export const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y)
export const center = 365
export const radius = 23
export type Frame = Point & { spin: number; hit: number; ice: number }
export type Film = { frames: Frame[]; win: boolean; message: string; fault?: number }
const frame = (pos: Point, spin = 0, hit = -1, ice = 1): Frame => ({ ...pos, spin, hit, ice })
const still = (win: boolean, message: string, fault?: number): Film => ({
  frames: Array.from({ length: 166 }, () => frame(pt(0, 0))),
  win,
  message,
  fault,
})
export const isBoard = (p: Part) => p.kind === 'ramp' || p.kind === 'spring'
export const dir = (p: Part) => pt(Math.cos(radians(p.angle)), Math.sin(radians(p.angle)))
function inBeam(p: Part, x: number, y: number, reach: number) {
  const d = dir(p),
    along = (x - p.x) * d.x + (y - p.y) * d.y
  return along > 0 && along < reach && Math.abs((x - p.x) * d.y - (y - p.y) * d.x) < 49 + along * 0.09
}
export function heated(s: Track, ice: Part) {
  return ice.kind === 'ice' && s.pieces.some((p) => p.kind === 'flame' && inBeam(p, ice.x, ice.y, 235))
}
export function heat(s: Track) {
  return s.pieces.some((p) => heated(s, p))
}

// Fixed 1/120 s substeps. Resolve a disk against each oriented box in its local frame.
export function trajectory(s: Track): Film {
  let { x, y } = s.start
  let vx = s.bell ? 189 : 0,
    vy = s.bell ? -295 : 0
  let spin = 0,
    last = -1,
    slow = 0,
    ice = 1,
    hit = -1
  const frames = [frame(s.start)]
  const dt = 1 / 120,
    melts = heat(s),
    steel = s.item === 'steel'
  const shapes = s.pieces.map((p) => ({ p, d: dir(p), warming: heated(s, p) }))
  for (let i = 1; i <= 660; i++) {
    let ax = 0,
      ay = s.item === 'balloon' ? -125 : 760
    if (melts) ice = Math.max(0, 1 - i / 61)
    for (const { p, d } of shapes) {
      if ((p.kind === 'wind' || p.kind === 'jet') && inBeam(p, x, y, 340)) {
        const force = p.kind === 'wind' ? 510 : 1250
        ax += d.x * force
        ay += d.y * force
      }
      if (p.kind === 'magnet' && steel) {
        const length = Math.max(1, Math.hypot(p.x - x, p.y - y))
        if (length < 380) {
          const force = Math.min(625, 160000 / length)
          ax += (force * (p.x - x)) / length
          ay += (force * (p.y - y)) / length
        }
      }
    }
    vx += ax * dt
    vy += ay * dt
    x += vx * dt
    y += vy * dt
    for (const [index, { p, d, warming }] of shapes.entries()) {
      const remaining = warming ? ice : 1
      if (!isBoard(p) && !(p.kind === 'ice' && remaining > 0.03)) continue
      const half = p.width / 2,
        height = p.kind === 'ice' ? 46 * remaining : 13
      const dy = y - p.y - (warming ? 46 * (1 - remaining) : 0)
      const u = (x - p.x) * d.x + dy * d.y,
        v = dy * d.x - (x - p.x) * d.y
      const offU = u - clamp(u, -half, half),
        offV = v - clamp(v, -height, height)
      const dist = Math.hypot(offU, offV)
      if (dist >= radius) continue
      const nx = dist ? (offU * d.x - offV * d.y) / dist : d.y
      const ny = dist ? (offU * d.y + offV * d.x) / dist : -d.x
      x += nx * (radius - dist)
      y += ny * (radius - dist)
      const incoming = vx * nx + vy * ny
      if (incoming >= 0) continue
      last = index
      if (incoming < -30) hit = index
      const bounce =
        p.kind === 'spring' ? Math.max(435, -incoming * 0.97) : incoming < -180 ? -incoming * 0.085 : 0
      vx += nx * (bounce - incoming)
      vy += ny * (bounce - incoming)
      if (p.kind !== 'spring') {
        vx *= 0.999
        vy *= 0.999
      }
    }
    spin += (vx * dt) / radius
    if (i % 2 === 0) {
      frames.push(frame(pt(x, y), spin, hit, ice))
      hit = -1
    }
    if (distance(s.goal, pt(x, y)) <= (s.bell ? 60 : 94)) return { frames, win: true, message: '' }
    slow = Math.abs(vx) + Math.abs(vy) < 2 ? slow + 1 : 0
    if (slow > 54 || y > center || y < -150 || x < -55 || x > 1015) break
  }
  const blocked = last >= 0 && s.pieces[last].kind === 'ice' && !shapes[last].warming
  const wrongWay = (x - s.start.x) * (s.goal.x - s.start.x) < -15
  const message = blocked
    ? 'La glace bloque encore le passage.'
    : wrongWay
      ? 'Ça part de l’autre côté ! Essaie dans l’autre sens.'
      : slow > 54
        ? 'Ça s’arrête ici. Comment donner de l’élan ?'
        : x < s.goal.x - 65
          ? 'Il manque un peu de distance vers la droite.'
          : x > s.goal.x + 65
            ? 'Il faut aller un peu plus à gauche.'
            : 'Presque ! Regarde la hauteur du passage.'
  return { frames, win: false, message, fault: last }
}

export function torque(s: Lever) {
  return s.massR * (s.right - s.pivot) - s.massL * (s.pivot - s.left)
}
export function lever(s: Lever): Film {
  const turn = Math.sign(torque(s))
  const goal = s.lift === 'balance' ? 0 : s.lift === 'left' ? 1 : -1
  return still(
    turn === goal,
    turn === 0
      ? 'Les deux côtés se compensent. La planche reste droite.'
      : 'Le côté ' + (turn > 0 ? 'droit' : 'gauche') + ' descend. Observe sa masse et sa distance au pivot.',
  )
}

// Ports are numbered clockwise, starting on the right. A switch opens the connection.
export function ports(w: Wire): number[] {
  if (w.kind === 'switch') return w.turn % 2 ? [0, 2] : []
  return [w.turn, (w.turn + (w.kind === 'corner' ? 1 : 2)) % 4]
}
export function trace(s: Power, row: number): { path: number[]; fault?: number } {
  const path: number[] = []
  let x = 0,
    y = row,
    input = 2
  while (x >= 0 && x < 3 && y >= 0 && y < s.rows) {
    const index = y * 3 + x
    const ends = ports(s.wires[index])
    if (!ends.includes(input) || path.includes(index)) return { path, fault: index }
    path.push(index)
    const out = ends[0] === input ? ends[1] : ends[0]
    x += [1, 0, -1, 0][out]
    y += [0, 1, 0, -1][out]
    input = (out + 2) % 4
  }
  return x === 3 && y === row ? { path } : { path, fault: path.at(-1) }
}
export const rotation = (s: Power) => (-1) ** (1 + s.gears.reduce((sum, n) => sum + n, 0))
export function power(s: Power): Film {
  if (s.gears.length && rotation(s) !== s.direction)
    return still(false, 'La dernière roue tourne à l’envers. Change le nombre de roues.', 0)
  if (s.rows) {
    for (const row of [0, s.rows - 1]) {
      const { fault } = trace(s, row)
      if (fault !== undefined)
        return still(
          false,
          s.wires[fault].kind === 'switch'
            ? 'Le courant ne peut pas traverser l’interrupteur ouvert.'
            : 'Le circuit est coupé sur le fil ' + (row ? 'du bas.' : 'du haut.'),
          fault + s.gears.length,
        )
    }
  }
  return still(true, '')
}
export const simulate = (m: Machine) =>
  m.type === 'track' ? trajectory(m) : m.type === 'lever' ? lever(m) : power(m)

export const copy = <T>(m: T): T => structuredClone(m)
export function adjust(model: Machine, selected: number, delta: number): Machine {
  const m = copy(model)
  if (m.type === 'track') {
    const p = m.pieces[selected]
    if (!p || p.fixed) return m
    if (isBoard(p)) p.angle = clamp(p.angle + delta * 12, -36, 36)
    else if (p.kind === 'magnet') p.x = clamp(p.x + delta * 58, 72, 888)
    else if (p.kind === 'ice') p.y = clamp(p.y + delta * 30, 62, 325)
    else p.angle = (p.angle + delta * 45 + 360) % 360
  } else if (m.type === 'lever') {
    if (selected === 0) m.left = clamp(m.left + delta, 1, m.pivot - 1)
    if (selected === 1) m.pivot = clamp(m.pivot + delta, m.left + 1, m.right - 1)
    if (selected === 2) m.right = clamp(m.right + delta, m.pivot + 1, 9)
  } else if (selected < m.gears.length) {
    m.gears[selected] = 3 - m.gears[selected]
  } else {
    const w = m.wires[selected - m.gears.length]
    w.turn = (w.turn + delta + 4) % (w.kind === 'corner' ? 4 : 2)
  }
  return m
}

// One manipulation at a time for guided experiments.
export function guide(model: Machine, solution: number[]) {
  const m = copy(model)
  let index = -1
  if (m.type === 'track') {
    let j = 0
    m.pieces.forEach((p, i) => {
      if (p.fixed || index !== -1) return
      if (p.kind === 'magnet') {
        const x = solution[j++],
          y = solution[j++]
        if (x !== p.x || y !== p.y) {
          p.x = x
          p.y = y
          index = i
        }
      } else {
        const angle = solution[j++]
        if (p.angle !== angle) {
          p.angle = angle
          index = i
        }
      }
    })
  } else if (m.type === 'lever') {
    // Restore the outer positions first if the current pivot obstructs either one.
    if (m.left >= solution[2]) {
      m.left = solution[0]
      index = 0
    } else if (m.right <= solution[2]) {
      m.right = solution[1]
      index = 2
    } else if (m.pivot !== solution[2]) {
      m.pivot = solution[2]
      index = 1
    } else if (m.left !== solution[0]) {
      m.left = solution[0]
      index = 0
    } else if (m.right !== solution[1]) {
      m.right = solution[1]
      index = 2
    }
  } else {
    index = solution.findIndex((v, i) => v !== (m.gears[i] ?? m.wires[i - m.gears.length].turn))
    if (index >= 0) {
      if (index < m.gears.length) m.gears[index] = solution[index]
      else m.wires[index - m.gears.length].turn = solution[index]
    }
  }
  return { model: m, index }
}
