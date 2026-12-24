import { heat, rotation, torque, type Film } from './engine.ts'
import type { Machine } from './missions.ts'

// Début et durée en secondes dans atelier.mp3. Les extraits sont séparés de 100 ms.
export const clips = {
  peg: [0.0, 0.255],
  release: [0.355, 0.425],
  knock: [0.88, 0.288],
  roll: [1.268, 1.174],
  plop: [2.542, 0.42],
  spring: [3.062, 0.847],
  spark: [4.009, 0.635],
  water: [4.744, 0.73],
  gears: [5.574, 1.732],
  switch: [7.406, 0.287],
  bell: [7.793, 0.732],
  clank: [8.625, 0.683],
  star: [9.408, 1.58],
  pop: [11.088, 0.23],
  wind: [11.418, 0.778],
  flame: [12.296, 0.766],
  ice: [13.162, 0.769],
  bite: [14.031, 0.277],
  magnet: [14.408, 0.776],
  current: [15.284, 0.764],
} as const
export type Effect = keyof typeof clips
export type Cue = { at: number; sound: Effect; volume: number }

// Les images de la simulation restent les mêmes à toutes les vitesses de lecture.
export function cues(machine: Machine, film: Film) {
  const events: Cue[] = []
  const end = film.frames.length - 1
  function add(at: number, sound: Effect, volume = 0.46) {
    if (at <= end) events.push({ at, sound, volume })
  }
  if (machine.type === 'track') {
    if (machine.bell) add(0, 'wind')
    else add(0, machine.lab ? 'pop' : 'release', 0.32)
    const tools = new Set(machine.pieces.map((p) => p.kind))
    if (tools.has('wind')) add(5, 'wind')
    if (tools.has('jet')) add(5, 'water')
    if (tools.has('magnet') && machine.item === 'steel') add(7, 'magnet', 0.32)
    if (tools.has('flame')) add(2, 'flame', 0.32)
    if (heat(machine)) add(23, 'ice', 0.34)

    let previousHit = -10
    for (const [at, frame] of film.frames.entries()) {
      if (frame.hit === -1 || at - previousHit < 6) continue
      const piece = machine.pieces[frame.hit]
      previousHit = at
      if (piece.kind === 'spring') add(at, 'spring')
      else if (piece.kind === 'ice' || machine.item === 'steel') add(at, 'clank', 0.35)
      else {
        add(at, 'knock', 0.38)
        const later = film.frames[at + 15]
        if (later && Math.abs(later.x - frame.x) > 10) add(at + 12, 'roll', 0.19)
      }
    }
    if (film.win && machine.bell) add(end, 'bell')
    else if (film.win && machine.item === 'apple') add(end, 'bite')
  } else if (machine.type === 'lever') {
    add(0, 'peg', 0.33)
    if (torque(machine)) add(16, 'clank', 0.34)
    if (film.win && machine.lift !== 'balance') add(end, 'bell')
    else add(94, 'knock', 0.32)
  } else {
    const drive = machine.gears.length > 0
    if (drive) {
      add(0, machine.source === 7 ? 'water' : 'wind')
      add(12, 'gears', 0.55)
    } else add(0, 'switch')
    if (machine.rows && (!drive || rotation(machine) === machine.direction)) {
      add(drive ? 57 : 11, 'spark')
      if (film.win) add(100, machine.door ? 'clank' : 'current', 0.32)
    }
  }
  add(end, film.win ? 'star' : 'plop', film.win ? 0.31 : 0.33)
  return events.sort((a, b) => a.at - b.at)
}

export function adjustment(model: Machine, index: number): Effect {
  if (model.type === 'power') return index < model.gears.length ? 'release' : 'switch'
  if (model.type === 'lever' || model.pieces[index]?.kind === 'ramp') return 'peg'
  return 'pop'
}
