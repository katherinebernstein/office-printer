import test from 'node:test'
import assert from 'node:assert/strict'
import { Shift } from '../src/shift.js'
import { TrayMotion, trayY, frontZ } from '../src/tray.js'
import { PaperHandling, paperWrist, trayTop } from '../src/paper.js'

test('eighteen poster tiles land on the tray and leave in one pickup', () => {
  const pickup = new PaperHandling()
  const s = new Shift((e) => {
    if (e.type === 'deliver') pickup.deposit(s)
  })
  s.start('poster')
  s.action('feed')
  const dt = 1 / 60
  const landings = new Set()
  let lifts = 0,
    held = false
  for (let i = 0; i < 60 * 25 && s.scene === 'poster'; i++) {
    s.update(dt)
    pickup.update(s, dt)
    const pose = pickup.pose(s)
    if (!pose.count) continue
    landings.add(pose.count)
    if (pose.count < 18) {
      assert.equal(pose.angle, 0)
      assert.equal(pose.center[1], trayTop)
      assert.equal(pose.reach, 1)
    } else if (pose.angle > 0) {
      if (!held) lifts++
      held = true
      const c = Math.cos(pose.angle),
        d = Math.sin(pose.angle)
      const [x, y, z] = pose.center
      const corner = [x - 0.095, y + pose.h * c + 0.163 * d, z + pose.h * d - 0.163 * c]
      corner.forEach((v, i) => assert.ok(Math.abs(v - pose.contact[i]) < 1e-6))
    }
  }
  assert.equal(landings.size, 18)
  assert.equal(lifts, 1)
  assert.equal(pickup.owner, null)
})
test('the printer waiting for Martin to finish his line does not keep Ruth gripping air', () => {
  const pickup = new PaperHandling()
  const s = new Shift((e) => {
    if (e.type === 'deliver') pickup.deposit(s)
  })
  s.start('trick')
  s.believed = true
  s.complete()
  assert.equal(s.transition, 'poster')
  s.reach = 1
  s.grip = 1
  for (let i = 0; i < 270; i++) {
    s.update(1 / 60)
    pickup.update(s, 1 / 60)
  }
  assert.ok(s.busy > 0)
  assert.equal(pickup.count, 0)
  assert.ok(s.reach < 0.001 && s.grip < 0.001)
})
test('a second tray request closes the previous drawer before the hand switches', () => {
  const tray = new TrayMotion(),
    s = { opening: 0, fault: 0, drawer: 1 }
  for (let i = 0; i < 60; i++) tray.update(s, 1 / 60)
  assert.equal(tray.open, 1)
  s.opening = 2
  for (let i = 0; i < 100; i++) {
    const was = tray.index
    tray.update(s, 1 / 60)
    if (tray.index !== was) assert.equal(tray.open, 0)
  }
  assert.equal(tray.index, 2)
  assert.equal(tray.open, 1)
})

test('the actual character meshes clear the drawers and touch the sheet through the lift', async () => {
  // Three.js only needs a canvas here to paint textures. The collision
  // measurements use the real meshes and the actor's world transforms.
  const ctx = new Proxy({}, { get: (o, k) => o[k] ?? (() => ({ addColorStop() {} })) })
  globalThis.document = { createElement: () => ({ getContext: () => ctx }) }
  try {
    const { Actor } = await import('../src/actor.js')
    const { T, v } = await import('../src/kit.js')
    const point = v(),
      axis = v(1, 0, 0)
    function vertices(actor, visit, part = actor.root) {
      actor.root.updateMatrixWorld(true)
      part.traverse((o) => {
        if (!o.isMesh) return
        const pos = o.geometry.attributes.position
        for (let j = 0; j < pos.count; j++)
          visit(point.fromBufferAttribute(pos, j).applyMatrix4(o.matrixWorld))
      })
    }
    for (const name of ['ruth', 'dave', 'helen', 'nina', 'martin']) {
      const actor = new Actor(new T.Scene(), name)
      const tray = new TrayMotion()
      for (const i of [0, 1, 2]) {
        tray.index = i
        for (const open of [0, 0.5, 1]) {
          tray.open = open
          actor.pose(1, {
            x: 0.212,
            z: tray.bodyZ,
            rot: 0,
            reach: 1,
            walk: 0,
            pull: 1,
            trayIndex: i,
            carry: 1,
            target: tray.wrist(actor.size),
          })
          vertices(actor, (p) => {
            if (Math.abs(p.x) < 0.452 && Math.abs(p.y - trayY(i)) < 0.1285 && p.z > frontZ(open))
              assert.fail(name + ' inside tray ' + (i + 1))
          })
        }
      }
      const handling = new PaperHandling()
      handling.deposit({ person: name, job: { qty: 1, copy: 1, left: 1 } })
      for (const x of [0.106, 0.239])
        for (const age of [0, 0.28, 0.4, 0.55, 0.77, 1.04]) {
          handling.elapsed = age
          const pose = handling.pose({ progress: 0 })
          actor.pose(2, {
            x,
            z: -0.287,
            rot: -0.11,
            walk: 0,
            reach: 1,
            paper: 1,
            bend: pose.bend,
            withdraw: pose.withdraw,
            target: paperWrist(pose, actor.size),
          })
          const center = v(...pose.center)
          const local = v()
          vertices(
            actor,
            (p) => {
              local.copy(p).sub(center).applyAxisAngle(axis, -pose.angle)
              if (Math.abs(local.x) < 0.13 && Math.abs(local.z) < 0.175 && Math.abs(local.y) < 0.01)
                assert.fail(name + ' clipped the page during pickup')
            },
            actor.head,
          )
          let gap = Infinity
          vertices(actor, (p) => {
            local.copy(p).sub(center).applyAxisAngle(axis, -pose.angle)
            if (local.x > -0.13 && local.x < -0.07 && local.z > -0.175 && local.z < -0.12)
              gap = Math.min(gap, Math.abs(local.y))
          })
          assert.ok(gap < 0.002, name + ' lost contact with the sheet by ' + gap + 'm')
        }
    }
  } finally {
    delete globalThis.document
  }
})
