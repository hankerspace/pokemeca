import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync } from 'node:fs'
import { missions, workshop, part } from '../src/missions.ts'
import { simulate, adjust, trace, guide, copy, torque, rotation, heat } from '../src/engine.ts'
import { available, readSave, fresh, ability } from '../src/save.ts'
import { names } from '../src/names.ts'

for (const [i, s] of missions.entries()) {
  test('Mission ' + (i + 1) + ' · ' + s.title, () => {
    const initial = copy(s.model)
    assert.equal(simulate(s.model).win, false, 'la machine doit être construite')
    let model = s.model
    for (let n = 0; n < s.solution.length + 1 && !simulate(model).win; n++) {
      const change = guide(model, s.solution)
      assert.notEqual(change.index, -1)
      model = change.model
    }
    const film = simulate(model)
    assert.ok(film.win, film.message)
    assert.deepEqual(film, simulate(model))
    assert.deepEqual(initial, s.model)
    for (const frame of film.frames) {
      assert.ok(Object.values(frame).every(Number.isFinite))
    }
    const stored = readSave(JSON.stringify({ ...fresh(), wins: { [i]: model } }))
    assert.deepEqual(stored.wins[i], model)
  })
}

test('La pente fonctionne pour plusieurs angles et entraîne un déplacement réel', () => {
  const level = missions[0].model
  const stop = simulate(level).frames.at(-1)
  assert.equal(stop.x, level.start.x)
  assert.equal(stop.y, level.pieces[0].y - 36)
  const left = simulate(adjust(level, 0, -1))
  assert.ok(left.frames.at(-1).x < stop.x)
  for (const n of [1, 2]) {
    const right = simulate(adjust(level, 0, n))
    assert.ok(right.win)
    assert.ok(right.frames.at(-1).x > stop.x)
  }
})
test('Le tremplin produit un rebond', () => {
  const s = simulate(adjust(missions[3].model, 0, 2))
  const hit = s.frames.findIndex((f) => f.hit === 0)
  assert.ok(hit > 0)
  assert.ok(s.frames[hit + 3].y < s.frames[hit].y)
})
test('L’aimant distingue acier et caoutchouc', () => {
  const metal = adjust(missions[6].model, 0, 8)
  assert.ok(simulate(metal).win)
  assert.ok(!simulate({ ...metal, item: 'ball' }).win)
})
test('La glace doit fondre pour dégager la piste', () => {
  const m = adjust(missions[8].model, 1, 1)
  assert.ok(!heat(m))
  assert.ok(!simulate(m).win)
  const hot = adjust(m, 0, -3)
  assert.ok(heat(hot))
  assert.equal(simulate(hot).frames.at(-1).ice, 0)
  assert.ok(simulate(hot).win)
})
test('Le levier respecte les bras de levier et les limites mécaniques', () => {
  let m = missions[11].model
  for (const l of [1, 2, 3, 4])
    for (const r of [6, 7, 8, 9]) {
      const b = { ...m, left: l, right: r }
      assert.equal(torque(b), (r - 5) * 3 - (5 - l) * 2)
      assert.equal(simulate(b).win, l === 2 && r === 7)
    }
  for (const i of [0, 1, 2, 1])
    for (const n of [-20, 20]) {
      m = adjust(m, i, n)
      assert.ok(m.left < m.pivot && m.pivot < m.right && m.left >= 1 && m.right <= 9)
    }
})
test('Les contacts entre roues inversent le sens', () => {
  const m = missions[12].model
  assert.equal(rotation(m), -1)
  assert.equal(rotation(adjust(m, 0, 1)), 1)
  assert.equal(rotation(adjust(adjust(m, 0, 1), 1, 1)), -1)
})
test('Une seule configuration des six contacts ferme les deux branches simples', () => {
  let wins = 0
  for (let n = 0; n < 64; n++) {
    let m = missions[13].model
    for (let i = 0; i < 6; i++) if (n & (1 << i)) m = adjust(m, i, 1)
    if (simulate(m).win) {
      assert.deepEqual(trace(m, 0).path, [0, 1, 2])
      assert.deepEqual(trace(m, 1).path, [3, 4, 5])
      wins++
    }
  }
  assert.equal(wins, 1)
})
test('Un circuit comportant des coudes raccorde les deux bornes', () => {
  let m = missions[14].model
  for (let i = 0; i < 10; i++) m = guide(m, missions[14].solution).model
  assert.deepEqual(trace(m, 0).path, [0, 1, 4, 5, 2])
  assert.deepEqual(trace(m, 2).path, [6, 7, 8])
})
test('Les 151 images fournies correspondent à la collection et aux pouvoirs', () => {
  const images = readdirSync('src/assets/pokemon')
    .filter((n) => n.endsWith('.webp'))
    .sort()
  assert.equal(images.length, 151)
  assert.equal(names.length, 151)
  assert.equal(available(0).length, 7)
  assert.equal(new Set(available(18)).size, 151)
  for (const [i, n] of images.entries()) {
    assert.equal(Number(n.slice(0, 3)), i + 1)
    assert.ok(ability(i + 1))
  }
})
test('Une sauvegarde illisible ne bloque pas la partie', () => {
  assert.deepEqual(readSave('{'), fresh())
  const bad = { ...fresh(), lab: { ...workshop(), pieces: [part('missing', 0, 0, 10)] } }
  assert.deepEqual(readSave(JSON.stringify(bad)), fresh())
})
test('La flamme ne chauffe que les blocs qui se trouvent sur sa trajectoire', async () => {
  const { heated } = await import('../src/engine.ts')
  const s = workshop()
  s.pieces = [part('flame', 200, 200, 90), part('ice', 350, 200, 60), part('ice', 350, 340, 60)]
  assert.ok(heated(s, s.pieces[1]))
  assert.ok(!heated(s, s.pieces[2]))
})
