import { dropStart, isLifting, loadStart, rig, separation, settingMax, travel } from './hoist.ts'
import {
  isMechanism,
  powered,
  elapsed,
  engage,
  linkProblem,
  leverPose,
  pivot,
  type Timeline,
} from './chain.ts'
import {
  pt,
  type Lever,
  type Machine,
  type Mission,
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
export type Film = {
  frames: Frame[]
  win: boolean
  message: string
  fault?: number
  events?: Timeline
  shots?: { start: number; frames: Frame[] }[]
}
const frame = (pos: Point, spin = 0, hit = -1, ice = 1): Frame => ({ ...pos, spin, hit, ice })
const still = (win: boolean, message: string, fault?: number): Film => ({
  frames: Array.from({ length: 166 }, () => frame(pt(0, 0))),
  win,
  message,
  fault,
})
export const isBoard = (p: Part) => p.kind === 'ramp' || p.kind === 'spring'
export const dir = (p: { angle: number }) => pt(Math.cos(radians(p.angle)), Math.sin(radians(p.angle)))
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

export function iceLeft(s: Track, ice: Part, events: Timeline, tick: number) {
  let remaining = 1
  if (ice.kind === 'ice')
    s.pieces.forEach((p, i) => {
      if (p.kind !== 'flame' || !inBeam(p, ice.x, ice.y, 235)) return
      const e = events[i]
      if (p.input !== undefined && (!e || !powered(events, i, tick))) return
      const start = e ? e.at + e.delay : 0
      remaining = Math.min(remaining, Math.max(0, 1 - ((tick - start) * 2) / 61))
    })
  return remaining
}

function launch(pos: Point, start: number, bell = false) {
  return {
    x: pos.x,
    y: pos.y,
    vx: bell ? 189 : 0,
    vy: bell ? -295 : 0,
    spin: 0,
    hit: -1,
    slow: 0,
    exited: false,
    start,
    frames: [frame(pt(pos.x, pos.y))],
  }
}
type Moving = ReturnType<typeof launch>

// Fixed 1/120 s substeps. Each released object uses the same collision model.
export function trajectory(s: Track): Film {
  const events: Timeline = s.pieces.map(() => null)
  const primary = launch(s.start, 0, s.bell)
  const balls = [primary]
  const film: Film = { frames: primary.frames, shots: [], events, win: false, message: '' }
  const dt = 1 / 120
  const shapes = s.pieces.map((p) => ({ p, d: dir(p) }))
  const chained = s.pieces.some((p) => isMechanism(p.kind))
  s.pieces.forEach((p, i) => {
    if (p.kind === 'counterweight' && p.input === undefined) engage(s.pieces, events, i, 0, 1)
  })
  let last = -1
  function move(b: Moving, tick: number) {
    let { x, y, vx, vy } = b
    let ax = 0,
      ay = s.item === 'balloon' ? -125 : 760
    for (const [index, { p, d }] of shapes.entries()) {
      if (p.input !== undefined && !powered(events, index, tick)) continue
      if ((p.kind === 'wind' || p.kind === 'jet') && inBeam(p, x, y, 340)) {
        const force = p.kind === 'wind' ? 510 : 1250
        ax += d.x * force
        ay += d.y * force
      }
      if (p.kind === 'magnet' && s.item === 'steel') {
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
    for (const [index, shape] of shapes.entries()) {
      const { p } = shape
      let d = shape.d,
        cx = p.x,
        cy = p.y,
        height = 13,
        surfaceVy = 0
      if (p.kind === 'pulley' || p.kind === 'counterweight') {
        const load = p.kind === 'pulley'
        const motion = events[index]
        const sign = load ? -1 : 1
        const shifted = travel(motion, tick)
        const rope = s.pieces[rig(s.pieces, index).rope]
        cx -= load ? 0 : separation
        cy += (load ? loadStart : dropStart(rope?.setting ?? 2)) + sign * shifted
        height = load ? 32 : 27
        surfaceVy = sign * (shifted - travel(motion, tick - 0.5)) * 120
      } else if (p.kind === 'ice') {
        const remaining = iceLeft(s, p, events, tick)
        if (remaining <= 0.03) continue
        height = 46 * remaining
        cy += 46 - height
      } else if (p.kind === 'lever') {
        const pose = leverPose(p, events[index], tick)
        cx = pose.x
        cy = pose.y
        d = dir(pose)
      } else if (p.kind === 'gate') {
        const openness = events[index]?.output ? elapsed(events, index, tick) : 0
        if (openness === 1) continue
        height = 70 * (1 - openness)
        cy -= 70 * openness
      } else if (!isBoard(p)) continue
      const half = p.width / 2
      const u = (x - cx) * d.x + (y - cy) * d.y,
        v = (y - cy) * d.x - (x - cx) * d.y
      const offU = u - clamp(u, -half, half),
        offV = v - clamp(v, -height, height)
      const dist = Math.hypot(offU, offV)
      if (dist >= radius) continue
      const nx = dist ? (offU * d.x - offV * d.y) / dist : d.y
      const ny = dist ? (offU * d.y + offV * d.x) / dist : -d.x
      x += nx * (radius - dist)
      y += ny * (radius - dist)
      const incoming = vx * nx + (vy - surfaceVy) * ny
      if (incoming >= 0) continue
      last = index
      if (incoming < -30) b.hit = index
      if (p.kind === 'lever' && ny < 0 && Math.abs(u - pivot(p)) > 7) {
        engage(s.pieces, events, index, Math.ceil(tick), Math.sign(u - pivot(p)))
      }
      const bounce =
        p.kind === 'spring' ? Math.max(435, -incoming * 0.97) : incoming < -180 ? -incoming * 0.085 : 0
      vx += nx * (bounce - incoming)
      vy += ny * (bounce - incoming)
      if (p.kind !== 'spring') {
        vx *= 0.999
        vy *= 0.999
      }
    }
    b.spin += (vx * dt) / radius
    b.slow = Math.abs(vx) + Math.abs(vy) < 2 ? b.slow + 1 : 0
    b.exited = y > center || y < -150 || x < -55 || x > 1015
    Object.assign(b, { x, y, vx, vy })
  }
  for (let i = 1; i <= (chained ? 1920 : 660); i++) {
    const tick = i / 2
    for (const ball of balls) {
      if (!ball.exited) move(ball, tick)
      if (distance(s.goal, ball) <= (s.bell ? 60 : 94)) film.win = true
    }
    if (i % 2 === 0) {
      const ice = Math.min(1, ...s.pieces.map((p) => iceLeft(s, p, events, tick)))
      for (const b of balls) {
        b.frames.push(frame(pt(b.x, b.y), b.spin, b.hit, ice))
        b.hit = -1
      }
      events.forEach((e, index) => {
        const p = s.pieces[index]
        if (!e || !e.output || e.at + e.delay !== tick || p.kind !== 'dropper') return
        const b = launch(p, tick)
        balls.push(b)
        film.shots!.push({ start: b.start, frames: b.frames })
      })
    }
    if (film.win) return film
    if (balls.every((b) => b.exited || b.slow > 54) && !events.some((e) => e && e.at + e.delay >= tick)) break
  }
  const { x, slow } = balls.at(-1)!
  const blocked = last >= 0 && s.pieces[last].kind === 'ice'
  const wrongWay = (x - s.start.x) * (s.goal.x - s.start.x) < -15
  film.message =
    linkProblem(s.pieces, events) ??
    (blocked
      ? 'La glace bloque encore le passage.'
      : wrongWay
        ? 'Ça part de l’autre côté ! Essaie dans l’autre sens.'
        : slow > 54
          ? 'Ça s’arrête ici. Comment donner de l’élan ?'
          : x < s.goal.x - 65
            ? 'Il manque un peu de distance vers la droite.'
            : x > s.goal.x + 65
              ? 'Il faut aller un peu plus à gauche.'
              : 'Presque ! Regarde la hauteur du passage.')
  film.fault = last
  return film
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
    else if (p.kind === 'lever') p.setting = clamp((p.setting ?? 0) + delta, -1, 1)
    else if (isLifting(p.kind))
      p.setting =
        p.kind === 'pulley' ? (p.setting === 1 ? 2 : 1) : clamp(p.setting! + delta, 1, settingMax[p.kind])
    else if (p.kind === 'gear') p.setting = p.setting ? 0 : 1
    else if (p.kind === 'circuit') p.setting = (p.setting ?? 0) ^ (delta < 0 ? 1 : 2)
    else if (isMechanism(p.kind)) return m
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
      if (isMechanism(p.kind)) {
        const setting = solution[j++]
        if (setting !== p.setting) {
          p.setting =
            p.kind === 'circuit' ? (p.setting ?? 0) ^ (((p.setting ?? 0) ^ setting) & 1 ? 1 : 2) : setting
          index = i
        }
      } else if (p.kind === 'magnet') {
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

// The workshop examples use the same solutions and physics as the missions.
export function example(mission: Mission): Track {
  let model = mission.model
  if (model.type !== 'track') throw new Error('Ce montage ne tient pas sur la piste.')
  // The switch and the return wire can each need one adjustment.
  for (let n = 0; n < mission.solution.length * 2; n++) {
    const change = guide(model, mission.solution)
    if (change.index === -1 || change.model.type !== 'track') break
    model = change.model
  }
  return { ...model, lab: true, pieces: model.pieces.map((p) => ({ ...p, fixed: false, move: true })) }
}
