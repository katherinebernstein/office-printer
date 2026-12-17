import test from 'node:test'
import assert from 'node:assert/strict'
import { Shift, chapters, extraPages, promotionCopies, promotion, promotionAt } from '../src/shift.js'
import { scorecard } from '../src/score.js'

function play(id, stats) {
  const messages = []
  const shift = new Shift(({ type, value }) => {
    if (type === 'say') messages.push(value)
  })
  shift.start(id, stats)
  function advance(seconds) {
    for (let frame = 0; frame < Math.round(60 * seconds); frame++) shift.update(1 / 60)
  }
  const action = (...args) => shift.action(...args)
  const score = () => scorecard(shift.stats)
  return { shift, messages, advance, action, score }
}

test('a 25-sheet shift with 3 empty grabs, 5 jams, late Dave and 1 fault earns 1,400 points', () => {
  const { score } = play('report', {
    sheets: 25,
    misses: 3,
    jams: 5,
    late: true,
    failed: 1,
    ending: 'reliable',
  })
  const { total, totals, rows, rating, status } = score()
  assert.deepEqual(
    rows.map((r) => r.amount),
    [150, 250, 500, 500],
  )
  assert.deepEqual(totals, { misery: 900, damage: 0, security: 500 })
  assert.equal(total, 1400)
  assert.equal(status, 'Got away with it')
  assert.equal(rating, 'Exceeds Irritations')
})
test('distinct discoveries and psychological effects pay once per shift, old checkpoints load without new counters', () => {
  const old = {
    found: ['late', 'miss', 'forty', 'exposed', 'please', 'cyan', 'proof', 'crossed', 'trays', 'teach'],
    note: 'THREE TAPS',
    jams: 0,
    misses: 1,
    late: true,
  }
  const { score, shift } = play('test', old)
  shift.found('forty')
  assert.equal(shift.stats.apology, false)
  assert.deepEqual(shift.stats.fedUp, [])
  assert.deepEqual(score().totals, { misery: 1800, damage: 900, security: 0 })
  assert.equal(
    score().rows.reduce((sum, r) => sum + r.amount, 0),
    score().total,
  )
  shift.start()
  assert.equal(score().total, 0)
  assert.equal(old.found.length, 10)
})
test('only the reaching grab counts, a manual skip cannot earn walkout points', () => {
  const { action, score, advance } = play('door')
  action('feed')
  advance(0.2)
  action('back')
  advance(0.75)
  assert.equal(score().total, 0)
  action('feed')
  advance(2)
  action('back')
  assert.equal(score().total, 50)
  action('leave')
  advance(5)
  assert.equal(score().total, 50)
})
test('temper and walkout are separate, the former can only score once per person', () => {
  const { shift, action, advance, score } = play('door')
  for (let i = 0; i < 5; i++) {
    action('ding')
    advance(0.75)
  }
  assert.equal(score().total, 100)
  advance(4)
  assert.equal(score().total, 250)
  assert.equal(shift.stats.walkouts, 1)
  shift.enter('door')
  for (let i = 0; i < 5; i++) {
    action('ding')
    advance(0.75)
  }
  assert.deepEqual(shift.stats.fedUp, ['Dave'])
  assert.equal(score().total, 250)
})
test('a shift that ends in promotion runs itself and does not count the 4,278 pending pages', () => {
  const { shift, action, advance, score } = play('trick')
  action('feed')
  advance(1.8)
  action('ding')
  advance(5)
  assert.equal(shift.scene, 'default')
  assert.equal(shift.mode, 'idle')
  assert.ok(shift.age < promotionAt && promotionAt < promotion[0].at)
  assert.equal(promotionCopies, 23)
  assert.equal(extraPages, 4278)
  const earned = score().total
  assert.equal(earned, 500)
  advance(8)
  assert.equal(shift.mode, 'feed')
  assert.ok(shift.printed > 0)
  const printed = shift.printed
  for (const a of ['feed', 'fault', 'back', 'jam', 'ding', 'sleep', 'leave']) action(a)
  assert.equal(shift.mode, 'feed')
  assert.equal(shift.printed, printed)
  assert.equal(shift.scene, 'default')
  advance(6)
  assert.equal(shift.scene, 'report')
  assert.equal(shift.stats.sheets, 1)
  assert.equal(score().total, earned)
})
test('View review skips only the promotion animation', () => {
  const { action, shift, score } = play('default', { ending: 'reliable', failed: 1 })
  action('review')
  assert.equal(shift.scene, 'report')
  assert.equal(score().total, 500)
})
test('the diagnosis finishes before removal, then the original printer fades to black', () => {
  const { action, shift, advance, messages, score } = play('test')
  for (let n = 0; n < 2; n++) {
    action('feed')
    advance(2)
    action('back')
    advance(0.75)
  }
  assert.deepEqual(messages.slice(-2), ['martin-back', 'martin-defective'])
  shift.speaking = () => true
  advance(9)
  assert.equal(shift.scene, 'test')
  shift.speaking = () => false
  advance(0.15)
  assert.equal(shift.scene, 'removal')
  action('feed')
  action('back')
  action('leave')
  assert.equal(shift.mode, 'idle')
  assert.equal(shift.blackout, 0)
  advance(5)
  assert.ok(shift.blackout > 0 && shift.blackout < 1)
  advance(1.5)
  assert.equal(shift.blackout, 1)
  assert.equal(shift.scene, 'removal')
  advance(1)
  assert.equal(shift.scene, 'removal')
  assert.equal(shift.blackout, 1)
  advance(chapters.removal[1] - 7.5)
  assert.equal(shift.scene, 'report')
  assert.equal(shift.blackout, 1)
  assert.equal(messages.at(-1), 'martin-defective')
  assert.equal(score().status, 'Replaced')
  assert.equal(score().totals.security, 0)
  assert.equal(score().total, 100)
  action('feed')
  advance(2)
  action('back')
  advance(5)
  assert.equal(shift.scene, 'report')
  assert.equal(score().total, 100)
  assert.equal(shift.stats.misses, 2)
  shift.start()
  assert.equal(shift.blackout, 0)
  assert.equal(shift.scene, 'door')
})
test('each second witnessed fault gets the same definitive diagnosis', () => {
  for (const f of [0, 1, 2, 3, 4]) {
    const { action, messages, shift } = play('test')
    action('fault', 0)
    action('fault', -1)
    action('fault', f)
    assert.equal(messages.at(-1), 'martin-defective')
    assert.equal(shift.transition, 'removal')
  }
})
test('Ruth’s standee is a distinct win with the job bonus and a legible beat after the tape', () => {
  const { shift, advance, score, action } = play('tomorrow', { ending: 'permanent', found: ['safe', 'tape'] })
  assert.deepEqual(score().totals, { misery: 0, damage: 1000, security: 500 })
  action('feed')
  advance(5.5)
  assert.equal(shift.status, 'Notice posted')
  advance(4)
  assert.equal(shift.scene, 'report')
  assert.equal(score().total, 1500)
})
