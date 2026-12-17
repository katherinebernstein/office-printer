import {
  T,
  PI,
  sin,
  cos,
  abs,
  clamp,
  mix,
  v,
  mat,
  flat,
  mesh,
  group,
  box,
  ball,
  rod,
  cyl,
  sweep,
  loft,
  plane,
  grid,
  batch,
  texture,
  shadow,
  sign,
  rng,
  grain,
} from './kit.js'
const wood = 0x936443,
  oak = 0x704731,
  black = 0x332e2c,
  metal = 0x635e59,
  ivory = 0xe0d4b6
function plant(root, x, y, z, k) {
  let g = group(root, x, y, z)
  g.scale.setScalar(k)
  cyl(g, 0xb68a5e, 0, 0.103, 0, 0.143, 0.206, 0.101)
  cyl(g, 0xdec9a8, 0, 0.194, 0, 0.151, 0.033)
  cyl(g, 0x493222, 0, 0.211, 0, 0.135, 0.006)
  for (let i = 0; i < 28; i++) {
    let a = i * 2.4,
      xx = sin(a),
      zz = cos(a),
      r = 0.18 + 0.22 * rng(),
      h = 0.36 + 0.28 * rng()
    let pts = [
      [0, 0.18, 0],
      [r * xx * 0.24, h * 0.92, r * zz * 0.24],
      [r * xx * 0.62, h, r * zz * 0.62],
      [r * xx * 0.94, h * 0.77, r * zz * 0.94],
      [r * xx, 0.046 + rng() * 0.34, r * zz],
    ]
    sweep(
      g,
      [0x74772d, 0x556128, 0x88883b, 0xa9a151][i % 4],
      pts,
      [0.008, 0.016, 0.021, 0.016, 0.0004],
      0.23,
      14,
      5,
      [zz, 0, -xx],
    )
  }
  shadow(g, 0, 0.002, 0, 0.68, 0.6)
}
function chair(g, x, z, ry) {
  const a = group(g, x, 0, z)
  a.rotation.y = ry
  cyl(a, black, 0, 0.27, 0, 0.039, 0.39)
  for (let j = 0; j < 5; j++) {
    const b = group(a)
    b.rotation.y = j * PI * 0.4
    rod(b, black, [0, 0.15, 0], [0.29, 0.08, 0], 0.026)
    ball(b, black, 0.29, 0.045, 0, 0.044, 0.044, 0.025, true)
  }
  box(a, 0x4e4143, 0, 0.49, 0, 0.56, 0.125, 0.53, 0.05)
  box(a, black, 0, 0.69, -0.246, 0.08, 0.49, 0.055)
  box(a, 0x4e4143, 0, 0.871, -0.23, 0.525, 0.539, 0.108, 0.054).rotation.x = -0.09
  for (let s of [-1, 1]) {
    box(a, black, s * 0.293, 0.6, -0.08, 0.028, 0.27, 0.032)
    box(a, black, s * 0.293, 0.74, -0.013, 0.046, 0.046, 0.28, 0.018)
  }
  shadow(g, x, 0.004, z, 1.1, 1)
}
function files(g, x, y, z, n = 6) {
  for (let i = 0; i < n; i++) {
    const a = group(g, x + i * 0.056, y, z + (rng() - 0.5) * 0.035)
    a.rotation.z = (i / n - 0.5) * -0.2
    let h = 0.254 + rng() * 0.067,
      c = [0xd0a863, 0xf1ce85, 0xb96742, 0x9c9972, 0x6b807d][i % 5]
    box(a, c, 0, h * 0.5, 0, 0.041, h, 0.226, 0.011)
    box(a, ivory, 0, h * 0.66, 0.115, 0.027, 0.12, 0.002)
    box(a, black, 0, h * 0.18, 0.115, 0.019, 0.017, 0.002)
  }
}
function stack(g, x, y, z, n) {
  for (let i = 0; i < n; i++)
    box(
      g,
      i % 5 === 3 ? 0xd5ab63 : i % 2 ? 0xbfbab4 : 0xece3d4,
      x + 0.016 * rng(),
      y + 0.009 * i,
      z + 0.025 * rng(),
      0.22,
      0.009,
      0.301,
    ).rotation.y = 0.18 * rng()
}
function phone(g, x, y, z) {
  const p = group(g, x, y + 0.035, z)
  p.rotation.y = 0.29
  box(p, black, 0, 0, 0, 0.32, 0.071, 0.201, 0.019)
  const a = group(p)
  a.rotation.x = 0.53
  box(a, 0x4b4643, 0, 0.024, 0, 0.31, 0.06, 0.21, 0.012)
  box(a, 0x869578, 0.037, 0.056, -0.061, 0.135, 0.005, 0.04)
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 4; j++)
      box(a, i === 3 ? 0xa57559 : 0xb0a996, 0.012 + j * 0.032, 0.062, -0.006 + i * 0.026, 0.021, 0.011, 0.016)
  for (let k of [-1, 1]) box(a, black, -0.094, 0.106, 0.078 * k, 0.081, 0.065, 0.072, 0.02)
  box(a, 0x332f2c, -0.094, 0.139, 0, 0.063, 0.043, 0.21, 0.02)
  sweep(
    p,
    black,
    Array.from({ length: 90 }, (_, i) => [
      -0.094 - 0.224 * sin((i / 89) * PI) + cos(i * 2.4) * 0.008,
      0.069 - i * 0.001 + sin(i * 2.4) * 0.009,
      0.116 - i * 0.0021,
    ]),
    0.0047,
    1,
    140,
    5,
  )
}
function cubicle(g, x, z) {
  const a = group(g, x, 0, z)
  box(a, 0x7d766e, 0, 0.64, 0, 1.81, 1.28, 0.083)
  box(a, 0xaba298, 0, 0.65, 0.019, 1.765, 1.218, 0.075)
  box(a, 0x9d9184, -0.87, 0.614, -0.61, 0.066, 1.245, 1.2)
  for (let j = 0; j < 4; j++) {
    let u = -0.35 + j * 0.21,
      y = 1.05 + rng() * 0.05
    box(a, j % 3 ? 0xf4eddc : 0xffd972, u, y, 0.062, 0.121, 0.168, 0.004).rotation.z = rng() * 0.25
    ball(a, 0x9d5246, u, y + 0.072, 0.071, 0.012, 0.012, 0.01, true)
  }
  box(a, wood, 0, 0.715, -0.34, 1.8, 0.055, 0.746)
  box(a, 0x807263, 0.571, 0.34, -0.39, 0.47, 0.68, 0.61)
  box(a, 0xb8ae98, -0.325, 1.056, -0.327, 0.511, 0.478, 0.451, 0.03)
  box(a, ivory, -0.325, 1.073, -0.526, 0.56, 0.488, 0.12, 0.025)
  box(a, 0x353538, -0.325, 1.079, -0.593, 0.46, 0.38, 0.02)
  for (let j = 0; j < 14; j++) box(a, 0x877c6d, -0.487 + j * 0.022, 1.162, -0.095, 0.01, 0.146, 0.007)
  chair(g, x - 0.066, z - 1.02, -0.37)
}
function binders(g, x, y, z, len) {
  box(g, 0x514643, x, y + 0.012, z, len, 0.021, 0.23)
  for (let s of [-1, 1]) box(g, 0x4e4541, x + s * len * 0.5, y + 0.115, z, 0.012, 0.237, 0.23)
  files(g, x - len / 2 + 0.039, y + 0.024, z, Math.floor(len / 0.055) - 1)
}
export function office(scene) {
  const room = group(scene)
  box(room, grain(0x6d747d, 26, 46), 0, -0.038, -2, 14, 0.075, 15)
  box(room, 0xa99c88, 0, 1.43, -8.27, 11, 3, 0.1)
  // Clear cross-aisle in front of the windows for the two service carts.
  box(room, 0xbcae9c, 4.36, 1.43, -4.73, 0.09, 3, 9)
  for (const [x, width] of [
    [-5, 4.14],
    [5.64, 2.68],
  ]) {
    box(room, 0xc1b19e, x, 1.38, -0.28, width, 2.79, 0.14)
    box(room, 0x756452, x, 0.076, -0.196, width, 0.14, 0.032)
    box(room, 0x998675, x, 0.914, -0.197, width, 0.065, 0.03)
  }
  sign(room, '←  SERVICE LIFT', -3.65, 1.786, -0.2, 1.13, 0.22, '#304e4a', '#fff7e2')
  box(room, oak, -2.932, 1.366, -0.263, 0.085, 2.76, 0.137)
  box(room, 0xb6ad9c, 0, 2.79, -3.6, 11, 0.06, 10)
  for (let i = 0; i < 16; i++) {
    box(room, 0x948d81, i * 0.63 - 4.64, 2.75, -3.5, 0.019, 0.01, 10)
    box(room, 0x93897d, 0.22, 2.75, 0.91 - i * 0.63, 10, 0.01, 0.017)
  }
  const glow = flat(0xfffae6)
  for (let x of [-2.42, -0.54, 1.36, 3.22])
    for (let z of [-1.23, -3.75, -6.27]) {
      box(room, 0x756e64, x, 2.74, z, 1.25, 0.035, 0.637)
      box(room, glow, x, 2.715, z, 1.211, 0.02, 0.6)
      for (let j of [-0.201, 0, 0.201]) box(room, 0xd4ceba, x, 2.7, z + j, 1.21, 0.013, 0.012)
    }
  const windows = group(room, -2.97, 0, -5.25)
  windows.rotation.y = PI / 2
  const city = texture(2048, 512, (ctx, w, h) => {
    const bg = ctx.createLinearGradient(0, 0, 0, 512)
    bg.addColorStop(0, '#fff4de')
    bg.addColorStop(1, '#a7b8ca')
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, w, h)
    for (let i = 0; i < 19; i++) {
      let x = i * 120 - 110,
        y = 116 + rng() * 186
      ctx.fillStyle = i % 2 ? '#a4afba' : '#bcc2cc'
      ctx.fillRect(x, y, 156, 420)
      for (let j = 0; j < 4; j++)
        for (let k = 0; k < 8; k++) {
          ctx.fillStyle = rng() > 0.81 ? '#e1d8c8' : '#8f9ba9'
          ctx.fillRect(x + 8 + j * 31, y + 14 + k * 39, 20, 21)
        }
    }
    for (let i = 0; i < 2000; i++) {
      ctx.fillStyle = 'rgba(255,255,255,.5)'
      ctx.fillRect(w * rng(), h * rng(), 1, rng() * 9)
    }
  })
  plane(windows, flat(0xffffff, { map: city }), 0, 1.57, -0.049, 10, 2.38)
  box(windows, 0xc3b69d, 0, 0.349, 0, 10, 0.708, 0.12)
  for (let j = -2; j <= 2; j++) box(windows, 0x776354, j * 1.71, 1.71, 0.012, 0.065, 2.18, 0.11)
  box(windows, ivory, 0, 0.73, 0.03, 10, 0.059, 0.231)
  for (let j = 0; j < 24; j++)
    box(windows, 0xcebfa7, 0, 2.696 - j * 0.047, 0.091, 10, 0.011, 0.069).rotation.x = -0.37
  for (let j = -10; j < 10; j++) box(windows, 0x816b54, j * 0.488, 2.162, 0.117, 0.006, 1.094, 0.008)
  const rainMap = texture(1024, 512, (ctx, w, h) => {
    for (let i = 0; i < 345; i++) {
      let x = rng() * w,
        y = rng() * h
      ctx.fillStyle = '#ffffff85'
      ctx.fillRect(x, y, 1, 4 + rng() * 25)
    }
  })
  rainMap.wrapT = T.RepeatWrapping
  plane(
    windows,
    flat(0xffffff, { transparent: true, map: rainMap, depthWrite: false }),
    0,
    1.65,
    0.043,
    10,
    2.25,
  )
  box(room, 0xb8aa96, -2.65, 1.38, -4.64, 1.72, 2.8, 0.12)
  box(room, 0xb8aa96, 2.89, 1.38, -4.64, 3.13, 2.8, 0.12)
  box(room, 0xb8aa96, -0.31, 2.558, -4.64, 3.3, 0.43, 0.12)
  const x = -2.3
  box(room, oak, x, 1.64, -4.56, 0.624, 0.896, 0.052)
  box(room, ivory, x, 1.64, -4.53, 0.56, 0.83, 0.033)
  box(room, 0x678592, x, 1.64, -4.5, 0.46, 0.7, 0.032)
  ball(room, 0xeec582, x, 1.738, -4.47, 0.124, 0.124, 0.012)
  for (let x of [-1.88, -0.99, 0.39, 1.39]) box(room, oak, x, 1.19, -4.584, 0.093, 2.412, 0.13)
  box(room, wood, -0.23, 2.35, -4.579, 3.36, 0.101, 0.13)
  box(room, wood, -0.23, 0.048, -4.58, 3.36, 0.088, 0.13)
  const glass = flat(0xa6cee2, { transparent: true, opacity: 0.096, depthWrite: false })
  for (let x of [-1.444, 0.871]) {
    box(room, glass, x, 1.19, -4.61, 0.88, 2.28, 0.014)
    for (let j = 0; j < 4; j++)
      box(
        room,
        flat(0xede8db, { transparent: true, opacity: 0.36 }),
        x,
        1.057 + j * 0.035,
        -4.55,
        0.88,
        0.014,
        0.004,
      )
  }
  const door = group(scene, -0.969, 0, -4.54)
  box(door, glass, 0.65, 1.155, 0, 1.3, 2.31, 0.037)
  for (let x of [0, 1.3]) box(door, wood, x, 1.174, 0, 0.055, 2.345, 0.061)
  box(door, metal, 1.181, 1.024, 0.066, 0.034, 0.536, 0.053)
  const notice = sign(door, 'MEETING IN PROGRESS', 0.71, 1.505, 0.05, 0.68, 0.22)
  notice.visible = false
  box(room, 0x76533a, -0.332, 0.775, -6.288, 2.91, 0.109, 1.29, 0.048)
  for (let j = 0; j < 3; j++)
    for (let s of [-1, 1]) chair(room, -1.19 + j * 0.85, -6.263 + s * 0.905, s === 1 ? PI : 0)
  for (let s of [-1, 1]) {
    box(room, black, s * 0.95, 0.36, -6.27, 0.11, 0.718, 0.98)
    cyl(room, ivory, s * 0.8, 0.89, -6.04, 0.065, 0.128)
  }
  const clock = group(room, -0.64, 1.97, -8.122)
  cyl(clock, black, 0, 0, 0, 0.31, 0.073, 0.31, 60).rotation.x = PI / 2
  cyl(clock, ivory, 0, 0, 0.035, 0.284, 0.016, 0.284, 60).rotation.x = PI / 2
  for (let i = 0; i < 12; i++) {
    const a = (i * PI) / 6
    box(clock, black, sin(a) * 0.243, cos(a) * 0.243, 0.049, 0.011, 0.048, 0.014).rotation.z = -a
  }
  rod(clock, black, [0, 0, 0.053], [-0.17, 0, 0.053], 0.012)
  rod(clock, black, [0, 0, 0.054], [-0.11, 0.18, 0.054], 0.009)
  box(room, oak, 2.623, 1.051, -4.535, 1.09, 2.14, 0.073)
  box(room, wood, 2.623, 1.025, -4.48, 0.951, 2.04, 0.073)
  sign(room, 'SUPPLIES', 2.62, 1.458, -4.428, 0.41, 0.132)
  ball(room, 0xc9ae7c, 2.963, 0.972, -4.416, 0.042)
  sign(room, 'BOARDROOM  4', -0.297, 2.527, -4.56, 1.043, 0.171, '#50473b', '#f5dfb5')
  for (let j = 0; j < 3; j++) {
    let a = group(room, 2.17 + j * 0.633, 0, -2.87)
    a.rotation.y = -0.36
    box(a, 0x777469, 0, 0.775, 0, 0.622, 1.55, 0.684)
    for (let i = 0; i < 4; i++) {
      let y = 0.214 + 0.377 * i
      box(a, 0xa6a398, 0, y, 0.359, 0.585, 0.364, 0.061, 0.007)
      box(a, metal, 0, y + 0.051, 0.405, 0.212, 0.061, 0.024)
      box(a, ivory, 0, y + 0.054, 0.42, 0.16, 0.03, 0.01)
      box(a, black, 0, y - 0.023, 0.424, 0.154, 0.021, 0.035)
    }
    if (j === 0) plant(a, 0, 1.556, 0, 0.82)
    else files(a, -0.213, 1.55, 0.06, 8)
    shadow(a, 0, 0.004, 0, 1.6, 1.3)
  }
  cubicle(room, -1.792, -1.51)
  cubicle(room, 2.468, -1.21)
  const desk = group(room, -1.444, 0, -0.789)
  box(desk, wood, 0, 0.527, 0, 1.592, 1.038, 0.687)
  box(desk, oak, 0, 0.984, 0, 1.611, 0.104, 0.711)
  box(desk, 0x9e7953, 0, 1.045, 0, 1.681, 0.046, 0.782, 0.013)
  for (let i = 0; i < 5; i++) box(desk, oak, -0.795 + i * 0.38, 0.529, 0.351, 0.014, 0.886, 0.016)
  phone(desk, 0.03, 1.077, 0.14)
  plant(desk, 0.568, 1.069, 0.135, 0.71)
  binders(desk, 0.332, 1.069, -0.178, 0.453)
  stack(desk, -0.42, 1.074, 0.022, 14)
  stack(desk, -0.685, 1.07, 0.182, 7)
  shadow(desk, 0.31, 1.074, 0.08, 0.94, 0.64)
  // Service trolley rolls up from the right.
  const trolley = group(scene, 1.57, 0, -1.42)
  box(trolley, metal, 0, 0.176, 0, 0.874, 0.061, 0.619)
  for (let s of [-1, 1]) {
    rod(trolley, black, [0.397, 0.07, s * 0.26], [0.397, 1.162, s * 0.26], 0.024)
    for (let x of [-0.33, 0.33]) ball(trolley, black, x, 0.086, s * 0.235, 0.074, 0.079, 0.044)
  }
  box(trolley, 0xbf9567, 0, 0.72, 0, 0.771, 1.064, 0.572, 0.012)
  box(trolley, 0xb0835e, 0, 0.72, 0.288, 0.068, 1.065, 0.006)
  sign(trolley, 'THIS WAY UP', 0, 0.986, 0.3, 0.46, 0.124)
  sign(trolley, 'REPLACEMENT', 0, 0.683, 0.3, 0.6, 0.13, '#433930', '#e8d6b1')
  batch(trolley, false)
  batch(room, false)
  return {
    trolley,
    notice,
    door,
    update(t) {
      rainMap.offset.y = t * 0.5
    },
  }
}
