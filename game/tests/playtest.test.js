import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Shift } from '../src/shift.js'
import { Sound } from '../src/audio.js'
import { walk } from '../src/walk.js'
const readJSON = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'))
const recordings = new Set(Object.keys(readJSON('../audio/lines.json')))

function play(scene = 'door') {
  const lines = []
  const s = new Shift((e) => {
    if (e.type === 'say') {
      assert.ok(recordings.has(e.value), 'Unrecorded line ' + e.value)
      lines.push(e.value)
    }
  })
  s.start(scene)
  const doIt = (k, v) => s.action(k, v)
  const wait = (t) => {
    for (let i = 0; i < Math.round(t * 60); i++) s.update(1 / 60)
  }
  const steal = () => {
    doIt('feed')
    wait(2)
    doIt('back')
    wait(0.7)
  }
  return { s, lines, doIt, wait, steal }
}
test('Dave reacts to the actual fault, not his last near miss', () => {
  const { s, lines, doIt, wait, steal } = play()
  steal()
  doIt('ding')
  wait(0.8)
  doIt('feed')
  wait(1)
  doIt('jam')
  doIt('ding')
  for (const line of ['dave-03', 'dave-after', 'dave-jam', 'dave-jingle'])
    assert.ok(lines.includes(line), lines.join(' '))
  assert.equal(lines.filter((x) => ['dave-08', 'dave-09', 'dave-10', 'dave-11'].includes(x)).length, 0)
  assert.equal(s.job.temper.level, 5)
  wait(5.2)
  assert.equal(s.scene, 'place')
})
test('each jam is separate from the number of pages snatched', () => {
  const { s, lines, doIt, wait } = play()
  for (let i = 0; i < 2; i++) {
    doIt('feed')
    wait(2)
    doIt('jam')
    wait(3.4)
  }
  assert.equal(s.job.temper.steals, 0)
  assert.ok(lines.includes('dave-fold') && lines.includes('dave-jamagain'))
  assert.equal(s.mood, 4)
})
test('a paused near miss elicits a different reaction from each visitor', () => {
  for (const [scene, person] of [
    ['door', 'dave'],
    ['place', 'ruth'],
    ['cv', 'nina'],
    ['rush', 'helen'],
  ]) {
    const { lines, doIt, wait } = play(scene)
    if (scene === 'rush') doIt('job', 2)
    doIt('feed')
    wait(1.8)
    doIt('feed')
    wait(0.95)
    doIt('back')
    assert.ok(lines.includes(person + '-held'), lines.join(' '))
  }
})
test('three taps are teachable to Nina and produce a visible note', () => {
  const { s, wait, doIt } = play()
  doIt('feed')
  wait(1)
  doIt('feed')
  wait(2.5)
  doIt('feed')
  wait(8)
  assert.equal(s.stats.note, 'THREE TAPS')
  assert.equal(s.scene, 'place')
  doIt('leave')
  wait(4.4)
  assert.equal(s.scene, 'cv')
  assert.ok(s.stats.found.includes('teach'))
  assert.ok(s.tap > 0)
})
test('three chimes for Helen earn a please. A different person has their own meter.', () => {
  const { s, lines, doIt, wait } = play('rush')
  doIt('job', 2)
  for (let i = 0; i < 3; i++) {
    doIt('ding')
    wait(1.1)
  }
  wait(1.4)
  assert.ok(s.stats.found.includes('please'))
  assert.ok(lines.includes('helen-06') && lines.includes('helen-again'))
  doIt('job', 1)
  assert.equal(s.mood, 0)
  doIt('job', 2)
  assert.equal(s.mood, 3)
  doIt('leave')
  wait(2)
  assert.equal(s.scene, 'rush')
  assert.equal(s.queue.length, 2)
  assert.equal(s.person, 'dave')
})
test('rapid changes to the copy count get a single response for the final count', () => {
  const { lines, doIt, wait } = play('cv')
  for (let i = 0; i < 3; i++) {
    doIt('copies')
    wait(0.06)
  }
  wait(0.5)
  assert.deepEqual(lines, ['nina-forty'])
  doIt('copies')
  wait(0.5)
  assert.deepEqual(lines, ['nina-forty', 'nina-one'])
})
test('a person who gives up can be saved with one last page', () => {
  const { s, doIt, wait } = play()
  for (let i = 0; i < 5; i++) {
    doIt('ding')
    wait(0.76)
  }
  assert.ok(s.job.temper.leaving)
  doIt('feed')
  wait(6.5)
  assert.equal(s.scene, 'place')
  assert.equal(s.stats.sign, true)
})
test('the IT responses name the actual fault and a second one costs the printer its job', () => {
  for (const [n, cue] of ['tray', 'tray', 'tray', 'cyan', 'door'].entries()) {
    const { lines, s, doIt } = play('test')
    doIt('fault', n)
    assert.equal(lines.at(-1), 'martin-' + cue)
    doIt('fault', -1)
    doIt('fault', 3)
    assert.equal(s.stats.ending, 'replaced')
  }
})
test('actual playback completion gates the change of scene after the dentist line', () => {
  const { s, lines, doIt, wait, steal } = play('trick')
  wait(3.3)
  steal()
  wait(2.65)
  doIt('feed')
  s.speaking = () => true
  wait(15)
  assert.equal(s.scene, 'trick')
  assert.equal(lines.at(-1), 'martin-05')
  s.speaking = () => false
  wait(0.25)
  assert.equal(s.scene, 'poster')
})
test('a newer combo replaces a stale queued line without cutting off the speaker', () => {
  const sound = new Sound()
  sound.current = 'dave-sign'
  sound.line('dave-03', 'reaction')
  sound.line('dave-after', 'reaction')
  assert.deepEqual(
    sound.queue.map((q) => q.id),
    ['dave-after'],
  )
  assert.equal(sound.current, 'dave-sign')
  sound.line('dave-10')
  sound.line('dave-12')
  sound.line('dave-empty', 'reaction')
  assert.deepEqual(
    sound.queue.map((q) => q.id),
    ['dave-10', 'dave-12'],
  )
  assert.equal(sound.current, 'dave-sign')
})
test('Ruth and Martin take separate paths into and out of the inspection, even at a low frame rate', () => {
  for (const fps of [9, 30, 60]) {
    const people = [
      { x: 0.239, z: -0.343 },
      { x: 0.82, z: -1.59 },
      { x: 0.77, z: -3.39 },
    ]
    for (const targets of [
      [
        [-0.536, -1.135],
        [0.239, -0.343],
        [0.77, -3.39],
      ],
      [
        [-0.61, -3.03],
        [0.239, -0.343],
        [0.77, -3.39],
      ],
      [
        [-0.536, -1.135],
        [0.239, -0.343],
        [0.77, -3.39],
      ],
      [
        [2.92, -4.15],
        [0.239, -0.343],
        [0.77, -3.39],
      ],
    ]) {
      for (let i = 0; i < people.length; i++)
        Object.assign(people[i], { goalX: targets[i][0], goalZ: targets[i][1], main: i === 1 })
      for (let f = 0; f < fps * 5; f++) {
        walk(people, 1 / fps)
        for (const a of people)
          for (const b of people) if (a !== b) assert.ok(Math.hypot(a.x - b.x, a.z - b.z) > 0.71)
      }
      for (const a of people) assert.ok(a.dist < 0.025, JSON.stringify(a))
    }
  }
})
test('no missing voice cues in two-action combinations', () => {
  const actions = ['ding', 'fault0', 'fault1', 'fault2', 'fault3', 'fault4', 'copies', 'jam', 'back', 'hold']
  for (const scene of ['door', 'place', 'cv', 'rush', 'deadline', 'test', 'repeat', 'trick', 'poster']) {
    for (const a of actions)
      for (const b of actions) {
        const { doIt, wait } = play(scene)
        if (scene === 'rush') doIt('job', 2)
        for (const k of [a, b]) {
          if (k.startsWith('fault')) {
            doIt('fault', Number(k.at(-1)))
            wait(0.6)
            doIt('fault', -1)
          } else if (['hold', 'back', 'jam'].includes(k)) {
            doIt('feed')
            wait(1.7)
            doIt(k === 'hold' ? 'feed' : k)
          } else doIt(k)
          wait(1)
        }
        wait(2)
      }
  }
})
