import { isLifting, placeRig, separation } from './hoist'
import { isMechanism } from './chain'
import { useRef, type PointerEvent, type SVGProps } from 'react'
import { adjust, clamp, copy, distance, isBoard, type Film } from './engine'
import { type Machine, type Point } from './missions'
import { Course } from './Track'
import { Balance, Generator } from './Mechanisms'
import { Pixel } from './Pixel'

type Binding = (i: number, label: string) => SVGProps<SVGGElement>
export interface SceneProps<T extends Machine> {
  model: T
  bind: Binding
  film: Film | null
  tick: number
  selected: number
  won: boolean
}
interface Gesture {
  index: number
  start: Point
  original: Machine
  moved: boolean
  pointer: number
}

export function Scene({
  model,
  selected,
  film,
  tick,
  won,
  edit,
}: Omit<SceneProps<Machine>, 'bind'> & { edit: (m: Machine, index: number) => void }) {
  const svg = useRef<SVGSVGElement>(null)
  const drag = useRef<Gesture | null>(null)
  function point(e: PointerEvent) {
    return new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.current!.getScreenCTM()!.inverse())
  }
  function tap(index: number, where?: Point) {
    if (model.type === 'power') return edit(adjust(model, index, 1), index)
    if (model.type === 'track' && index >= 0 && where) {
      const p = model.pieces[index]
      if (
        !model.lab &&
        (isLifting(p.kind) || p.kind === 'gear' || p.kind === 'circuit' || p.kind === 'lever')
      ) {
        const midpoint = p.x - (p.kind === 'counterweight' ? separation : p.kind === 'rope' ? 97 : 0)
        return edit(
          adjust(model, index, (p.kind === 'circuit' ? where.y < p.y : where.x < midpoint) ? -1 : 1),
          index,
        )
      }
      if (isBoard(p) && Math.abs(where.x - p.x) > p.width * 0.22) {
        return edit(adjust(model, index, where.x < p.x ? -1 : 1), index)
      }
    }
    edit(model, index < 0 ? selected : index)
  }
  const bind: Binding = (i, label) =>
    film
      ? {}
      : {
          role: 'button',
          'aria-label': label,
          tabIndex: 0,
          className: 'interactive',
          onKeyDown(e) {
            if (e.key === ' ' || e.key === 'Enter') {
              e.preventDefault()
              tap(i)
            }
            if (i >= 0 && ['ArrowRight', 'ArrowLeft'].includes(e.key)) {
              e.preventDefault()
              edit(adjust(model, i, e.key === 'ArrowRight' ? 1 : -1), i)
            }
          },
          onPointerDown(e) {
            if (e.button !== 0 || drag.current) return
            e.preventDefault()
            svg.current!.setPointerCapture(e.pointerId)
            drag.current = { index: i, start: point(e), original: model, moved: false, pointer: e.pointerId }
          },
        }
  function move(e: PointerEvent) {
    const gesture = drag.current
    if (!gesture || gesture.pointer !== e.pointerId || film) return
    const { index: i, start, original } = gesture
    const at = point(e)
    if (distance(at, start) < 6 && !gesture.moved) return
    gesture.moved = true
    const dx = at.x - start.x,
      dy = at.y - start.y
    if (original.type === 'lever') return edit(adjust(original, i, Math.round(dx / 73)), i)
    if (original.type === 'power') return
    const m = copy(original)
    if (i < 0) {
      const dest = i === -1 ? m.start : m.goal
      dest.x = clamp(dest.x + dx, 75, 885)
      dest.y = clamp(dest.y + dy, i === -1 ? 48 : 155, i === -1 ? 324 : 298)
      return edit(m, selected)
    }
    const p = m.pieces[i]
    if (p.move && isLifting(p.kind)) {
      placeRig(m.pieces, i, p.x + dx, p.y + dy)
    } else if (p.move && !(isBoard(p) && Math.abs(start.x - p.x) > p.width * 0.35)) {
      p.x = clamp(p.x + dx, Math.max(p.width / 2, 70), 960 - Math.max(p.width / 2, 70))
      p.y = clamp(p.y + dy, 65, 326)
    } else if (isBoard(p)) {
      const sign = start.x < p.x ? -1 : 1
      const angle = (Math.atan2(sign * dy, Math.max(Math.abs(start.x - p.x), 80)) * 180) / Math.PI
      p.angle = clamp(p.angle + Math.round(angle / 12) * 12, -36, 36)
    } else if (isMechanism(p.kind)) {
      if (p.kind === 'lever') return edit(adjust(original, i, Math.round(dx / 54)), i)
      return
    } else {
      p.angle = Math.round((Math.atan2(at.y - p.y, at.x - p.x) * 4) / Math.PI) * 45
    }
    edit(m, i)
  }
  const props = { bind, film, tick, won, selected }
  return (
    <section
      className={
        'scene ' +
        model.type +
        (model.type === 'track' && model.lab ? ' free' : '') +
        (model.type === 'track' && model.pieces.some((p) => isMechanism(p.kind)) ? ' chain' : '')
      }
      aria-label="Ta machine"
    >
      <svg
        className="world"
        viewBox="0 0 960 400"
        ref={svg}
        onPointerMove={move}
        onLostPointerCapture={() => (drag.current = null)}
        onPointerUp={(e) => {
          const current = drag.current
          if (
            current &&
            current.pointer === e.pointerId &&
            (!current.moved || model.type === 'power') &&
            !film
          )
            tap(current.index, current.start)
          drag.current = null
        }}
      >
        {model.type === 'track' ? (
          <Course {...props} model={model} />
        ) : model.type === 'lever' ? (
          <Balance {...props} model={model} />
        ) : (
          <Generator {...props} model={model} />
        )}
      </svg>
      {won && (
        <div className="sparkles" aria-hidden>
          {Array.from({ length: 22 }, (_, i) => (
            <span
              style={{
                left: ((i * 53) % 96) + 2 + '%',
                bottom: ((i * 31) % 68) + 7 + '%',
                animationDelay: (i % 6) * 0.09 + 's',
              }}
              key={i}
            >
              <Pixel name={i % 3 ? 'sparkle' : 'star'} size={i % 2 ? 25 : 34} />
            </span>
          ))}
        </div>
      )}
    </section>
  )
}
