import { useEffect, useRef, useState, type ReactNode } from 'react'
import {
  grades,
  subjects,
  missions,
  items,
  parts,
  type Track,
  type Part,
  type Kind,
  part,
  workshop,
  type Machine,
} from './missions'
import { available, labIndex, score, ability, type Save } from './save'
import { pokedex, pokemon } from './team'
import { Pixel } from './Pixel'
import { Cog, Plank, ObjectArt } from './Art'

export type Panel = 'missions' | 'album' | 'options' | 'tools' | 'help'
const titles = {
  missions: 'Les missions',
  album: 'Mon album',
  options: 'Réglages',
  tools: 'Boîte à outils',
  help: 'Comment jouer ?',
}
function partner(m: Machine) {
  return m.type === 'lever' ? m.friends[0] : m.friend
}
export function PanelView({
  name,
  save,
  change,
  close,
  select,
  open,
  edit,
}: {
  name: Panel
  save: Save
  change: (s: Save) => void
  close: () => void
  select: (i: number, m?: Machine) => void
  open: (p: Panel) => void
  edit: (m: Track, i: number) => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [grade, setGrade] = useState(Math.floor(Math.min(labIndex - 1, save.index) / 3))
  const [tab, setTab] = useState(0)
  const [remove, setRemove] = useState(-1)
  const [choice, setChoice] = useState(0)
  const stars = score(save),
    roster = available(stars)
  useEffect(() => {
    const d = dialog.current!
    d.showModal()
    return () => d.close()
  }, [])
  const tabs = (names: string[], index: number, fn: (v: number) => void) => (
    <div className="tabs">
      {names.map((label, i) => (
        <button key={i} aria-pressed={i === index} onClick={() => fn(i)}>
          {label}
        </button>
      ))}
    </div>
  )
  const lab = save.lab
  function add(p: Part) {
    const i = lab.pieces.length
    edit(
      {
        ...lab,
        pieces: [...lab.pieces, { ...p, move: true, x: 385 + ((i * 113) % 224), y: 90 + ((i * 71) % 195) }],
      },
      i,
    )
    close()
  }
  const toolbox: Partial<Record<Kind, Part>> = {
    ramp: part('ramp', 0, 0, 246),
    spring: part('spring', 0, 0, 160),
    ice: part('ice', 0, 0, 60),
    wind: part('wind', 0, 0, 98),
    jet: part('jet', 0, 0, 98),
    flame: part('flame', 0, 0, 98),
    magnet: part('magnet', 0, 0, 98),
  }
  const full = lab.pieces.length >= 12
  const missionRow = (idx: number, m?: Machine) => (
    <button className="row" key={idx} onClick={() => select(idx, m)}>
      <img src={pokemon(partner(missions[idx].model)).photo} alt="" />
      <span>
        <small>
          {grades[Math.floor(idx / 3)]} · Mission {idx + 1}
        </small>
        {missions[idx].title}
      </span>
      <Pixel name={save.wins[idx] ? 'star' : 'arrow'} />
    </button>
  )
  const friends = (forLab: boolean) => (
    <>
      <p>
        {roster.length} / 151 Pokémon ·{' '}
        {stars < 18 ? 'Chaque mission réussie en débloque 8.' : 'Collection complète !'}
      </p>
      <div className="dex">
        {pokedex.map(({ id, name, photo, number }) => {
          const owned = roster.includes(id)
          return (
            <button
              key={id}
              disabled={!owned}
              aria-pressed={choice === id}
              onClick={() => {
                if (forLab) {
                  edit({ ...lab, friend: id }, 0)
                  close()
                } else setChoice(id)
              }}
            >
              <img className={owned ? '' : 'locked'} src={photo} alt="" />
              {owned ? name : '#' + number}
            </button>
          )
        })}
      </div>
      {!forLab && choice > 0 && (
        <div className="dexchoice">
          <img src={pokemon(choice).photo} alt="" />
          <div>
            {pokemon(choice).name}
            <small>{parts[ability(choice)]}</small>
          </div>
          <button
            className="mini yellow"
            disabled={full}
            onClick={() => {
              const tool = toolbox[ability(choice)]!
              const labWithFriend = {
                ...lab,
                pieces: [...lab.pieces, { ...tool, helper: choice, move: true, x: 466, y: 116 }],
              }
              select(labIndex, labWithFriend)
            }}
          >
            {full ? 'Atelier plein' : 'Ajouter à l’atelier'}
          </button>
        </div>
      )}
    </>
  )
  let content: ReactNode
  if (name === 'missions')
    content = (
      <>
        {tabs(grades, grade, setGrade)}
        <h3>{subjects[grade]}</h3>
        {[0, 1, 2].map((n) => missionRow(grade * 3 + n))}
        <button aria-label="Atelier libre" className="row labrow" onClick={() => select(labIndex)}>
          <svg width="48" height="48" viewBox="-45 -45 90 90">
            <Cog />
          </svg>
          <span>
            <small>À toi d’inventer !</small>Atelier libre
          </span>
          <Pixel name="arrow" />
        </button>
      </>
    )
  if (name === 'album')
    content = (
      <>
        {tabs(['Mes machines', 'Mes Pokémon'], tab, setTab)}
        {tab === 0 ? (
          <>
            <h3>
              {stars} / {labIndex} missions réussies
            </h3>
            {!stars && !save.inventions.length && (
              <p>
                Réussis une mission ou enregistre une invention dans l’atelier libre pour la retrouver ici.
              </p>
            )}
            {Object.keys(save.wins).map((i) => missionRow(+i, save.wins[+i]))}
            {save.inventions.map((m, i) => (
              <div className="line" key={i}>
                <button className="row" onClick={() => select(labIndex, m)}>
                  <img src={pokemon(m.friend).photo} alt="" />
                  <span>
                    <small>Atelier libre · {m.pieces.length} pièces</small>Invention {i + 1}
                  </span>
                  <Pixel name="arrow" />
                </button>
                {remove !== i ? (
                  <button className="mini" aria-label="Supprimer l’invention" onClick={() => setRemove(i)}>
                    <Pixel name="close" size={16} />
                  </button>
                ) : (
                  <button
                    className="mini"
                    onClick={() => {
                      change({ ...save, inventions: save.inventions.filter((_, k) => i !== k) })
                      setRemove(-1)
                    }}
                  >
                    Confirmer
                  </button>
                )}
              </div>
            ))}
            <button className="mini yellow" onClick={() => open('missions')}>
              Choisir une mission
            </button>
          </>
        ) : (
          friends(false)
        )}
      </>
    )
  if (name === 'options')
    content = (
      <>
        <div className="sound-options">
          {(['autoRead', 'sound'] as const).map((field) => (
            <button
              type="button"
              className="mini"
              key={field}
              role="switch"
              aria-checked={save[field]}
              onClick={() => change({ ...save, [field]: !save[field] })}
            >
              <Pixel name={field === 'autoRead' ? 'speaker' : 'bolt'} size={22} />
              {field === 'autoRead' ? 'Lecture auto' : 'Effets sonores'}
              <span className="switch" aria-hidden="true" />
            </button>
          ))}
        </div>
        {save.autoRead && (
          <p className="note">
            Les consignes et les indices sont lus avec la voix française de cet appareil.
          </p>
        )}
        <h3>Choisis ta classe</h3>
        <div className="grades">
          {grades.map((g, i) => (
            <button
              key={i}
              onClick={() => {
                const next = [0, 1, 2].map((n) => i * 3 + n).find((n) => !save.wins[n])
                select(next ?? i * 3)
              }}
              aria-pressed={i === grade && save.index !== labIndex}
            >
              {g}
              <small>{subjects[i]}</small>
            </button>
          ))}
        </div>
        <button
          className="row"
          aria-pressed={save.slow}
          onClick={() => change({ ...save, slow: !save.slow })}
        >
          <Pixel name="play" />
          <span>Ralenti par défaut</span>
          <b>{save.slow ? 'Oui' : 'Non'}</b>
        </button>
        <button className="mini yellow" onClick={() => open('help')}>
          Comment jouer ?
        </button>
        <p className="note">Tes inventions et tes étoiles sont gardées dans ce navigateur.</p>
      </>
    )
  if (name === 'help')
    content = (
      <div className="help">
        <h3>Construis ta machine</h3>
        <p>
          Touche le bout d’une planche pour le baisser. Tu peux aussi le faire glisser. Les deux boutons bleus
          permettent d’ajuster la pièce choisie.
        </p>
        <p>
          Pour la bascule, déplace les poids ou le pivot. Pour les machines électriques, touche les roues et
          les fils pour les changer.
        </p>
        <h3>Lance une expérience</h3>
        <p>
          Appuie sur « Lancer ». Mets en pause pour regarder chaque étape avec les flèches. « Modifier » te
          ramène à ton montage.
        </p>
        <h3>Invente librement</h3>
        <p>
          Dans l’atelier, déplace les pièces par le milieu, même le départ et le Pokémon d’arrivée. Utilise «
          Ajouter » pour choisir la balle, un outil ou un Pokémon. Enregistre ton invention avec la disquette.
        </p>
        <button className="mini yellow" onClick={close}>
          J’ai compris
        </button>
      </div>
    )
  if (name === 'tools')
    content = (
      <>
        {tabs(['Pièces', 'Départ', 'Arrivée'], tab, setTab)}
        {tab === 0 && (
          <>
            <p>
              {full
                ? 'Retire une pièce pour en ajouter une autre.'
                : lab.pieces.length + ' / 12 pièces · Déplace-les par le milieu.'}
            </p>
            <div className="tools">
              {Object.entries(toolbox).map(([k, p], i) => (
                <button key={k} disabled={full} onClick={() => add(p)}>
                  {i < 3 ? (
                    <svg viewBox="-90 -52 180 104">
                      {i === 2 ? (
                        <rect
                          x="-32"
                          y="-38"
                          width="64"
                          height="76"
                          rx="8"
                          fill="#90e5ff"
                          stroke="#262848"
                          strokeWidth="5"
                        />
                      ) : (
                        <Plank width={152} spring={i === 1} />
                      )}
                    </svg>
                  ) : (
                    <img src={pokemon([16, 7, 4, 81][i - 3]).photo} alt="" />
                  )}
                  {parts[p.kind]}
                </button>
              ))}
            </div>
            <button
              className="mini"
              onClick={() => {
                edit(workshop(), 0)
                close()
              }}
            >
              Montage de départ
            </button>
          </>
        )}
        {tab === 1 && (
          <div className="tools">
            {Object.entries(items).map(([k, v]) => (
              <button
                key={k}
                aria-pressed={lab.item === k}
                onClick={() => {
                  edit({ ...lab, item: k as Track['item'] }, 0)
                  close()
                }}
              >
                <svg viewBox="-40 -40 80 80">
                  <ObjectArt item={k as Track['item']} />
                </svg>
                {v}
              </button>
            ))}
          </div>
        )}
        {tab === 2 && friends(true)}
      </>
    )
  return (
    <dialog
      ref={dialog}
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
      aria-label={titles[name]}
    >
      <div className="sheet">
        <div className="sheetTitle">
          <h2>{titles[name]}</h2>
          <button className="mini" aria-label="Fermer" onClick={close}>
            <Pixel name="close" size={19} />
          </button>
        </div>
        {content}
      </div>
    </dialog>
  )
}
