import {
  T,
  PI,
  sin,
  cos,
  abs,
  clamp,
  smooth,
  mix,
  v,
  mat,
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
} from './kit.js'
export const styles = {
  dave: [0x919fc2, 0x4c3022, 0xf8b58b, 0xaa845c, 0x744431],
  ruth: [0x7e394d, 0x523123, 0xf2b188, 0x604348, 0xe8bf99],
  nina: [0x2e7273, 0x281e20, 0xbd7953, 0x44373b, 0xe2c5a6],
  helen: [0xa65433, 0x67392b, 0xf7be93, 0x51464a, 0xeee0c9],
  martin: [0x94a794, 0x363334, 0x844a31, 0x383a47, 0x623845],
  clerk: [0x595b67, 0x33271e, 0xd89d75, 0x403842, 0x856034],
}
const iris = texture(256, 256, (c) => {
  c.fillStyle = '#fff5e7'
  c.fillRect(0, 0, 256, 256)
  let grad = c.createRadialGradient(128, 128, 0, 128, 128, 44)
  ;[
    [0, '#110d0c'],
    [0.49, '#1a0e08'],
    [0.53, '#502918'],
    [0.76, '#80502b'],
    [0.91, '#523522'],
    [1, '#251711'],
  ].forEach(([k, v]) => grad.addColorStop(k, v))
  c.fillStyle = grad
  c.beginPath()
  c.arc(128, 128, 44, 0, PI * 2)
  c.fill()
  for (const [x, y, r] of [
    [113, 111, 7],
    [125, 118, 2.6],
  ]) {
    c.fillStyle = 'white'
    c.beginPath()
    c.arc(x, y, r, 0, PI * 2)
    c.fill()
  }
})
const eyeMat = mat(0xffffff, { map: iris, vertexColors: true, roughness: 0.46 })
function eye(head, s, hair, skin, fem, nina) {
  const g = group(head, s * 0.051, 0, 0.121)
  if (nina) g.scale.set(1.055, 1.13, 1)
  g.rotation.y = s * 0.33
  const geo = grid(24, 8, () => [0, 0, 0, [1, 1, 1]], true)
  const eye = mesh(g, geo, eyeMat),
    border = mesh(
      g,
      grid(24, 2, () => [0, 0, 0]),
      0x38211b,
    )
  const lower = mesh(
    g,
    grid(24, 2, () => [0, 0, 0]),
    new T.Color(skin).multiplyScalar(0.52),
  )
  for (let o of [eye, border, lower]) {
    o.frustumCulled = false
    o.castShadow = false
  }
  const brow = group(g, 0, 0.041, 0.013)
  if (nina) brow.scale.set(0.93, 0.79, 1)
  sweep(
    brow,
    hair,
    [
      [-0.042 * s, 0, -0.011],
      [-0.024 * s, 0.005, -0.003],
      [0.011 * s, 0.012, 0.001],
      [0.028 * s, 0.009, -0.003],
      [0.046 * s, 0.001, -0.012],
    ],
    [0.003, 0.008, 0.008, 0.006, 0.0005],
    0.8,
  )
  sweep(
    g,
    new T.Color(skin).multiplyScalar(0.62),
    [
      [-0.029, -0.018, -0.008],
      [0, -0.026, 0.001],
      [0.029, -0.018, -0.008],
    ],
    [0.0002, 0.0014, 0.0002],
    0.7,
  )
  let prev = [-10, 0, 0, 0]
  return (open, emotion, gx, gy, raise, t) => {
    brow.position.y = 0.034 + 0.012 * raise + 0.003 * s + 0.002 * sin(t * 1.6 + s)
    brow.rotation.z = s * (emotion * 0.36 - 0.09 - raise * 0.13)
    if (abs(open - prev[0]) + abs(gx - prev[1]) + abs(gy - prev[2]) + abs(emotion - prev[3]) < 0.012) return
    prev = [open, gx, gy, emotion]
    for (let i = 0; i <= 24; i++) {
      const x = i / 12 - 1,
        a = Math.sqrt(Math.max(0, 1 - x * x))
      const bottom = -a * 0.015 + s * x * 0.002,
        top = bottom + a * 0.034 * open + s * x * emotion * 0.006 * open
      const z = (1 - x * x) * 0.014 + 0.001
      for (let j = 0; j <= 8; j++) {
        const b = j / 8,
          k = j * 25 + i,
          y = mix(bottom, top, b)
        geo.attributes.position.setXYZ(k, x * 0.034, y, z - 0.003 * (y / 0.022) ** 2)
        geo.attributes.uv.setXY(
          k,
          0.5 + (x * 0.034 - gx * 0.012 + s * 0.002) / 0.093,
          0.5 + (y - gy * 0.009) / 0.093,
        )
        const ao = 0.99 - 0.32 * b ** 4 - 0.14 * x * x
        geo.attributes.color.setXYZ(k, ao, ao * 0.97, ao * 0.92)
      }
      for (let j = 0; j <= 2; j++) {
        border.geometry.attributes.position.setXYZ(
          j * 25 + i,
          x * 0.034,
          top + (j - 1) * (0.001 + a * (fem ? 0.0011 : 0.00055)),
          z - 0.003 * (top / 0.022) ** 2 + 0.00085,
        )
        lower.geometry.attributes.position.setXYZ(
          j * 25 + i,
          x * 0.034,
          bottom + (j - 1) * 0.00085,
          z - 0.003 * (bottom / 0.022) ** 2 + 0.00055,
        )
      }
    }
    for (const o of [eye, border, lower]) {
      o.geometry.attributes.position.needsUpdate = true
      o.geometry.computeVertexNormals()
    }
    geo.attributes.uv.needsUpdate = geo.attributes.color.needsUpdate = true
  }
}
function bob(g, hair) {
  const gleam = new T.Color(hair).multiplyScalar(1.58)
  const low = new T.Color(hair).multiplyScalar(0.73)
  ball(g, low, 0, 0.009, -0.07, 0.158, 0.19, 0.119)
  ball(g, hair, 0, 0.111, -0.026, 0.137, 0.093, 0.146)
  // Long side part, with the short side tucked behind her ear.
  for (const s of [-1, 1]) {
    const long = s === -1
    const strands = [
      [0.052, 0.169, 0.059],
      [long ? -0.016 : 0.107, long ? 0.183 : 0.157, 0.091],
      [long ? -0.101 : 0.139, 0.115, long ? 0.092 : 0.047],
      [s * 0.151, 0.014, long ? 0.063 : -0.026],
      [s * (long ? 0.174 : 0.149), -0.092, long ? 0.011 : -0.058],
      [s * 0.136, -0.158, -0.04],
      [s * 0.065, -0.166, -0.078],
    ]
    for (let j = 0; j < 5; j++) {
      const pts = strands.map(([x, y, z], i) => [
        x + s * (j - 2) * 0.002,
        y + 0.006 * cos(0.85 * j + i),
        z + 0.013 - j * 0.031,
      ])
      sweep(
        g,
        j === 1 ? gleam : j === 3 ? low : hair,
        pts,
        [0.007, 0.034, 0.033, 0.037, 0.042, 0.031, 0.004],
        1.11,
        48,
        16,
      )
    }
    for (let i = 0; i < 6; i++) {
      const lock = strands.map(([x, y, z], j) => [
        x + (i - 2.5) * 0.008 * sin(j * 0.69),
        y + 0.009 * cos(j * 0.77 + i * 0.42),
        z + 0.049 - 0.001 * i,
      ])
      sweep(g, i % 3 ? gleam : low, lock, [0.0001, 0.003, 0.003, 0.002, 0.0022, 0.001, 0.0001], 0.73, 44)
    }
    const stud = group(g, s * 0.139, -0.072, 0.041)
    ball(stud, 0xffdf92, 0, 0, 0, 0.006)
    const hoop = new T.Mesh(
      new T.TorusGeometry(0.015, 0.0032, 9, 28),
      mat(0xeab265, { metalness: 0.28, roughness: 0.3 }),
    )
    hoop.position.y = -0.016
    hoop.rotation.y = s * 0.84
    stud.add(hoop)
  }
}
function haircut(g, id, hair) {
  if (id === 'nina') return bob(g, hair)
  const light = new T.Color(hair).multiplyScalar(1.35),
    dark = new T.Color(hair).multiplyScalar(0.67)
  if (id === 'martin') {
    ball(g, hair, 0, 0.076, -0.024, 0.142, 0.123, 0.151)
    for (let s of [-1, 1]) ball(g, 0x6a6460, s * 0.123, 0.045, 0.003, 0.019, 0.074, 0.068)
    for (let i = 0; i < 96; i++) {
      let a = i * 2.4,
        b = (i / 96) * 1.02
      ball(
        g,
        i % 4 ? hair : 0x554f49,
        0.138 * cos(a) * sin(b),
        0.075 + 0.116 * cos(b),
        -0.022 + 0.148 * sin(a) * sin(b),
        0.018,
        0.017,
        0.019,
        true,
      )
    }
    sweep(
      g,
      0x504949,
      [
        [-0.129, -0.018, 0.031],
        [-0.096, -0.109, 0.078],
        [-0.05, -0.162, 0.102],
        [0, -0.17, 0.101],
        [0.05, -0.162, 0.102],
        [0.096, -0.109, 0.078],
        [0.129, -0.018, 0.031],
      ],
      [0.004, 0.014, 0.023, 0.029, 0.023, 0.014, 0.004],
      1.12,
      40,
    )
    return
  }
  ball(g, hair, 0, 0.034, -0.052, 0.147, 0.16, 0.115)
  ball(g, hair, 0, 0.147, -0.012, 0.122, 0.056, 0.109)
  for (let s of [-1, 1]) {
    ball(g, hair, s * 0.124, 0.046, -0.01, 0.028, 0.096, 0.086)
    sweep(
      g,
      dark,
      [
        [s * 0.134, -0.036, 0.038],
        [s * 0.141, 0.043, 0.056],
        [s * 0.11, 0.13, 0.075],
        [s * 0.09, 0.157, 0.041],
      ],
      [0.004, 0.014, 0.019, 0.001],
      0.68,
    )
    for (let j = 0; j < 3; j++) {
      let y = 0.112 - j * 0.032
      sweep(
        g,
        j === 1 ? hair : dark,
        [
          [s * 0.085, y + 0.05, 0.021],
          [s * 0.124, y + 0.021, 0.058],
          [s * 0.157, y, 0.032],
          [s * 0.179, y + 0.008, -0.01],
        ],
        [0.01, 0.027, 0.021, 0.001],
        1.35,
      )
    }
  }
  if (id === 'ruth') {
    for (let i = 0; i < 27; i++) {
      const a = i * 2.4
      ball(
        g,
        i % 3 ? hair : light,
        sin(a) * 0.136,
        0.035 + cos(a) * 0.142,
        -0.049 - 0.015 * sin(i),
        0.056,
        0.059,
        0.071,
      )
    }
  } else if (id === 'helen') {
    ball(g, hair, 0.013, 0.127, -0.147, 0.109, 0.108, 0.102)
    sweep(
      g,
      hair,
      [
        [-0.139, 0.098, 0.03],
        [-0.103, 0.142, 0.095],
        [0, 0.156, 0.119],
        [0.136, 0.112, 0.063],
      ],
      [0.004, 0.023, 0.019, 0.004],
    )
  }
  for (let i = 0; i < 4; i++) {
    let y = 0.16 + i * 0.013,
      z = 0.117 - i * 0.027
    const pts = [
      [0.083, y - 0.041, z - 0.055],
      [0.045, y + 0.007, z - 0.016],
      [-0.012, y + 0.016, z],
      [-0.083, y - 0.006, z - 0.019],
      [-0.144, y + 0.003, z - 0.063],
    ]
    sweep(g, i % 2 ? hair : dark, pts, [0.004, 0.021, 0.029, 0.02, 0.001], 1.15, 32)
    sweep(
      g,
      light,
      pts.map(([x, y, z]) => [x, y + 0.011, z + 0.021]),
      [0.001, 0.002, 0.003, 0.0015, 0.0001],
      0.7,
      26,
    )
  }
  if (id === 'dave' || id === 'martin')
    sweep(
      g,
      hair,
      [
        [0.077, 0.144, 0.059],
        [0.048, 0.167, 0.095],
        [0.014, 0.152, 0.113],
        [-0.012, 0.124, 0.119],
        [-0.037, 0.119, 0.117],
      ],
      [0.017, 0.022, 0.011, 0.005, 0.0004],
      0.9,
      30,
    )
}
export function face(head, id, skin, hair) {
  const nina = id === 'nina'
  const fem = ['ruth', 'helen', 'nina'].includes(id),
    fx = group(head)
  loft(
    fx,
    0xffffff,
    [
      [nina ? -0.171 : -0.185, 0.004, 0.004, 0.064],
      [nina ? -0.16 : -0.176, nina ? 0.052 : 0.057, 0.062, 0.058],
      [nina ? -0.134 : -0.145, 0.086, 0.104, 0.03],
      [-0.095, nina ? 0.115 : 0.108, 0.119, 0.014],
      [-0.05, 0.125, 0.13, 0.003],
      [0.005, 0.132, 0.125, 0],
      [0.048, 0.135, 0.134, 0],
      [0.106, 0.121, 0.121, 0],
      [0.15, 0.092, 0.087, 0],
      [0.18, 0.009, 0.01, 0],
    ],
    64,
    0.91,
    (x, y, z, front) => {
      const bell = (dx, dy, w, h) =>
        Math.exp(-((abs(x) - dx) ** 2 / w ** 2 + (y - dy) ** 2 / h ** 2)) * clamp(front * 2)
      let pink = 0.43 * bell(0.075, -0.055, 0.051, 0.038)
      let ao =
        1 -
        0.53 * bell(0.051, 0.011, 0.045, 0.029) -
        0.24 * bell(0.012, -0.084, 0.027, 0.022) -
        0.22 * bell(0.021, -0.115, 0.05, 0.021) -
        0.27 * smooth(y, 0.106, 0.164)
      return new T.Color(skin).lerp(new T.Color(0xec744e), pink).multiplyScalar(ao).toArray()
    },
  )
  const blush = new T.Color(skin).lerp(new T.Color(0xed7754), 0.33)
  for (const s of [-1, 1]) {
    const ear = group(fx, s * 0.131, -0.033, -0.001)
    ear.rotation.z = s * -0.28
    ball(ear, blush, 0, 0, 0, 0.033, 0.049, 0.02)
    ball(ear, new T.Color(skin).multiplyScalar(0.59), 0, 0, 0.008, 0.024, 0.038, 0.014)
    ball(ear, blush, -s * 0.005, -0.012, 0.013, 0.017, 0.022, 0.012)
    if (id === 'ruth' || id === 'helen') ball(ear, 0xffdf89, 0.001, -0.044, 0.008, 0.01)
  }
  const nose = group(fx, 0, -0.003, 0.121)
  nose.scale.set(fem ? 0.82 : 1, fem ? 0.79 : 1, fem ? 0.86 : 1)
  if (nina) nose.scale.set(0.75, 0.71, 0.74)
  loft(
    nose,
    0xffffff,
    [
      [-0.079, 0.004, 0.005, 0.031],
      [-0.073, 0.021, 0.023, 0.034],
      [-0.061, 0.029, 0.034, 0.034],
      [-0.046, 0.024, 0.029, 0.028],
      [-0.004, 0.014, 0.02, 0.012],
      [0.034, 0.014, 0.012, 0],
      [0.05, 0.004, 0.002, -0.002],
    ],
    40,
    1,
    (x, y, z) =>
      new T.Color(skin)
        .lerp(blush, smooth(-y, 0.005, 0.06))
        .multiplyScalar(0.75 + 0.25 * smooth(y, -0.078, -0.053))
        .toArray(),
  )
  for (let s of [-1, 1]) ball(nose, blush, s * 0.021, -0.059, 0.022, 0.011, 0.011, 0.014)
  if (!fem)
    for (let j = 0; j < 2; j++) {
      const y = 0.084 + j * 0.018
      sweep(
        fx,
        new T.Color(skin).multiplyScalar(0.67),
        [
          [-0.061, y + 0.001, 0.11],
          [-0.022, y - 0.004, 0.129 - j * 0.005],
          [0.025, y - 0.004, 0.129 - j * 0.005],
          [0.057, y, 0.11],
        ],
        [0.0001, 0.00095, 0.00093, 0.0001],
        0.7,
      )
    }
  const lip = group(head, 0, -0.104, 0.134),
    shade = new T.Color(skin).lerp(new T.Color(0x913e33), fem ? 0.62 : 0.31)
  const mouth = ball(lip, 0x421e19, 0, 0, 0.0005, 0.039, 0.003, 0.004),
    teeth = ball(lip, 0xfce5c9, 0, 0, 0.004, 0.03, 0.002, 0.001)
  const bottom = sweep(
    lip,
    shade,
    [
      [-0.046, 0, -0.01],
      [0, -0.005, 0.001],
      [0.046, 0.001, -0.01],
    ],
    [0.0004, 0.004, 0.0005],
    0.9,
    28,
  )
  const line = sweep(
    lip,
    0x582d23,
    [
      [-0.049, -0.003, -0.011],
      [0, -0.001, 0.003],
      [0.048, -0.002, -0.009],
    ],
    [0.00045, 0.002, 0.001],
    1,
    32,
  )
  if (id === 'martin')
    for (const s of [-1, 1])
      sweep(
        fx,
        hair,
        [
          [0, -0.084, 0.142],
          [s * 0.028, -0.09, 0.144],
          [s * 0.053, -0.106, 0.125],
        ],
        [0.008, 0.013, 0.004],
      )
  if (['martin', 'ruth', 'clerk'].includes(id)) {
    const metal = mat(0x4a3024, { metalness: 0.38, roughness: 0.39 })
    for (let s of [-1, 1]) {
      const lens = group(fx, 0.057 * s, -0.005, 0.151)
      lens.rotation.y = s * 0.24
      const f = (x) => Math.sign(x) * Math.pow(abs(x), 0.74)
      const pts = Array.from({ length: 41 }, (_, i) => [
        f(sin((i * PI) / 20)) * 0.05,
        f(cos((i * PI) / 20)) * 0.035,
        0,
      ])
      sweep(lens, metal, pts, 0.0033, 1, 46)
      rod(fx, metal, [s * 0.105, 0.006, 0.14], [s * 0.151, 0, 0.001], 0.0036)
    }
    sweep(
      fx,
      metal,
      [
        [-0.01, 0, 0.154],
        [0, 0.005, 0.16],
        [0.01, 0, 0.154],
      ],
      0.0035,
    )
  }
  haircut(fx, id, hair)
  batch(fx)
  const eyes = [-1, 1].map((s) => eye(head, s, hair, skin, fem, nina))
  if (nina) {
    lip.position.set(0, -0.096, 0.136)
    lip.scale.set(0.92, 1.24, 1)
    line.material = mat(0x77382f)
    bottom.material = mat(0xaf5947)
  }
  return (t, mood, blink, talk, gx, gy, shock, shy) => {
    const angry = smooth(mood, 1, 3) * (1 - shy),
      up = 0.12 + shock * 0.9 + shy * 0.52 - 0.44 * angry
    eyes.forEach((fn, i) =>
      fn(
        ((nina ? 0.827 : 0.73) - angry * 0.22 + shock * 0.32 + 0.04 * i + talk * 0.09 - 0.14 * shy) *
          (1 - blink),
        angry - 0.48 * shy,
        gx,
        gy,
        up + (i === 0 ? 0.3 * sin(t * 1.2) : 0),
        t,
      ),
    )
    let h = 0.0014 + talk * (0.012 + angry * 0.011) + shock * 0.003
    mouth.scale.y = h
    mouth.scale.x = 0.034 + 0.012 * talk
    teeth.position.y = h * 0.49
    teeth.visible = talk > 0.27
    teeth.scale.y = h * 0.22
    bottom.position.y = -h * 0.94
    line.position.y = h * 0.55
    lip.rotation.z = -0.058 + angry * 0.044 + 0.15 * shy
    lip.position.x = -0.004 - 0.006 * shy
  }
}
