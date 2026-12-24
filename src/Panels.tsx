import { isLifting } from './hoist'
import { HoistIcon } from './HoistArt'
import { accepts, canLink, connect, device, extend, mechanisms, powerTool, transmits } from './chain'
import { DeviceArt } from './ChainArt'
import { example } from './engine'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import {
  grades,
  firstChain,
  firstHoist,
  gradeFor,
  indicesForGrade,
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

export type Panel = 'missions' | 'album' | 'options' | 'tools' | 'help' | 'links'
const titles = {
  missions: 'Les missions',
  album: 'Mon album',
  options: 'Réglages',
  tools: 'Boîte à outils',
  help: 'Comment jouer ?',
  links: 'Relier les pièces',
}
function partner(m: Machine) {
  return m.type === 'lever' ? m.friends[0] : m.friend
}
function Wiring({ lab, selected, apply }: { lab: Track; selected: number; apply: (m: Track) => void }) {
  const pieces = lab.pieces
  const label = (index: number) => parts[pieces[index].kind] + ' ' + (index + 1)
  const target = pieces[selected]
  const connections = (incoming: boolean) => {
    const rows = pieces.flatMap((_, i) => {
      const [from, to] = incoming ? [i, selected] : [selected, i]
      if (!canLink(pieces, from, to)) return []
      const old = pieces[to].input
      const linked = old === from
      const electric = pieces[from].kind === 'circuit'
      return [
        <button
          key={i}
          className={'row linkRow' + (linked ? ' connected' : '')}
          onClick={() => apply(connect(lab, linked ? undefined : from, to))}
        >
          <Pixel name={electric ? 'bolt' : 'gear'} />
          <span>
            <small>{linked ? 'Débrancher' : old === undefined ? 'Relier' : 'Remplacer ' + label(old)}</small>
            {label(from)} → {label(to)}
          </span>
          <Pixel name={linked ? 'close' : 'add'} size={18} />
        </button>,
      ]
    })
    if (!rows.length && isLifting(target.kind)) {
      if (incoming && target.kind === 'counterweight')
        return (
          <p>
            Le contrepoids part tout seul. Pour le retenir au départ, ajoute un levier, une roue, un circuit
            ou une autre poulie.
          </p>
        )
      if (incoming || target.kind !== 'pulley') {
        const missing =
          target.kind !== 'rope' ? 'une corde libre' : incoming ? 'un contrepoids libre' : 'une poulie'
        return <p>Ajoute {missing} pour compléter le montage.</p>
      }
    }
    return rows.length > 0 ? (
      <>
        <h3>{incoming ? 'Reçoit de' : 'Entraîne'}</h3>
        {rows}
      </>
    ) : (
      <p>
        {incoming
          ? target.kind === 'lamp' || powerTool(target.kind)
            ? 'Ajoute un circuit pour fournir du courant.'
            : 'Ajoute un levier, un engrenage ou une poulie pour transmettre le mouvement.'
          : target.kind === 'circuit'
            ? 'Ajoute une lampe, une pince, une barrière ou un pouvoir à alimenter.'
            : 'Ajoute un engrenage, un circuit, une pince ou une barrière à entraîner.'}
      </p>
    )
  }
  return (
    <>
      <p className="wireName">{label(selected)}</p>
      {accepts(target.kind) && connections(true)}
      {transmits(target.kind) && connections(false)}
      <p className="note">
        {isLifting(target.kind)
          ? 'Une corde relie un seul contrepoids à une poulie. La caisse actionne la suite quand elle atteint le repère vert.'
          : 'Une pièce peut en entraîner plusieurs. Chaque pièce reçoit le mouvement ou le courant d’une seule autre pièce.'}
      </p>
    </>
  )
}
export function PanelView({
  selected,
  name,
  save,
  change,
  close,
  select,
  open,
  edit,
}: {
  selected: number
  name: Panel
  save: Save
  change: (s: Save) => void
  close: () => void
  select: (i: number, m?: Machine) => void
  open: (p: Panel) => void
  edit: (m: Track, i: number) => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [grade, setGrade] = useState(gradeFor(Math.min(labIndex - 1, save.index)))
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
    if (isLifting(p.kind)) {
      const slots = lab.pieces.some((q) => q.kind === 'ramp' || q.kind === 'spring')
        ? [685, 375, 275]
        : [510, 815, 250]
      const x =
        slots.find((x) => lab.pieces.every((q) => q.kind !== p.kind || Math.abs(q.x - x) > 239)) ??
        300 + ((i * 97) % 540)
      edit(extend(lab, { ...p, x, y: 78 }), i)
      close()
      return
    }
    const positions = [
      ...(p.kind === 'dropper' && lab.pieces.some((q) => q.kind === 'pulley') ? [[lab.goal.x, 98]] : []),
      [220, 210],
      [412, 104],
      [578, 127],
      [738, 109],
      [618, 288],
      [360, 280],
      [122, 102],
      [535, 220],
      [275, 109],
      [700, 224],
      [166, 305],
      [476, 318],
    ]
    const [x, y] =
      positions.find(([x, y]) =>
        lab.pieces.every((q) =>
          isLifting(q.kind)
            ? x + p.width / 2 < q.x - 224 || x - p.width / 2 > q.x + 70
            : Math.abs(q.x - x) > (q.width + p.width) / 2 + 4 || Math.abs(q.y - y) > 90,
        ),
      ) ?? positions[i]
    edit(extend(lab, { ...p, x, y }), i)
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
          {grades[gradeFor(idx)]} · Mission {idx + 1}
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
              const labWithFriend = extend(lab, { ...tool, helper: choice, x: 466, y: 116 })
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
        <button
          className="mini chainNav"
          aria-pressed={grade === grades.length}
          onClick={() => setGrade(grades.length)}
        >
          <Pixel name="bolt" size={18} />
          Défis en chaîne · 6 missions
        </button>
        <button
          className="mini chainNav hoistNav"
          aria-pressed={grade === grades.length + 1}
          onClick={() => setGrade(grades.length + 1)}
        >
          <Pixel name="gear" size={18} />
          Poulies et cordes · 6 missions
        </button>
        {grade === grades.length ? (
          missions.slice(firstChain, firstHoist).map((_, i) => missionRow(firstChain + i))
        ) : grade === grades.length + 1 ? (
          missions.slice(firstHoist).map((_, i) => missionRow(firstHoist + i))
        ) : (
          <>
            <h3>{subjects[grade]}</h3>
            {indicesForGrade(grade).map((i) => missionRow(i))}
          </>
        )}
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
                const next = indicesForGrade(i).find((n) => !save.wins[n])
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
        <h3>Crée une réaction en chaîne</h3>
        <p>
          Fais tomber une bille sur un levier. Ajoute un engrenage, un circuit et une pince. Les pièces se
          relient au dernier mécanisme compatible. Choisis « Relier » pour changer les liaisons. Une courroie
          transmet le mouvement, un câble rouge et bleu transporte le courant.
        </p>
        <h3>Soulève une caisse</h3>
        <p>
          Ajoute une poulie, une corde et un contrepoids. Ils s’assemblent et se déplacent ensemble. Allège ou
          alourdis le contrepoids, change la longueur de corde et compare un ou deux brins. La caisse
          déclenche la suite au repère vert.
        </p>
        <p>Pour essayer un montage prêt à lancer, ouvre « Ajouter » puis « Modèles ».</p>
        <button className="mini yellow" onClick={close}>
          J’ai compris
        </button>
      </div>
    )
  if (name === 'links')
    content = (
      <Wiring
        lab={lab}
        selected={selected}
        apply={(m) => {
          edit(m, selected)
          close()
        }}
      />
    )
  if (name === 'tools')
    content = (
      <>
        {tabs(['Pièces', 'Départ', 'Arrivée', 'Modèles'], tab, setTab)}
        {tab === 0 && (
          <>
            <p>
              {full
                ? 'Retire une pièce pour en ajouter une autre.'
                : lab.pieces.length + ' / 12 pièces · Déplace-les par le milieu.'}
            </p>
            <div className="tools chainTools">
              {mechanisms.map((k) => (
                <button key={k} disabled={full} onClick={() => add(device(k, 0, 0))}>
                  {isLifting(k) ? (
                    <HoistIcon kind={k} />
                  ) : (
                    <svg
                      viewBox={
                        k === 'gate'
                          ? '-104 -100 208 200'
                          : k === 'lever'
                            ? '-120 -67 240 134'
                            : '-84 -62 168 124'
                      }
                    >
                      <DeviceArt p={device(k, 0, 0)} item={lab.item} />
                    </svg>
                  )}
                  {parts[k]}
                </button>
              ))}
            </div>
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
        {tab === 3 && (
          <>
            <p>Choisis un modèle à modifier. « Annuler » ramène ton ancien montage.</p>
            <button
              className="mini"
              onClick={() => {
                edit({ ...workshop(), pieces: [] }, 0)
                close()
              }}
            >
              Atelier vide
            </button>
            {missions
              .slice(firstChain)
              .reverse()
              .map((m) => (
                <button
                  key={m.title}
                  className="row"
                  onClick={() => {
                    edit(example(m), 0)
                    close()
                  }}
                >
                  <Pixel name="gear" />
                  <span>{m.title}</span>
                  <Pixel name="arrow" />
                </button>
              ))}
          </>
        )}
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
