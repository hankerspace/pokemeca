import { isLifting, liftLabel, rig, settingMax } from './hoist'
import { accepts, closed, isMechanism, powerTool, machineTools, transmits, withoutPiece } from './chain'
import { useState, useEffect, useLayoutEffect, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import { Pixel } from './Pixel'
import { PanelView, type Panel } from './Panels'
import { gradeFor, grades, missions, type Machine, type Track, parts } from './missions'
import { available, key, labIndex, load, modelFor, score } from './save'
import { adjust, guide, isBoard, simulate, type Film } from './engine'
import { pokemon } from './team'
import { Scene } from './Scene'
import { Reader } from './Reader'
import { useSounds } from './sounds'
import './style.css'

function Tilt({ right }: { right: boolean }) {
  return (
    <svg width="43" height="32" viewBox="0 0 43 32" aria-hidden="true">
      <g
        transform={right ? 'translate(43) scale(-1 1)' : ''}
        stroke="#222641"
        strokeWidth="2.7"
        strokeLinejoin="round"
      >
        <path d="M22 18l7 12H15Z" fill="#8ca7d2" />
        <path d="M2 22L38 7l3 7L5 29Z" fill="#ffb745" />
        <path d="M7 1h7v7h5l-9 9L1 8h6Z" fill="#fffbed" />
      </g>
    </svg>
  )
}

function App() {
  const [save, set] = useState(load)
  const [model, update] = useState<Machine>(() => modelFor(save.index, save))
  const [selected, focus] = useState(0)
  const [panel, open] = useState<Panel | null>(null)
  const [hint, hints] = useState(false)
  const [notice, notify] = useState('')
  const [notStored, storageError] = useState(false)
  const [film, setFilm] = useState<Film | null>(null)
  const [tick, seek] = useState(0)
  const [playing, play] = useState(false)
  const [slow, slowDown] = useState(save.slow)
  const [rewatching, rewatch] = useState(false)
  const [earned, gained] = useState(false)
  const [undo, setUndo] = useState<Machine[]>([])
  const lastChange = useRef(0)
  const index = save.index,
    lab = index === labIndex,
    mission = missions[index]
  const grade = lab ? null : grades[gradeFor(index)]
  const stars = score(save)
  const sound = useSounds(save.sound, !!panel, model, film, tick, playing)
  const end = film ? film.frames.length - 1 : 0
  const done = !!film && tick === end
  const won = done && film.win
  const mistakes = save.mistakes[index] ?? 0
  const piece = model.type === 'track' ? model.pieces[selected] : undefined
  const lifting = piece && isLifting(piece.kind)
  const reading = lifting ? ' · ' + liftLabel(piece) : ''
  const tilt = piece && isBoard(piece)
  const canAdjust = model.type !== 'track' || (!!piece && !['gate', 'lamp', 'dropper'].includes(piece.kind))
  const chooser = useRef<HTMLDivElement>(null)
  const canLink = piece && (transmits(piece.kind) || accepts(piece.kind))
  useLayoutEffect(() => {
    if (lab && !film) {
      const active = chooser.current?.querySelector<HTMLElement>('[aria-pressed=true]')
      if (active && active.parentElement) {
        const tray = active.parentElement
        tray.scrollLeft +=
          active.getBoundingClientRect().left -
          tray.getBoundingClientRect().left -
          (tray.clientWidth - active.offsetWidth) / 2
      }
    }
  }, [selected, lab, film])
  const selectedName =
    model.type === 'lever'
      ? ['Poids gauche', 'Pivot', 'Poids droit'][selected]
      : model.type === 'power'
        ? selected < model.gears.length
          ? 'Engrenage'
          : model.wires[selected - model.gears.length]?.kind === 'switch'
            ? 'Interrupteur'
            : 'Fil'
        : piece
          ? parts[piece.kind]
          : ''
  useLayoutEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(save))
    } catch {
      storageError(true)
    }
  }, [save])

  useEffect(() => {
    if (!playing || panel || !film) return
    let frame = 0,
      previous = performance.now(),
      fraction = 0
    const animate = (now: number) => {
      fraction += Math.min(now - previous, 80) * 0.06 * (slow ? 0.35 : 1)
      previous = now
      const step = Math.floor(fraction)
      fraction -= step
      if (step > 0) seek((t) => Math.min(end, t + step))
      frame = requestAnimationFrame(animate)
    }
    frame = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(frame)
  }, [playing, slow, panel, film, end])

  useLayoutEffect(() => {
    if (!done) return
    play(false)
    if (lab || rewatching) return
    rewatch(true)
    if (film.win) {
      gained(!save.wins[index])
      set({ ...save, wins: { ...save.wins, [index]: model } })
    } else {
      const attempts = [...save.mistakes]
      attempts[index]++
      set({ ...save, mistakes: attempts })
    }
  }, [done, film, lab, rewatching, save, index, model])

  function build(message = '') {
    sound.stop()
    setFilm(null)
    play(false)
    seek(0)
    notify(message)
    gained(false)
  }
  function select(i: number, m?: Machine) {
    build()
    open(null)
    hints(false)
    setUndo([])
    const next = m ?? modelFor(i, save)
    focus(m?.type === 'track' && m.lab ? Math.max(0, m.pieces.length - 1) : 0)
    update(next)
    set({ ...save, index: i, lab: next.type === 'track' && next.lab ? next : save.lab })
  }
  function edit(m: Machine, i: number, record = true) {
    focus(m.type === 'track' ? Math.max(0, Math.min(m.pieces.length - 1, i)) : Math.max(0, i))
    if (m === model) return notify('')
    sound.edit(m, i)
    const now = performance.now()
    if (lab && record && (panel || now - lastChange.current > 140 || undo.length === 0))
      setUndo((prev) => [...prev.slice(-29), model])
    lastChange.current = now
    update(m)
    notify('')
    if (m.type === 'track' && m.lab) set((s) => ({ ...s, lab: m }))
  }
  function launch(replay = false) {
    sound.stop()
    sound.prepare()
    notify('')
    gained(false)
    hints(false)
    rewatch(replay)
    setFilm(simulate(model))
    seek(0)
    slowDown(replay || save.slow)
    play(true)
  }
  function tip() {
    if (!mission) return
    const change = guide(model, mission.solution)
    if (simulate(model).win || change.index === -1) {
      notify('Essaie maintenant avec « Lancer » !')
      return
    }
    edit(change.model, change.index)
    notify('Une pièce a changé. Regarde son effet sur la machine !')
  }
  function restart() {
    if (lab) {
      const prev = undo.at(-1)
      if (prev) {
        edit(prev, 0, false)
        setUndo(undo.slice(0, -1))
      }
    } else {
      edit(mission.model, 0)
      hints(false)
      notify('')
    }
  }
  function saveLab(m: Track) {
    if (save.inventions.some((a) => JSON.stringify(a) === JSON.stringify(m))) {
      notify('Cette invention est déjà dans ton album.')
      return
    }
    set({ ...save, inventions: [...save.inventions, m] })
    notify('Invention enregistrée dans ton album !')
  }
  function changePart(direction: number) {
    if (canAdjust) edit(adjust(model, selected, direction), selected)
  }
  function liftTip() {
    if (!piece || model.type !== 'track' || !isLifting(piece.kind)) return ''
    const { rope, pulley, weight } = rig(model.pieces, selected)
    if (rope < 0)
      return 'Ajoute une corde pour relier le contrepoids à la poulie. Si elle est déjà là, touche « Relier ».'
    if (pulley < 0) return 'Ajoute une poulie ou touche « Relier » pour accrocher la corde à une poulie.'
    if (weight < 0) return 'Ajoute un contrepoids ou touche « Relier » pour le suspendre à la corde.'
    return machineTools[piece.kind].tip
  }
  const labTip = lifting
    ? liftTip()
    : piece && isMechanism(piece.kind)
      ? piece.kind !== 'lever' && piece.input === undefined
        ? 'Cette pièce est débranchée. Touche « Relier » pour choisir ce qui la déclenche.'
        : machineTools[piece.kind].tip
      : piece && powerTool(piece.kind) && piece.input !== undefined
        ? 'Ce pouvoir attend le courant. Pour l’utiliser dès le départ, débranche-le dans « Relier ».'
        : piece?.kind === 'magnet'
          ? 'L’aimant attire la bille en acier. Choisis-la dans « Ajouter » puis « Départ ».'
          : piece?.kind === 'flame'
            ? 'Dirige la flamme vers la glace pour la faire fondre.'
            : 'Déplace le départ, les pièces et l’arrivée. Puis lance ta machine !'
  const title = done
    ? won
      ? lab
        ? 'Cible atteinte !'
        : 'Bravo, mission réussie !'
      : lab
        ? 'Fin de l’expérience'
        : 'Encore un essai ?'
    : lab
      ? 'Ma machine'
      : mission.title
  const instruction = done
    ? won
      ? lab
        ? 'Tu peux modifier ta machine ou la garder dans ton album.'
        : mission.lesson
      : !lab && mistakes >= 2
        ? mission.hint
        : film.message
    : notice || (lab ? labTip : hint ? mission.hint : mission.goal)
  const readingHint = instruction === mission?.hint
  const reader = (
    <Reader
      active={!panel}
      text={instruction}
      auto={save.autoRead}
      label={readingHint ? 'Écouter l’indice' : done ? 'Écouter l’explication' : 'Écouter la consigne'}
      delay={done && save.sound ? 800 : 0}
    />
  )
  const horizontal = piece?.kind === 'lever' || model.type === 'lever' || piece?.kind === 'magnet'
  const onlyOne = model.type === 'power' || piece?.kind === 'gear' || piece?.kind === 'pulley'
  function actionLabel(right: boolean) {
    if (piece?.kind === 'pulley') return piece.setting === 1 ? '2 brins' : '1 brin'
    if (piece?.kind === 'counterweight') return right ? 'Alourdir' : 'Alléger'
    if (piece?.kind === 'rope') return right ? 'Allonger' : 'Raccourcir'
    if (piece?.kind === 'gear') return piece.setting ? '2 roues' : '3 roues'
    if (piece?.kind === 'circuit') return right ? 'Tourner le fil' : closed(piece) ? 'Ouvrir' : 'Fermer'
    if (piece?.kind === 'lever') return 'Pivot'
    if (model.type === 'power') {
      if (selectedName === 'Interrupteur') return 'Basculer'
      return selectedName === 'Fil' ? 'Tourner' : 'Changer'
    }
    if (horizontal || tilt) return right ? 'À droite' : 'À gauche'
    if (piece?.kind === 'ice') return right ? 'Descendre' : 'Monter'
    return right ? 'Tourner ↻' : 'Tourner ↺'
  }
  const controls = [-1, 1].map((d) => {
    const right = d === 1
    if (onlyOne && !right) return null
    return (
      <button
        key={d}
        className="big blue"
        aria-label={piece?.kind === 'lever' ? 'Pivot à ' + (right ? 'droite' : 'gauche') : undefined}
        disabled={
          !canAdjust ||
          (piece &&
            isLifting(piece.kind) &&
            !onlyOne &&
            piece.setting === (right ? settingMax[piece.kind] : 1))
        }
        onClick={() => changePart(d)}
      >
        {lifting && !onlyOne ? (
          <span className="weigh" aria-hidden="true">
            {right ? '+' : '−'}
          </span>
        ) : tilt ? (
          <Tilt right={right} />
        ) : (
          <span className={!right ? 'mirror' : ''}>
            <Pixel
              name={
                piece?.kind === 'circuit' && !right
                  ? 'bolt'
                  : piece?.kind === 'gear'
                    ? 'gear'
                    : horizontal
                      ? 'arrow'
                      : 'replay'
              }
              size={24}
            />
          </span>
        )}
        {actionLabel(right)}
      </button>
    )
  })
  const badge = lab ? 'Atelier libre' : 'Mission ' + (index + 1)
  return (
    <main className="game">
      <header>
        <div className="logo" aria-label="PokéMéca">
          <span>
            Poké<em>Méca</em>
          </span>
          <Pixel name="sparkle" size={25} />
          <Pixel name="sparkle" size={15} />
        </div>
        <nav aria-label="Menu du jeu">
          <button
            className="hud stars"
            aria-label={stars + (stars === 1 ? ' étoile' : ' étoiles')}
            onClick={() => open('album')}
          >
            <Pixel name="star" size={29} />
            {stars}
          </button>
          <button className="hud" aria-label="Missions" onClick={() => open('missions')}>
            <Pixel name="map" size={28} />
            <span>Missions</span>
          </button>
          <button className="hud" aria-label="Album" onClick={() => open('album')}>
            <Pixel name="dex" size={26} />
            <span>Album</span>
          </button>
          <button className="hud" aria-label="Réglages" onClick={() => open('options')}>
            <Pixel name="gear" size={26} />
            {grade}
          </button>
        </nav>
      </header>
      <Scene {...{ model, selected, tick, film, won, edit }} />
      <div className="skyBanner">
        <div>{badge}</div>
        <h1>{title}</h1>
      </div>
      <section className="console">
        <button className="badge" aria-label="Choisir une mission" onClick={() => open('missions')}>
          <Pixel name={won ? 'star' : lab ? 'tool' : 'flag'} size={23} />
          <span className="number">
            {badge}
            {!film && reading}
          </span>
          <span className="toolName">{film ? 'Expérience' : (selectedName || badge) + reading}</span>
        </button>
        <div className="status" aria-live="polite">
          <h1>{title}</h1>
          <p>{instruction}</p>
        </div>
        {!film ? (
          <div className="tray">
            {((model.type === 'track' && model.pieces.filter((p) => !p.fixed).length > 1) ||
              model.type !== 'track') && (
              <div ref={chooser} className="chooser">
                {model.type === 'track' ? (
                  model.pieces.map(
                    (p, i) =>
                      !p.fixed && (
                        <button key={i} aria-pressed={i === selected} onClick={() => edit(model, i)}>
                          {parts[p.kind]} {i + 1}
                        </button>
                      ),
                  )
                ) : model.type === 'lever' ? (
                  ['Poids gauche', 'Pivot', 'Poids droit'].map((n, i) => (
                    <button key={i} aria-pressed={selected === i} onClick={() => edit(model, i)}>
                      {n}
                    </button>
                  ))
                ) : (
                  <span>
                    {model.gears.length
                      ? model.rows
                        ? 'Touche une roue ou un fil'
                        : 'Touche une roue'
                      : 'Touche un fil ou le contact'}{' '}
                    · {selectedName} {selected + 1}
                  </span>
                )}
              </div>
            )}
            <div className="actions">
              {lab && (
                <button className="big purple" onClick={() => open('tools')}>
                  <Pixel name="add" size={21} />
                  Ajouter
                </button>
              )}
              {canAdjust && controls}
              <button className="big green" onClick={() => launch()}>
                <Pixel name="play" size={26} />
                Lancer
              </button>
            </div>
            <div className="extras">
              <button
                className="mini reset"
                aria-label={lab ? 'Annuler' : 'Recommencer'}
                onClick={restart}
                disabled={lab && !undo.length}
              >
                <Pixel name="replay" size={18} />
                <span>{lab ? 'Annuler' : 'Recommencer'}</span>
              </button>
              {reader}
              {lab && model.type === 'track' ? (
                <>
                  {canLink && (
                    <button className="mini linkButton" onClick={() => open('links')}>
                      <Pixel name="bolt" size={18} />
                      Relier
                    </button>
                  )}
                  <button
                    className="mini"
                    disabled={!piece}
                    onClick={() => edit(withoutPiece(model, selected), selected)}
                  >
                    <Pixel name="close" size={17} />
                    Retirer
                  </button>
                  <button className="mini yellow" onClick={() => saveLab(model)}>
                    <Pixel name="disk" size={18} />
                    Garder
                  </button>
                </>
              ) : (
                <>
                  <button
                    className="mini yellow"
                    aria-pressed={hint}
                    aria-label={hint ? 'Consigne' : 'Un indice'}
                    onClick={() => {
                      notify('')
                      hints(!hint)
                    }}
                  >
                    <Pixel name="bulb" size={19} />
                    <span>{hint ? 'Consigne' : 'Un indice'}</span>
                  </button>
                  {(hint || mistakes >= 2) && (
                    <button className="mini yellow" onClick={tip}>
                      Aide-moi
                    </button>
                  )}
                  <button
                    className="mini enter-lab"
                    aria-label="Atelier libre"
                    onClick={() => select(labIndex)}
                  >
                    <Pixel name="tool" size={19} />
                    <span>Atelier libre</span>
                  </button>
                </>
              )}
            </div>
          </div>
        ) : !done ? (
          <div className="tray playback">
            <div className="timeline">
              <button
                className="mini"
                aria-label="Image précédente"
                onClick={() => {
                  play(false)
                  seek(Math.max(0, tick - 1))
                }}
              >
                −
              </button>
              <input
                type="range"
                min={0}
                max={end}
                value={tick}
                aria-label="Position de lecture"
                onChange={(e) => {
                  play(false)
                  seek(Number(e.target.value))
                }}
              />
              <button
                className="mini"
                aria-label="Image suivante"
                onClick={() => {
                  play(false)
                  seek(Math.min(end, tick + 1))
                }}
              >
                +
              </button>
            </div>
            <div className="actions">
              <button
                className="big blue"
                onClick={() => {
                  if (!playing) sound.prepare()
                  play(!playing)
                }}
              >
                <Pixel name={playing ? 'pause' : 'play'} />
                {playing ? 'Pause' : 'Suite'}
              </button>
              <button
                className={'big ' + (slow ? 'yellow' : 'neutral')}
                aria-pressed={slow}
                onClick={() => slowDown(!slow)}
              >
                Ralenti
              </button>
              <button className="big neutral" onClick={() => build()}>
                <Pixel name="tool" />
                Modifier
              </button>
            </div>
          </div>
        ) : (
          <div className="tray">
            <div className="actions">
              <button className="big blue" onClick={() => launch(true)}>
                <Pixel name="replay" />
                Revoir
              </button>
              <button
                className={'big ' + (won && !lab ? 'neutral' : 'green')}
                onClick={() => {
                  build()
                  hints(mistakes >= 2 && !lab)
                }}
              >
                <Pixel name="tool" />
                Modifier
              </button>
              {won && !lab && (
                <button
                  className="big green"
                  onClick={() => (index === missions.length - 1 ? open('missions') : select(index + 1))}
                >
                  {index === missions.length - 1 ? 'Missions' : 'Suite'}
                  <Pixel name="arrow" />
                </button>
              )}
              {!won && !lab && mistakes >= 2 && (
                <button
                  className="big yellow"
                  onClick={() => {
                    build()
                    tip()
                  }}
                >
                  Aide-moi
                </button>
              )}
            </div>
            <div className="extras outcome">
              {reader}
              {earned && (
                <button className="reward" onClick={() => open('album')}>
                  <Pixel name="star" size={22} />
                  +1 étoile
                  {stars <= 18 && (
                    <>
                      <span>
                        {available(stars)
                          .slice(-8, -5)
                          .map((id) => (
                            <img key={id} src={pokemon(id).photo} alt="" />
                          ))}
                      </span>
                      +8 Pokémon
                    </>
                  )}
                </button>
              )}
              {lab && model.type === 'track' && (
                <button
                  className="mini yellow"
                  onClick={() => {
                    build()
                    saveLab(model)
                  }}
                >
                  <Pixel name="disk" size={20} />
                  Garder dans l’album
                </button>
              )}
            </div>
          </div>
        )}
        {notStored && <p role="alert">Sauvegarde locale indisponible sur cet appareil.</p>}
      </section>
      {panel && (
        <PanelView
          key={panel}
          selected={selected}
          name={panel}
          save={save}
          open={open}
          change={set}
          close={() => open(null)}
          select={select}
          edit={edit}
        />
      )}
    </main>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
