import { PI, sin, smooth, mix, group, box, cyl, plane, texture, flat, shadow } from './kit.js'

// The camera only sees the wheels and service panels when Martin rolls the printer away.
function equipment(unit) {
  const shell = group(unit.root)
  const accent = 0x4b4b47,
    casing = 0xd6c7ab
  box(shell, accent, 0, 1.118, 0.922, 0.91, 0.126, 0.035, 0.012)
  box(shell, 0x242e34, 0, 0.951, 0.924, 0.814, 0.126, 0.041, 0.01)
  for (let i = 0; i < 3; i++) {
    const y = 0.251 + i * 0.237
    box(shell, casing, 0, y, 0.925, 0.886, 0.217, 0.035, 0.012)
    box(shell, accent, 0, y + 0.032, 0.95, 0.392, 0.041, 0.032, 0.01)
  }
  for (let i = 0; i < 16; i++) box(shell, accent, -0.392 + i * 0.016, 1.124, 0.943, 0.007, 0.069, 0.005)
  box(shell, 0x1c2829, 0.294, 1.12, 0.943, 0.263, 0.084, 0.009)
  const display = box(shell, flat(0xff6a38), 0.294, 1.12, 0.95, 0.224, 0.041, 0.009)
  box(shell, accent, 0, 0.034, 0.469, 1.02, 0.09, 0.947, 0.014)
  const wheels = []
  for (const side of [-1, 1]) {
    for (const z of [0.087, 0.854]) {
      const x = 0.398 * side
      box(shell, accent, x, -0.021, z, 0.109, 0.083, 0.061)
      const wheel = group(shell, x, -0.063, z)
      cyl(wheel, 0x302e30, 0, 0, 0, 0.071, 0.082).rotation.x = PI / 2
      cyl(wheel, 0xabaa9d, 0, 0, 0.045, 0.045, 0.017).rotation.x = PI / 2
      box(wheel, accent, 0.016, 0, 0.056, 0.022, 0.011, 0.006)
      wheels.push(wheel)
    }
  }
  shadow(shell, 0, -0.129, 0.47, 1.83, 1.71, 0.81)
  const label = texture(768, 376, (c) => {
    const color = '#ad291b'
    c.fillStyle = '#fff8df'
    c.fillRect(0, 0, 768, 376)
    c.fillStyle = color
    c.fillRect(10, 10, 748, 356)
    c.textAlign = 'center'
    c.fillStyle = '#fffae8'
    c.font = 'bold 55px monospace'
    c.fillText('D&P   /   4F–02', 384, 83)
    c.font = '700 149px barlow-condensed, Arial'
    c.fillText('DEFECTIVE', 384, 242, 700)
    c.font = 'bold 48px monospace'
    c.fillText('RETURN TO DEPOT', 384, 330)
  })
  const tag = plane(shell, flat(0xffffff, { map: label }), -0.019, 0.68, 0.998, 0.798, 0.391)
  tag.rotation.z = -0.087
  for (const dir of [-1, 1])
    box(
      shell,
      0xf2d698,
      dir * 0.276,
      0.852 + 0.26 * dir * tag.rotation.z,
      1.002,
      0.128,
      0.056,
      0.004,
    ).rotation.z = dir * -0.31
  return (x, wide, age) => {
    display.visible = age < 4.2
    unit.lamp.visible = display.visible
    unit.root.position.set(x, 0.135 * wide + 0.0025 * Math.abs(sin(x * 32)), 0)
    for (const w of wheels) w.rotation.z = -x / 0.071
  }
}
function push(person, x, time, advance, walk) {
  const rear = x + 1.007
  person.show(true)
  person.pose(time, {
    x: rear,
    z: 0.49,
    rot: -PI / 2,
    walk,
    reach: advance,
    grip: 0.18,
    look: 0.35,
    target: [x + 0.575, 1.236, 0.298],
    push: [x + 0.574, 1.224, 0.697],
  })
}
export function removal(printer, martin) {
  const move = equipment(printer)
  let entry
  return {
    start() {
      entry = { x: martin.x, z: martin.z, rot: martin.rot }
    },
    finish() {
      printer.root.position.set(0, 0, 0)
      printer.lamp.visible = true
    },
    update(s, cam, time) {
      const age = s.age
      const wide = smooth(age, 0, 2.12)
      const narrow = Math.max(0, 1.16 - cam.aspect)
      const zoom = 3.96 + narrow * 1.36
      const x = -5.3 * smooth(age, 2.68, 9.24)
      // Follow the departing unit. Never pan back to the vacant spot.
      cam.position.set(
        x * 0.78 + 0.19 * wide,
        1.44 + 0.22 * wide,
        mix(1.16 + (cam.aspect < 0.97 ? 0.185 : 0), zoom, wide),
      )
      cam.rotation.set(-0.056 - 0.131 * wide, 0, 0, 'YXZ')
      move(x, wide, age)
      // Walk around the right corner before gripping the old printer.
      if (age < 2.18) {
        const approach = smooth(age, 0, 1.37),
          around = smooth(age, 1.34, 2.18)
        martin.show(true)
        martin.pose(time, {
          x: mix(entry.x, 1.007, approach),
          z: mix(entry.z, 0.49, around),
          rot: mix(entry.rot, -PI / 2, smooth(age, 0.67, 2.18)),
          walk: 1 - around,
        })
      } else
        push(martin, x, time, smooth(age, 2.18, 2.65), smooth(age, 2.6, 3.44) * (1 - smooth(age, 7.95, 9.14)))
      return wide
    },
  }
}
