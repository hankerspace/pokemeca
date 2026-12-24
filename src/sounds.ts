import { useEffect, useMemo, useRef } from 'react'
import bank from './assets/atelier.mp3?inline'
import { adjustment, clips, cues, type Effect } from './soundCues'
import type { Film } from './engine'
import type { Machine } from './missions'

class Player {
  private context?: AudioContext
  private resumed?: Promise<void>
  private samples?: Promise<AudioBuffer>
  private active = new Set<AudioBufferSourceNode>()
  private generation = 0

  // Le premier appel se fait dans le geste qui déplace une pièce ou lance l'expérience.
  prepare() {
    try {
      const ctx = (this.context ??= new AudioContext())
      if (ctx.state !== 'running') this.resumed = ctx.resume().catch(() => {})
      if (!this.samples) {
        this.samples = fetch(bank)
          .then((r) => r.arrayBuffer())
          .then((bytes) => ctx.decodeAudioData(bytes))
        this.samples.catch(() => {
          this.samples = undefined
        })
      }
    } catch {
      /* Le jeu fonctionne aussi sans Web Audio. */
    }
  }

  stop() {
    this.generation++
    for (const source of this.active) {
      source.stop()
      source.disconnect()
    }
    this.active.clear()
  }

  async play(sound: Effect, volume: number) {
    const ctx = this.context
    if (!ctx || !this.samples || document.hidden) return
    const generation = this.generation
    try {
      const [audio] = await Promise.all([this.samples, this.resumed])
      if (generation !== this.generation || document.hidden || ctx.state !== 'running') return
      const source = ctx.createBufferSource()
      const gain = ctx.createGain()
      source.buffer = audio
      source.connect(gain)
      gain.gain.value = volume
      gain.connect(ctx.destination)
      source.onended = () => {
        this.active.delete(source)
        source.disconnect()
        gain.disconnect()
      }
      source.start(0, ...clips[sound])
      this.active.add(source)
    } catch {
      /* Une erreur de décodage ne doit pas bloquer l'expérience. */
    }
  }
}

export function useSounds(
  enabled: boolean,
  panelOpen: boolean,
  model: Machine,
  film: Film | null,
  tick: number,
  playing: boolean,
) {
  const player = useMemo(() => new Player(), [])
  const events = useMemo(() => (film ? cues(model, film) : []), [model, film])
  const lastTick = useRef(-1)
  const lastEdit = useRef(-Infinity)
  useEffect(() => {
    const onHide = () => {
      if (document.hidden) player.stop()
    }
    document.addEventListener('visibilitychange', onHide)
    return () => {
      document.removeEventListener('visibilitychange', onHide)
      player.stop()
    }
  }, [player])

  useEffect(() => {
    const prev = lastTick.current
    lastTick.current = film ? tick : -1
    if (!film) return
    if (!enabled || panelOpen) return
    if (!playing && tick < film.frames.length - 1) {
      player.stop()
      return
    }
    // Une image sautée par le navigateur compte. Un déplacement du curseur ne doit
    // pas rejouer en rafale toutes les étapes que l'on vient de franchir.
    const from = tick - prev > 6 ? tick - 1 : prev
    for (const cue of events) {
      if (cue.at > from && cue.at <= tick) void player.play(cue.sound, cue.volume)
    }
  }, [events, enabled, panelOpen, film, tick, playing, player])

  useEffect(() => {
    if (!enabled || panelOpen) player.stop()
  }, [player, enabled, panelOpen])
  return {
    stop: () => {
      player.stop()
      lastTick.current = -1
    },
    prepare: () => {
      if (enabled) player.prepare()
    },
    edit: (m: Machine, index: number) => {
      const now = performance.now()
      if (enabled && !panelOpen && now - lastEdit.current >= 160) {
        player.prepare()
        void player.play(adjustment(m, index), 0.23)
      }
      lastEdit.current = now
    },
  }
}
