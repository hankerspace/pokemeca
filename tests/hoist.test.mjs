import assert from 'node:assert/strict'
import { test } from 'node:test'
import { canLink, connect, device, extend, powered, withoutPiece } from '../src/chain.ts'
import { adjust, example, trajectory } from '../src/engine.ts'
import { hoist, liftHeight, placeRig, rig, travel } from '../src/hoist.ts'
import { firstHoist, missions, workshop } from '../src/missions.ts'
import { fresh, readSave, labIndex } from '../src/save.ts'
import { cues } from '../src/soundCues.ts'

const win = (n) => example(missions[n - 1])
test('La force doit dépasser la charge répartie sur les brins et le trajet varie en proportion', () => {
  for (const n of [1, 2])
    for (let mass = 1; mass <= 6; mass++) {
      const p = device('pulley', 400, 75, 1, n)
      const w = device('counterweight', 400, 75, undefined, mass)
      const r = device('rope', 400, 75, 0, 1)
      const outcome = hoist(p, r, w)
      assert.equal(outcome.rise, mass * n > 4 ? liftHeight : 0)
      assert.equal(outcome.fall, n * outcome.rise)
      if (mass * n === 4) assert.match(outcome.issue, /compensent/)
      const film = trajectory({ ...workshop(), pieces: [w, r, p] })
      for (let t = 0; t <= outcome.delay; t++)
        assert.equal(travel(film.events[0], t), n * travel(film.events[2], t))
    }
})

test('Un contrepoids plus lourd accélère la levée, une corde longue limite la course', () => {
  const solved = win(25)
  const film = trajectory(solved)
  const fast = trajectory(adjust(solved, 0, 1))
  assert.ok(fast.events[2].delay < film.events[2].delay)
  assert.equal(trajectory(adjust(solved, 0, -1)).win, false)
  assert.ok(film.frames.at(-1).x > solved.pieces[2].x)
  const stopped = trajectory(missions[25].model)
  assert.ok(stopped.events[2].distance > 0 && stopped.events[2].distance < liftHeight)
  assert.match(stopped.message, /Raccourcis/)
  assert.equal(stopped.shots.length, 0)
  assert.equal(trajectory(win(26)).shots.length, 1)
})

test('Les trois pièces s’assemblent dans tous les ordres et restent solidaires pendant le déplacement', () => {
  const kinds = ['counterweight', 'rope', 'pulley']
  for (const first of kinds)
    for (const second of kinds) {
      if (first === second) continue
      const order = [first, second, kinds.find((k) => k !== first && k !== second)]
      let lab = { ...workshop(), pieces: [] }
      for (const [i, k] of order.entries()) lab = extend(lab, device(k, 280 + i * 120, 70))
      const { pulley, rope, weight } = rig(lab.pieces, 0)
      assert.deepEqual(
        [weight, rope, pulley].map((i) => order[i]),
        kinds,
      )
      assert.equal(lab.pieces[rope].input, weight)
      assert.equal(lab.pieces[pulley].input, rope)
      assert.ok(!canLink(lab.pieces, pulley, weight))
      placeRig(lab.pieces, 1, 548, 88)
      assert.ok(lab.pieces.every((p) => p.x === 548 && p.y === 88))
      const more = extend(lab, device('rope', 778, 78))
      assert.ok(!canLink(more.pieces, weight, 3))
      assert.equal(more.pieces[3].input, undefined)
      assert.ok(!canLink(more.pieces, rope, 3))
    }
})
test('Une corde retirée ou décrochée interrompt la transmission à la barrière', () => {
  const lab = win(27)
  for (const broken of [connect(lab, undefined, 0), connect(lab, undefined, 1), withoutPiece(lab, 1)]) {
    const film = trajectory(broken)
    assert.equal(film.win, false)
    assert.match(film.message, /incomplet/)
  }
  assert.ok(trajectory(connect(connect(lab, undefined, 0), 1, 0)).win)
})
test('Une première levée complète libère le second contrepoids, puis la pince', () => {
  const machine = win(30)
  const film = trajectory(machine)
  const [first, second, , , lift, weight, lever, claw] = film.events
  assert.equal(first.at, lever.at + lever.delay)
  assert.equal(weight.at, lift.at + lift.delay)
  assert.equal(claw.at, second.at + second.delay)
  assert.equal(film.shots[0].start, claw.at + claw.delay)
  assert.ok(powered(film.events, 1, claw.at))
  assert.ok(!powered(film.events, 1, claw.at - 1))
  assert.equal(trajectory(adjust(machine, 0, -1)).events[5], null)
  assert.equal(trajectory(adjust(machine, 1, -1)).events[7], null)
  assert.equal(trajectory(adjust(machine, 2, 1)).events[7], null)
  const sounds = cues(machine, film)
  assert.ok(sounds.some((e) => e.at === weight.at && e.sound === 'clank'))
})
test('Les anciennes parties à 24 missions conservent leurs créations et leur progression', () => {
  const lab = win(24)
  const old = {
    ...fresh(),
    lab,
    inventions: [lab],
    index: firstHoist,
    mistakes: Array(firstHoist).fill(1),
    wins: { 23: lab },
    sound: false,
    autoRead: true,
  }
  assert.deepEqual(readSave(JSON.stringify(old)), {
    ...old,
    index: labIndex,
    mistakes: [...old.mistakes, ...Array(labIndex - firstHoist).fill(0)],
  })
  assert.equal(readSave(JSON.stringify({ ...old, index: 23 })).index, 23)
  assert.equal(readSave(JSON.stringify({ ...fresh(), index: firstHoist })).index, firstHoist)
})
