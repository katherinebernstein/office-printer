import {
  T,
  PI,
  sin,
  cos,
  abs,
  clamp,
  mix,
  smooth,
  damp,
  group,
  box,
  plane,
  flat,
  mat,
  sign,
  shadow,
  batch,
  v,
} from './kit.js'
import { Actor } from './actor.js'
import { office } from './office.js'
import { Copier } from './printer.js'
import { view } from './view.js'
import { removal } from './removal.js'
import { standee } from './standee.js'
import { paperWrist } from './paper.js'
import { TrayMotion } from './tray.js'
import { walk } from './walk.js'
const spots = {
  dave: [-0.28, -5.57, -2.8],
  nina: [-1.14, -2.22, 1.28],
  helen: [0.77, -3.39, -0.85],
  ruth: [-1.24, -1.83, 1.1],
  martin: [2.92, -4.15, -1.32],
  clerk: [-0.99, -5.54, 1.5],
}
const names = Object.keys(spots)
export function stage(canvas) {
  const screen = view(canvas),
    { scene, camera } = screen
  const room = office(scene),
    printer = new Copier(scene)
  let exitShot,
    tray = new TrayMotion()
  const people = {}
  for (const n of names) {
    const a = (people[n] = new Actor(scene, n))
    const [x, z, rot] = spots[n]
    Object.assign(a, { x, z, rot, set: 0 })
  }
  const tape = box(scene, 0x3577a1, -0.55, 0.009, -0.97, 0.594, 0.005, 0.103)
  const folder = group(scene)
  box(folder, 0x263b62, 0, 0, 0, 0.238, 0.328, 0.055, 0.008)
  box(folder, 0xeeeadd, 0.014, 0.009, 0, 0.22, 0.302, 0.046)
  for (let k of [-1, 1]) box(folder, 0x25385a, 0, 0, k * 0.028, 0.243, 0.327, 0.004)
  batch(folder)
  const pad = group(scene)
  box(pad, 0xffde67, 0, 0, 0, 0.115, 0.026, 0.121, 0.005)
  box(pad, 0xffec8d, 0, 0.014, 0, 0.116, 0.003, 0.121)
  box(pad, 0x494344, 0.015, 0.021, 0, 0.018, 0.016, 0.147, 0.006).rotation.y = -0.38
  const notes = group(scene)
  box(notes, 0xf3efe4, 0, 0, 0, 0.218, 0.289, 0.014)
  for (let i = 0; i < 12; i++) box(notes, 0x93979b, -0.019, 0.093 - i * 0.012, 0.009, 0.14, 0.002, 0.001)
  box(notes, 0x476663, 0, 0.12, 0.01, 0.16, 0.012, 0.002)
  batch(notes)
  let prop
  document.fonts.load('48px patrick-hand')
  document.fonts.load('700 54px barlow-condensed')
  let t = 0,
    dx = 0,
    dy = 0,
    lr = 0,
    ud = 0
  let depart = 0,
    last = 'title'
  return {
    printer,
    screen,
    people,
    pan(n) {
      return clamp((people[n]?.x || 0) * 0.59, -0.75, 0.75)
    },
    glance(x, y) {
      dx = x
      dy = y
    },
    update(dt, s, audio) {
      t += dt
      const handling = printer.handling
      handling.update(s, dt)
      const pickup = handling.pose(s)
      const ch = s.scene,
        title = ch === 'title',
        end = ch === 'report',
        active = handling.owner || s.person,
        stats = s.stats
      const portrait = camera.aspect < 0.97
      const away = ch === 'deadline' && s.offToDoor
      const walkoff =
        !handling.owner &&
        (s.transition || s.departing) &&
        s.busy < 1.64 &&
        !['test', 'repeat', 'trick'].includes(ch)
      const sceneChanged = ch !== last
      if (sceneChanged || (!title && s.age < dt)) {
        tray = new TrayMotion()
        if (ch === 'removal') {
          exitShot ??= removal(printer, people.martin)
          exitShot.start()
        } else if (last === 'removal') exitShot.finish()
        if (ch === 'test' || (s.inspection && last === 'title'))
          Object.assign(people.martin, { x: 0.52, z: -1.19, rot: -0.29 })
        if (['poster', 'tomorrow'].includes(ch) && !prop) {
          prop = standee(scene)
          printer.photo = prop.poster
          printer.notice = prop.notice
        }
        if (ch === 'door') Object.assign(people.dave, { x: -0.59, z: -1.93, rot: 1.06 })
        if (ch === 'tomorrow') Object.assign(people.dave, { x: 0.53, z: -2.28, rot: -0.41 })
        last = ch
      }
      depart = damp(depart, away ? 1 : 0, 1.77, dt)
      const time = s.age
      const turn = clamp(1 - s.reach * 0.78)
      tray.update(s, dt)
      const panel = tray.open
      let labelHand
      if (prop) {
        const { root, crease } = prop
        root.visible = ch === 'tomorrow' || (end && stats.ending === 'permanent')
        if (root.visible) {
          // A rigid board settling on its fold-out foot, edge first.
          const narrow = clamp((1.35 - camera.aspect) / 0.85)
          root.position.set(-0.433 + 0.143 * narrow, 0, -0.811 - 0.23 * narrow)
          const reveal = 1 - smooth(time, 0.42, 1.63)
          const twist = Math.min(s.transition ? 0.39 : 0.96, stats.twisted * 0.42)
          root.rotation.y = damp(root.rotation.y, 0.38 + twist, 6, dt)
          if (time < 1.65) root.rotation.y = 0.38 + 1.28 * reveal
          root.rotation.z = 0.022 + 0.046 * sin(9 * time) * Math.exp(-Math.max(0, time - 1) * 2.1)
          labelHand = prop.label(s)
          crease.visible = !!stats.posterFold
          if (crease.visible) {
            const tile = stats.posterFold - 1
            crease.position.set(((tile % 3) - 1) * 0.205, ((Math.floor(tile / 3) + 0.45) * 1.9) / 6, 0)
          }
        }
      }
      const present = []
      for (let n of names) {
        let person = people[n],
          main = n === active,
          waiter = false
        let [x, z, rot] = spots[n]
        if (n === 'ruth' && ch === 'door') {
          x = -0.824
          z = -1.786
          rot = 0.43
        }
        if (n === 'dave' && ['place', 'cv'].includes(ch)) {
          x = -0.68
          z = -4.035
          rot = 2.19
        }
        if (n === 'ruth' && s.inspection) {
          x = 0.82
          z = -1.59
          rot = -0.39
        }
        if (n === 'nina' && ch !== 'cv') {
          x = -1.627
          z = -2.58
          rot = 1.05
        }
        if (n === 'helen' && ch === 'cv') {
          let near = s.helentime > 0 || s.seen
          x = near ? -0.514 : 0.699
          z = near ? -0.887 : -3.43
          rot = near ? 0.438 : -0.57
          waiter = near
        }
        if (n === 'helen' && ch === 'deadline') {
          x = -0.568
          z = -3.384
          rot = 0.065
        }
        if (n === 'martin' && s.inspection && !main) {
          x = s.looking ? -0.536 : -0.61
          z = s.looking ? -1.135 : -3.03
          rot = s.looking ? 0.412 : 2.48
          waiter = true
        }
        if (
          ch === 'rush' &&
          !main &&
          s.queue.some((j) => j.id === { ruth: 'wifi', helen: 'agenda', dave: 'pack' }[n])
        ) {
          x = n === 'helen' ? -0.462 : n === 'ruth' ? -0.927 : 0.935
          z = n === 'helen' ? -1.466 : n === 'ruth' ? -1.992 : -0.946
          rot = x < 0 ? 0.46 : -0.42
          waiter = true
        }
        if (main && !walkoff && !end) {
          x = title ? (portrait ? 0.171 : 0.349) : portrait ? 0.106 : n === 'dave' ? 0.288 : 0.239
          z = (n === 'dave' ? -0.377 : -0.343) + 0.056 * (handling.owner ? pickup.reach : s.reach)
          rot = -0.11
          if (away) {
            x = -0.13
            z = -3.47
            rot = -2.87
          }
        }
        if (ch === 'tomorrow' && main && !walkoff) {
          x = portrait ? 0.265 : 0.338
          z = portrait ? -0.67 : -0.427
          if (s.transition && s.printed) rot = -1.1
        }
        if (main && tray.reach) {
          x = mix(x, 0.212, tray.reach)
          z = mix(z, tray.bodyZ, tray.reach)
          rot = mix(rot, 0, tray.reach)
        }
        if (ch === 'removal' && n === 'dave') {
          x = 0.53
          z = -2.28
          rot = -0.41
        }
        if (ch === 'default') {
          // The morning queue regroups as the three floors send their jobs.
          if (n === 'dave') {
            x = 0.43
            z = time < 3.4 ? -2.91 : -0.55
            rot = -0.21
          }
          if (n === 'ruth' && time > 5) {
            x = -0.58
            z = -1.08
            rot = 0.31
          }
          if (n === 'helen' && time > 6.8) {
            x = 0.89
            z = -1.36
            rot = -0.42
          }
        }
        if (title && n === 'ruth') {
          x = -1.655
          z = -2.35
        }
        if (ch === 'removal' && n === 'martin') continue
        if (n === 'martin' && !s.inspection && ch !== 'poster' && ch !== 'test') {
          person.show(false)
          continue
        }
        if (n === 'clerk' && portrait) {
          person.show(false)
          continue
        }
        person.show(true)
        if (title) {
          person.x = x
          person.z = z
          person.rot = rot
        }
        person.maxZ = main && tray.reach ? mix(-0.265, tray.bodyZ + 0.035, tray.reach) : -0.265
        Object.assign(person, { goalX: x, goalZ: z, goalRot: rot, main })
        present.push(person)
      }
      walk(present, dt)
      for (const person of present) {
        const { id: n, main, goalX: x, goalZ: z, goalRot: rot, dist } = person
        const moving = smooth(dist, 0.009, 0.23)
        let angle = rot
        if (dist > 0.39 && !title) {
          angle = Math.atan2(person.dx, person.dz)
          if (angle > PI) angle -= 2 * PI
        }
        person.rot += Math.atan2(sin(angle - person.rot), cos(angle - person.rot)) * (1 - Math.exp(-7 * dt))
        const sh = smooth(1 - dist, 0.49, 1),
          inplace = main && sh > 0.34 && !walkoff
        let reach = main && !walkoff ? (title ? 0.838 + 0.042 * sin(t * 1.03) : s.reach * sh) : 0
        let hand = [
          -0.134 + 0.014 * sin(t * 0.6),
          1.347 + 0.011 * cos(t * 0.8) + panel * 0.04,
          0.146 - 0.131 * s.progress,
        ]
        let paper = 0
        if (
          main &&
          !walkoff &&
          !title &&
          !s.ending &&
          !s.miss &&
          !s.tap &&
          s.mode !== 'jam' &&
          (handling.owner || s.mode === 'feed' || s.mode === 'hold')
        ) {
          hand = paperWrist(pickup, person.size)
          reach = pickup.reach * sh
          paper = reach
        }
        if (main && labelHand) {
          reach = smooth(s.busy, 3.16, 3.88)
          hand = labelHand
        }
        if (inplace && s.miss > 0) {
          hand[2] = 0.019
          hand[1] += 0.072 * smooth(s.miss, 0, 1.2)
        }
        if (inPlaceTap(s, inplace)) {
          hand = [-0.273, 1.295 + 0.054 * abs(sin(s.tap * 8.5)), 0.07]
          reach = 1
        }
        let shock = main && !title ? s.shock : 0
        const checking = inplace ? smooth(s.miss, 0.66, 1.28) * (1 - smooth(s.miss, 1.9, 2.56)) : 0
        let side = main
          ? s.miss > 0 && s.miss < 1.39
            ? -0.89
            : s.shy
              ? -0.53
              : 0
          : sin(t * 0.82 + person.phase) * 0.47
        if (n === 'dave' && ch === 'tomorrow' && (time < 3.45 || s.transition)) side = -0.92
        if (n === 'nina' && inplace && s.helentime > 0) side = -0.82
        if (n === 'martin' && s.inspection && s.looking && !main) side = 0.32
        if (!main && s.shock > 0.25) side = x < 0 ? 0.86 : -0.86
        if (main && s.look > 0) side = 0.13
        if (main && s.fault === 4) side = sin(time * 2.53) * 0.88
        if (main && s.fault === 3) side = -0.41
        const speaking = audio.who === n
        const sip =
          n === 'dave' && inplace && !reach && s.fault === -1 && !s.miss && !speaking && !s.setting
            ? smooth(sin(time * 0.92), 0.63, 0.98)
            : 0
        person.set = damp(person.set, inplace && !title ? s.setting : 0, 6, dt)
        const pull = main ? tray.reach * sh : 0
        const crouch = inplace && s.mode === 'jam' ? 0.57 * sin(clamp(s.jamAge / 3.25) * PI) : 0
        if (crouch > 0) {
          hand = [-0.145, 1.08 - crouch * 0.22, -0.124]
          reach = Math.max(reach, crouch)
        }
        if (pull) {
          const handle = tray.wrist(person.size)
          const blend = pull / (pull + reach * (1 - pull))
          hand = hand.map((v, i) => mix(v, handle[i], blend))
          reach = mix(reach, 1, pull)
        }
        person.side = damp(person.side || 0, side, 7.5, dt)
        const carry = inplace && (n === 'ruth' || (n === 'nina' && s.printed > 0) || n === 'helen') ? 1 : 0
        person.carry = damp(person.carry || 0, carry, 7, dt)
        person.pose(t, {
          x: person.x,
          z: person.z,
          rot: person.rot,
          walk: moving,
          look: main ? 1 : 0,
          reach,
          shock,
          mood: main ? s.mood : 0,
          shy: main && s.shy ? 1 : 0,
          side: person.side,
          carry: person.carry,
          checking,
          sip,
          setting: person.set,
          down: crouch,
          pull,
          trayIndex: tray.index,
          paper: paper * (1 - pull),
          bend: pickup.bend,
          withdraw: pickup.withdraw,
          talk: speaking ? audio.vol : 0,
          grip: main ? s.grip : 0.16,
          target: hand,
        })
      }
      const ruth = people.ruth,
        dave = people.dave,
        nina = people.nina
      pad.visible = ruth.carry > 0.84
      if (pad.visible) pad.position.copy(ruth.carryHand.localToWorld(v(0, -0.048, 0.079)))
      notes.visible = nina.carry > 0.78
      if (notes.visible) notes.position.copy(nina.carryHand.localToWorld(v(0.013, -0.111, 0.089)))
      notes.rotation.set(-0.15, -0.28, 0.173)
      folder.visible =
        ['deadline', 'rush'].includes(ch) && active === 'dave' && !walkoff && Math.abs(dave.rot) < 0.45
      folder.position.set(dave.x + 0.208, 1.21, dave.z + 0.17)
      folder.rotation.set(-0.02, -0.706, -0.16)
      room.trolley.visible = s.inspection || ch === 'poster'
      room.trolley.position.x = damp(room.trolley.position.x, s.inspection ? 0.932 : 2.11, 1.62, dt)
      room.notice.visible = stats.sign && ch !== 'door'
      tape.visible = stats.found.includes('tape')
      room.door.rotation.y = damp(
        room.door.rotation.y,
        s.offToDoor || ch === 'rush' || (ch === 'deadline' && s.remaining > 1) ? -0.9 : 0,
        3.5,
        dt,
      )
      room.update(t)
      printer.update(s, t, people[active]?.tip, tray, pickup)
      lr = damp(lr, title ? 0 : dx, 3.9, dt)
      ud = damp(ud, title ? 0 : dy, 3.9, dt)
      camera.rotation.order = 'YXZ'
      camera.rotation.y = -0.124 * lr
      camera.rotation.x = -0.056 - 0.043 * ud - panel * 0.063 + sin(t * 0.44) * 0.001
      camera.position.x = 0.047 * lr
      camera.position.y = 1.44 + 0.032 * ud
      camera.position.z =
        1.16 +
        (portrait ? 0.185 : 0) +
        (ch === 'tomorrow' ? 0.12 + 0.43 * clamp((1 - camera.aspect) * 2) : 0) +
        0.009 * sin(t * 0.57)
      if (ch === 'removal') {
        const wide = exitShot.update(s, camera, t)
        screen.draw(null, 1 - 0.96 * wide)
        return
      }
      screen.draw(tray)
    },
  }
}
function inPlaceTap(s, main) {
  return main && s.tap > 0
}
