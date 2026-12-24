import { isLifting, settingMax } from './hoist.ts'
import { canLink, isMechanism } from './chain.ts'
import {
  firstChain,
  firstHoist,
  missions,
  workshop,
  parts,
  items,
  type Machine,
  type Track,
  type Kind,
} from './missions.ts'
import { simulate } from './engine.ts'

export const labIndex = missions.length
export interface Save {
  index: number
  wins: Record<number, Machine>
  mistakes: number[]
  inventions: Track[]
  lab: Track
  slow: boolean
  autoRead: boolean
  sound: boolean
}

export const key = 'pokemeca:1'
export const fresh = (): Save => ({
  index: 0,
  wins: {},
  mistakes: missions.map(() => 0),
  inventions: [],
  lab: workshop(),
  slow: false,
  autoRead: false,
  sound: true,
})
export const modelFor = (i: number, save: Save) => (i === labIndex ? save.lab : missions[i].model)
export const score = (save: Save) => Object.keys(save.wins).length
const starters = [25, 133, 16, 7, 4, 81, 143]
export const available = (stars: number) => [
  ...starters,
  ...Array.from({ length: 151 }, (_, i) => i + 1)
    .filter((id) => !starters.includes(id))
    .slice(0, stars * 8),
]
export function ability(id: number): Kind {
  if ([81, 82, 100, 101, 25, 26, 125, 135, 145].includes(id)) return 'magnet'
  if ([4, 5, 6, 37, 38, 58, 59, 77, 78, 126, 136, 146].includes(id)) return 'flame'
  if (
    [
      7, 8, 9, 54, 55, 60, 61, 62, 72, 73, 79, 80, 86, 87, 90, 91, 98, 99, 116, 117, 118, 119, 120, 121, 129,
      130, 131, 134,
    ].includes(id)
  )
    return 'jet'
  return 'wind'
}

function validLab(s: Track) {
  const pos = (p: { x: number; y: number }) => Number.isFinite(p.x) && Number.isFinite(p.y)
  return (
    s.type === 'track' &&
    s.lab === true &&
    pos(s.start) &&
    pos(s.goal) &&
    Object.hasOwn(items, s.item) &&
    Number.isInteger(s.friend) &&
    s.friend >= 1 &&
    s.friend <= 151 &&
    Array.isArray(s.pieces) &&
    s.pieces.length <= 12 &&
    s.pieces.every(
      (p, i) =>
        pos(p) &&
        Number.isFinite(p.angle) &&
        Number.isFinite(p.width) &&
        Object.hasOwn(parts, p.kind) &&
        (p.input === undefined || (Number.isInteger(p.input) && canLink(s.pieces, p.input, i))) &&
        (!isMechanism(p.kind) ||
          (Number.isInteger(p.setting) &&
            p.setting! >= (isLifting(p.kind) ? 1 : p.kind === 'lever' ? -1 : 0) &&
            p.setting! <= (isLifting(p.kind) ? settingMax[p.kind] : p.kind === 'circuit' ? 3 : 1))) &&
        (p.helper === undefined || (Number.isInteger(p.helper) && p.helper >= 1 && p.helper <= 151)),
    )
  )
}

export function readSave(raw: string | null): Save {
  const empty = fresh()
  if (!raw) return empty
  try {
    const s: Save = JSON.parse(raw)
    // Earlier saves stored the workshop right after the last available mission.
    if (Array.isArray(s.mistakes) && [firstChain, firstHoist].includes(s.mistakes.length)) {
      if (s.index === s.mistakes.length) s.index = labIndex
      s.mistakes.push(...missions.slice(s.mistakes.length).map(() => 0))
    }
    if (
      !Number.isInteger(s.index) ||
      s.index < 0 ||
      s.index > labIndex ||
      !validLab(s.lab) ||
      !Array.isArray(s.inventions) ||
      !s.inventions.every(validLab) ||
      !Array.isArray(s.mistakes) ||
      s.mistakes.length !== missions.length ||
      !s.mistakes.every(Number.isInteger)
    )
      return empty
    const wins: Record<number, Machine> = {}
    for (const [id, m] of Object.entries(s.wins)) {
      if (missions[+id]?.model.type === m.type && simulate(m).win) wins[+id] = m
    }
    return { ...s, wins, autoRead: s.autoRead === true, sound: s.sound !== false }
  } catch {
    return empty
  }
}
export function load() {
  try {
    return readSave(localStorage.getItem(key))
  } catch {
    return fresh()
  }
}
