import { test } from 'node:test'
import assert from 'node:assert/strict'
import { adjust, guide, simulate } from '../src/engine.ts'
import { missions } from '../src/missions.ts'
import { clips, cues } from '../src/soundCues.ts'
import { fresh, readSave } from '../src/save.ts'
import { localFrench, spoken } from '../src/narration.ts'

test('Une voix locale en français est requise, avec priorité au français de France', () => {
  const ca = { lang: 'fr-CA', localService: true }
  const fr = { lang: 'fr_FR', localService: true }
  const en = { lang: 'en-US', localService: true }
  const remote = { lang: 'fr-FR', localService: false }
  assert.equal(localFrench([remote, en]), undefined)
  assert.equal(localFrench([en, remote, ca]), ca)
  assert.equal(localFrench([ca, remote, fr]), fr)
  assert.equal(
    spoken('1 kg ou 2 kg. Masse × distance.'),
    '1 kilogramme ou 2 kilogrammes. Masse fois distance.',
  )
})

test('Les sauvegardes antérieures gardent leur progression et les nouveaux réglages sont indépendants', () => {
  const legacy = fresh()
  legacy.index = 10
  delete legacy.autoRead
  delete legacy.sound
  const loaded = readSave(JSON.stringify(legacy))
  assert.equal(loaded.index, 10)
  assert.equal(loaded.autoRead, false)
  assert.equal(loaded.sound, true)
  const updated = { ...loaded, sound: false, autoRead: true }
  assert.deepEqual(readSave(JSON.stringify(updated)), updated)
})

test('Les repères de chaque machine respectent la durée de la simulation et son résultat', () => {
  const used = new Set()
  for (const mission of missions) {
    let model = mission.model
    const failure = simulate(model)
    assert.equal(cues(model, failure).at(-1).sound, 'plop')
    for (let i = 0; i <= mission.solution.length; i++) model = guide(model, mission.solution).model
    const film = simulate(model)
    const sequence = cues(model, film)
    assert.equal(sequence.at(-1).sound, 'star')
    assert.equal(sequence.at(-1).at, film.frames.length - 1)
    for (const cue of sequence) {
      assert.ok(cue.at >= 0 && cue.at < film.frames.length)
      assert.ok(clips[cue.sound])
      used.add(cue.sound)
    }
  }
  for (const sound of [
    'bell',
    'bite',
    'wind',
    'spring',
    'gears',
    'spark',
    'water',
    'flame',
    'magnet',
    'clank',
    'current',
    'ice',
  ])
    assert.ok(used.has(sound), sound)
})

test('Le bruit du rebond est synchronisé avec le choc et la cloche avec l’arrivée', () => {
  const m = adjust(missions[5].model, 0, 2)
  const film = simulate(m)
  const sequence = cues(m, film)
  assert.equal(
    sequence.find((c) => c.sound === 'spring').at,
    film.frames.findIndex((f) => f.hit === 0),
  )
  assert.equal(sequence.find((c) => c.sound === 'bell').at, film.frames.length - 1)
})
