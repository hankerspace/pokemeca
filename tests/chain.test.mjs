import assert from 'node:assert/strict'
import { test } from 'node:test'
import { canLink, connect, device, extend, powered, withoutPiece } from '../src/chain.ts'
import { adjust, example, trajectory } from '../src/engine.ts'
import { firstChain, indicesForGrade, missions, part, workshop } from '../src/missions.ts'
import { fresh, labIndex, readSave } from '../src/save.ts'
import { cues } from '../src/soundCues.ts'

test('Les défis ont chacun un modèle libre jouable et des pièces déplaçables', () => {
  assert.deepEqual(
    [0, 1, 2, 3, 4, 5].flatMap(indicesForGrade).sort((a, b) => a - b),
    missions.map((_, i) => i),
  )
  for (const mission of missions.slice(firstChain)) {
    const lab = example(mission)
    assert.ok(lab.lab)
    assert.ok(lab.pieces.every((p) => p.move && !p.fixed))
    const film = trajectory(lab)
    assert.ok(film.win)
    assert.ok(film.events.every((e, i) => e || lab.pieces[i].input === undefined))
    const saved = readSave(JSON.stringify({ ...fresh(), lab, inventions: [lab] }))
    assert.deepEqual(saved.lab, lab)
    assert.deepEqual(saved.inventions, [lab])
    for (const shot of film.shots) {
      assert.equal(shot.start + shot.frames.length, film.frames.length)
      assert.ok(shot.frames.every((f) => Object.values(f).every(Number.isFinite)))
    }
  }
})

test('Sans impact le levier ne bouge pas, sans transmission la pince ne lâche rien', () => {
  const lab = example(missions[19])
  const miss = trajectory({ ...lab, start: { x: 50, y: 80 } })
  assert.equal(miss.win, false)
  assert.ok(miss.events.every((e) => !e))
  assert.equal(miss.shots.length, 0)
  const reversed = trajectory(adjust(lab, 0, 1))
  assert.equal(reversed.events[0].output, -1)
  assert.match(reversed.message, /envers/)
  assert.equal(reversed.shots.length, 0)
  const filmed = trajectory(lab)
  const [gear, lever, claw] = filmed.events
  assert.equal(lever.output, -1)
  assert.equal(gear.output, 1)
  assert.equal(gear.at, lever.at + lever.delay)
  assert.equal(claw.at, gear.at + gear.delay)
  assert.equal(filmed.shots[0].start, claw.at + claw.delay)
  const sounds = cues(lab, filmed)
  assert.ok(sounds.some((e) => e.at === gear.at && e.sound === 'gears'))
  assert.ok(sounds.some((e) => e.at === filmed.shots[0].start && e.sound === 'release'))
})

test('Les deux coupures du circuit bloquent à la fois la lampe et la barrière physique', () => {
  const lab = example(missions[20])
  const open = trajectory(lab)
  const [circuit, , gate, , lamp] = open.events
  assert.equal(gate.at, lamp.at)
  assert.equal(lamp.at, circuit.at + circuit.delay)
  assert.ok(!powered(open.events, 2, gate.at))
  assert.ok(powered(open.events, 2, gate.at + gate.delay))
  for (const d of [-1, 1]) {
    const closed = trajectory(adjust(lab, 0, d))
    assert.equal(closed.win, false)
    assert.equal(closed.events[0].output, 0)
    assert.equal(closed.events[2], null)
    assert.equal(closed.events[4], null)
    assert.ok(closed.frames.at(-1).x < lab.pieces[2].x)
  }
})

test('Le souffle agit seulement dans la bonne direction et après la mise sous tension', () => {
  const lab = example(missions[21])
  const film = trajectory(lab)
  assert.equal(film.events[5].at, film.events[3].at)
  assert.ok(film.shots[0].frames[20].x > lab.pieces[3].x)
  assert.ok(!trajectory(adjust(lab, 5, 2)).win)
  assert.equal(trajectory(adjust(lab, 1, -1)).events[5], null)
})
test('Le deuxième levier réagit à la bille libérée et peut déclencher une nouvelle pince', () => {
  const lab = example(missions[22])
  const chained = extend(lab, device('dropper', 823, 95))
  const film = trajectory(chained)
  assert.ok(film.events[1].at > film.shots[0].start)
  assert.ok(film.shots[1].start > film.events[1].at)
  const miss = structuredClone(chained)
  miss.pieces[2].x = 335
  const stopped = trajectory(miss)
  assert.equal(stopped.events[1], null)
  assert.equal(stopped.shots.length, 1)
  assert.ok(!stopped.win)
})

test('Une branche bloquée laisse fonctionner la pince qui dépend directement des roues', () => {
  const lab = example(missions[23])
  const broken = trajectory(adjust(lab, 2, -1))
  assert.ok(!broken.win)
  assert.equal(broken.shots.length, 1)
  assert.ok(!broken.events[5] && !broken.events[6])
  assert.equal(trajectory(connect(lab, undefined, 4)).shots.length, 0)
})

test('Les liaisons suivent les suppressions, interdisent les boucles et acceptent plusieurs sorties', () => {
  let lab = { ...workshop(), pieces: [] }
  for (const kind of ['lever', 'gear', 'gear', 'circuit', 'lamp', 'gate'])
    lab = extend(lab, device(kind, 250, 160))
  lab = extend(lab, part('magnet', 200, 210, 90))
  assert.deepEqual(
    lab.pieces.map((p) => p.input),
    [undefined, 0, 1, 2, 3, 3, 3],
  )
  for (const [a, b] of [
    [1, 1],
    [2, 1],
    [3, 2],
    [4, 5],
    [0, 6],
    [1, 4],
    [2, 0],
  ]) {
    assert.ok(!canLink(lab.pieces, a, b))
    assert.equal(connect(lab, a, b), lab)
  }
  lab = withoutPiece(lab, 1)
  assert.deepEqual(
    lab.pieces.map((p) => p.input),
    [undefined, undefined, 1, 2, 2, 2],
  )
  assert.equal(connect(lab, 0, 1).pieces[1].input, 0)
})

test('Migration des 18 missions sans perdre les essais, le son ni l’ancien atelier', () => {
  const old = {
    ...fresh(),
    sound: false,
    autoRead: true,
    slow: true,
    index: 18,
    mistakes: Array(18).fill(2),
    wins: { 0: adjust(missions[0].model, 0, 1) },
    inventions: [workshop()],
  }
  const current = readSave(JSON.stringify(old))
  assert.deepEqual(current, {
    ...old,
    index: labIndex,
    mistakes: [...old.mistakes, ...Array(labIndex - 18).fill(0)],
  })
  assert.equal(readSave(JSON.stringify({ ...old, index: 17 })).index, 17)
  assert.equal(readSave(JSON.stringify({ ...current, index: 18 })).index, 18)
})
