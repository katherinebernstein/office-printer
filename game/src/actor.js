import {
  T,
  PI,
  sin,
  cos,
  abs,
  clamp,
  smooth,
  damp,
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
} from './kit.js'
import { hand } from './hand.js'
import { face, styles } from './head.js'
function shape(g, points, c) {
  const geom = grid(1, 1, (a, b) => points[2 * b + a])
  return mesh(g, geom, mat(c, { side: T.DoubleSide }))
}

function makeMug(g) {
  const mug = group(g)
  let white = mat(0xf2e4c8, { roughness: 0.36 })
  cyl(mug, white, 0, 0, 0, 0.059, 0.134, 0.054, 52)
  cyl(mug, 0x462711, 0, 0.0673, 0, 0.054, 0.001, 0.054, 48)
  let rim = mesh(mug, new T.TorusGeometry(0.056, 0.003, 8, 44), white, 0, 0.067, 0)
  rim.rotation.x = PI / 2
  sweep(
    mug,
    white,
    [
      [0.041, 0.041, 0],
      [0.095, 0.047, 0],
      [0.108, 0.013, 0],
      [0.098, -0.028, 0],
      [0.047, -0.042, 0],
    ],
    0.009,
    0.96,
  )
  const sketch = texture(256, 256, (c) => {
    c.lineWidth = 5
    c.lineCap = 'round'
    c.strokeStyle = '#b34836'
    c.strokeRect(65, 109, 111, 98)
    const path = (pts, col) => {
      c.strokeStyle = col
      c.beginPath()
      for (let p of pts) c.lineTo(...p)
      c.stroke()
    }
    path(
      [
        [44, 109],
        [124, 40],
        [199, 111],
        [50, 108],
      ],
      '#b74c43',
    )
    c.strokeStyle = '#336375'
    c.strokeRect(83, 131, 29, 30)
    c.strokeRect(131, 156, 25, 50)
    c.fillStyle = '#ffd24c'
    c.beginPath()
    c.arc(202, 42, 23, 0, PI * 2)
    c.fill()
    for (let i = 0; i < 12; i++) {
      let x = cos((i * PI) / 6),
        y = sin((i * PI) / 6)
      path(
        [
          [202 + x * 30, 42 + y * 30],
          [202 + x * 38, 42 + y * 38],
        ],
        '#e79437',
      )
    }
    for (let j = 0; j < 10; j++)
      path(
        [
          [24 + j * 18, 207],
          [27 + j * 18, 188],
          [33 + j * 18, 214],
          [43 + j * 18, 201],
        ],
        '#78a05a',
      )
  })
  const art = mesh(
    mug,
    new T.CylinderGeometry(0.059, 0.056, 0.106, 48, 1, true, -0.9, 1.8),
    mat(0xffffff, { map: sketch, transparent: true, depthWrite: false }),
  )
  art.castShadow = false
  return mug
}
function arm(g, s, shirt, skin, short) {
  const top = group(g),
    fore = group(g)
  const handParts = hand(g, skin, s)
  const l = 0.32
  loft(
    top,
    shirt,
    [
      [-0.052, 0.004, 0.004],
      [-0.022, 0.072, 0.073],
      [0.035, 0.09, 0.09],
      [0.147, 0.079, 0.08],
      [0.224, 0.071, 0.071],
      [0.251, 0.076, 0.078],
      [0.262, 0.071, 0.071],
      [0.282, 0.078, 0.08],
      [0.312, 0.071, 0.073],
      [0.346, 0.036, 0.036],
      [0.35, 0.003, 0.003],
    ],
    28,
  )
  cyl(top, new T.Color(shirt).multiplyScalar(0.81), 0, 0.28, 0, 0.08, 0.023, 0.079)
  if (short) top.scale.y = 0.87
  ball(fore, skin, 0, -0.005, 0, 0.058, 0.055, 0.055)
  loft(
    fore,
    skin,
    [
      [-0.045, 0.018, 0.017],
      [0, 0.057, 0.054],
      [0.073, 0.053, 0.053],
      [0.175, 0.044, 0.042],
      [0.267, 0.034, 0.031],
      [0.304, 0.029, 0.026],
      [0.32, 0.008, 0.008],
    ],
    24,
  )
  if (s === 1) {
    cyl(fore, 0x594036, 0, 0.218, 0, 0.044, 0.032)
    ball(fore, 0xa79d83, 0.031, 0.22, 0.015, 0.012, 0.026, 0.025)
    ball(fore, 0x32383b, 0.037, 0.221, 0.015, 0.008, 0.022, 0.022)
  }
  batch(top)
  batch(fore)
  const up = v(0, 1, 0)
  function aim(o, a, b) {
    let d = b.clone().sub(a)
    o.position.copy(a)
    o.scale.y = d.length() / (o === top ? 0.32 : 0.303)
    o.quaternion.setFromUnitVectors(up, d.normalize())
  }
  return (shoulder, wrist, grip, pitch, yaw, roll, paper = 0) => {
    const diff = wrist.clone().sub(shoulder),
      len = diff.length(),
      dir = diff.clone().normalize()
    const pole = v(s * 0.42, -1, -0.55)
    pole.addScaledVector(dir, -dir.dot(pole)).normalize()
    const dist = (len * len + l * l - 0.29 * 0.29) / (2 * len)
    const elbow = shoulder
      .clone()
      .addScaledVector(dir, dist)
      .addScaledVector(pole, Math.sqrt(Math.max(0, l * l - dist * dist)))
    aim(top, shoulder, elbow)
    aim(fore, elbow, wrist)
    handParts.palm.position.copy(wrist)
    handParts.palm.rotation.set(pitch, yaw, roll, 'YXZ')
    handParts.grip(grip, paper)
    return handParts.palm
  }
}
function cardigan(cr, skin, fabric) {
  // Leave room for the chin when Nina turns toward the coffee machine.
  // Both the neckline and the fabric follow the slope of her shoulders.
  loft(
    cr,
    skin,
    [
      [0.396, 0.054, 0.043, 0.088],
      [0.44, 0.088, 0.072, 0.07],
      [0.487, 0.084, 0.069, 0.047],
      [0.522, 0.065, 0.065, 0.032],
      [0.591, 0.061, 0.065, 0.028],
      [0.623, 0.079, 0.082, 0.033],
    ],
    40,
  )
  const ivory = 0xfff0dc
  const trim = new T.Color(fabric).multiplyScalar(0.76)
  const seam = new T.Color(fabric).multiplyScalar(1.42)
  function edge(u) {
    const x = u * 2 - 1
    return [x * 0.097, 0.382 + 0.069 * x * x, 0.157 - 0.038 * x * x]
  }
  const inset = grid(36, 14, (u, t) => {
    const [x, y, z] = edge(u)
    return [x * (0.09 + 0.91 * t), 0.104 + t * (y - 0.104), 0.141 + t * (z - 0.141) + 0.011 * sin(t * PI)]
  })
  mesh(cr, inset, mat(ivory, { side: T.DoubleSide }))
  sweep(
    cr,
    0xe1cfb2,
    Array.from({ length: 15 }, (_, i) => edge(i / 14)),
    0.004,
    1,
    32,
  )
  for (const s of [-1, 1]) {
    const edgeLine = [
      [s * 0.009, 0.015, 0.13],
      [s * 0.018, 0.132, 0.145],
      [s * 0.067, 0.31, 0.152],
      [s * 0.103, 0.426, 0.134],
      [s * 0.087, 0.481, 0.103],
      [s * 0.073, 0.51, 0.034],
    ]
    sweep(cr, trim, edgeLine, [0.014, 0.014, 0.015, 0.016, 0.014, 0.009], 0.54, 36)
    sweep(
      cr,
      seam,
      edgeLine.map(([x, y, z]) => [x + s * 0.008, y, z + 0.006]),
      0.0014,
      1,
      36,
    )
  }
  for (let i = 0; i < 4; i++) {
    const y = 0.038 + i * 0.067,
      x = 0.012 + i * i * 0.0035,
      z = 0.144 + i * 0.004
    ball(cr, 0xc69658, x, y, z, 0.009, 0.009, 0.005)
    for (const s of [-1, 1]) ball(cr, 0x6a492a, x + 0.0026 * s, y, z + 0.0047, 0.0013)
  }
  const brass = 0xefba6d
  sweep(
    cr,
    brass,
    [
      [-0.073, 0.493, 0.069],
      [-0.057, 0.46, 0.127],
      [0, 0.413, 0.148],
      [0.057, 0.46, 0.127],
      [0.073, 0.493, 0.069],
    ],
    0.0016,
    1,
    32,
  )
  ball(cr, brass, 0, 0.407, 0.153, 0.007, 0.009, 0.004)
}
function outfit(g, id, shirt, skin, trousers, tie) {
  const fem = ['ruth', 'nina', 'helen'].includes(id)
  const cr = group(g),
    fabric = shirt,
    light = fem ? 0xf5e6d2 : new T.Color(shirt).multiplyScalar(1.16)
  loft(
    cr,
    fabric,
    [
      [-0.027, 0.133, 0.102],
      [0.015, 0.18, 0.127],
      [0.07, 0.186, 0.136],
      [0.192, 0.171, 0.125],
      [0.317, 0.202, 0.147],
      [0.417, id === 'nina' ? 0.218 : 0.23, 0.13],
      [0.467, id === 'nina' ? 0.155 : 0.201, 0.105],
      [0.51, id === 'nina' ? 0.075 : 0.089, id === 'nina' ? 0.065 : 0.085],
      [0.523, 0.018, 0.01],
    ],
    38,
    0.88,
  )
  const seam = new T.Color(fabric).multiplyScalar(0.82)
  if (id === 'nina') {
    cardigan(cr, skin, fabric)
    batch(cr)
    return
  }
  sweep(
    cr,
    seam,
    [
      [0.101, 0.325, 0.14],
      [0.102, 0.245, 0.14],
      [0.149, 0.248, 0.107],
      [0.174, 0.311, 0.09],
    ],
    0.002,
  )
  sweep(
    cr,
    light,
    [
      [0.084, 0.33, 0.135],
      [0.14, 0.326, 0.118],
      [0.168, 0.324, 0.095],
    ],
    0.004,
  )
  cyl(cr, skin, 0, 0.525, 0, 0.071, 0.163, 0.082)
  for (let s of [-1, 1]) {
    if (!fem)
      shape(
        cr,
        [
          [s * 0.01, 0.443, 0.147],
          [s * 0.078, 0.346, 0.164],
          [s * 0.07, 0.534, 0.061],
          [s * 0.147, 0.469, 0.101],
        ],
        light,
      )
    if (!fem) ball(cr, 0xf8ead9, s * 0.078, 0.365, 0.16, 0.0055)
    if (fem) {
      // One continuous lapel on each side of a contrasting blouse.
      shape(
        cr,
        [
          [s * 0.004, 0.206, 0.149],
          [s * 0.024, 0.222, 0.149],
          [s * 0.088, 0.47, 0.142],
          [s * 0.138, 0.436, 0.132],
        ],
        seam,
      )
      shape(
        cr,
        [
          [s * 0.054, 0.396, 0.16],
          [s * 0.12, 0.389, 0.154],
          [s * 0.077, 0.492, 0.121],
          [s * 0.102, 0.46, 0.126],
        ],
        light,
      )
    }
  }
  if (fem) {
    shape(
      cr,
      [
        [-0.001, 0.21, 0.146],
        [0.001, 0.21, 0.146],
        [-0.084, 0.48, 0.16],
        [0.084, 0.48, 0.16],
      ],
      light,
    )
    for (let j = 0; j < 3; j++) ball(cr, 0xe6c194, 0, 0.193 - j * 0.061, 0.136, 0.007)
    if (id === 'helen') {
      // Space beads by distance along the blouse. The thread disappears under each collar tip.
      const strand = [
        [-0.071, 0.437, 0.131],
        [-0.057, 0.397, 0.157],
        [-0.038, 0.356, 0.16],
        [0, 0.338, 0.159],
        [0.038, 0.356, 0.16],
        [0.057, 0.397, 0.157],
        [0.071, 0.437, 0.131],
      ]
      sweep(cr, 0xc4a579, strand, 0.0016, 1, 34)
      const thread = new T.CatmullRomCurve3(
        strand.map((p) => v(...p)),
        false,
        'catmullrom',
        0.42,
      )
      const pearl = mat(0xfff0d8, { roughness: 0.36 })
      for (const p of thread.getSpacedPoints(20)) ball(cr, pearl, p.x, p.y, p.z, 0.0066)
      sweep(
        cr,
        0x213c52,
        [
          [-0.081, 0.478, 0.117],
          [-0.04, 0.329, 0.164],
          [0.005, 0.215, 0.144],
          [0.058, 0.345, 0.165],
          [0.084, 0.48, 0.12],
        ],
        0.004,
      )
      box(cr, 0x283942, 0.007, 0.17, 0.154, 0.082, 0.101, 0.009, 0.005)
      box(cr, 0xf8eee0, 0.007, 0.17, 0.16, 0.076, 0.079, 0.003)
      box(cr, 0x647f94, -0.008, 0.179, 0.163, 0.03, 0.035, 0.002)
      box(cr, 0xbe5136, 0.007, 0.15, 0.163, 0.058, 0.006, 0.002)
    }
  } else if (id === 'martin') {
    cyl(cr, 0x7227b2, 0.116, 0.32, 0.136, 0.007, 0.093)
    box(cr, 0x9e60d6, 0.116, 0.35, 0.144, 0.008, 0.031, 0.012)
    for (let i = 0; i < 4; i++) ball(cr, 0xf2dfc2, 0, 0.399 - i * 0.081, 0.148, 0.005)
  } else {
    const stripe = texture(128, 256, (c) => {
      c.fillStyle = '#' + new T.Color(tie).getHexString()
      c.fillRect(0, 0, 128, 256)
      for (let i = -2; i < 5; i++)
        for (let j of [0, 7]) {
          c.lineWidth = j ? 2 : 4
          c.strokeStyle = '#c69750'
          c.beginPath()
          c.moveTo(0, i * 80 + j)
          c.lineTo(128, i * 80 + j - 76)
          c.stroke()
        }
    })
    const tm = mat(0xffffff, { map: stripe, side: T.DoubleSide })
    const geo = grid(10, 38, (u, t) => {
      let y = 0.012 + t * 0.39
      return [
        (u - 0.5) * (0.094 - 0.056 * t) * Math.min(1, 0.01 + t * 8) + 0.009 * sin(t * 6),
        y,
        0.162 + 0.024 * sin(t * 2.9) - 0.005 * (2 * u - 1) ** 2,
      ]
    })
    mesh(cr, geo, tm)
    loft(
      cr,
      tie,
      [
        [0.388, 0.019, 0.018, 0.161],
        [0.429, 0.036, 0.028, 0.149],
        [0.448, 0.032, 0.023, 0.145],
      ],
      18,
      0.76,
    )
  }
  batch(cr)
}
export class Actor {
  constructor(scene, id) {
    this.id = id
    this.moving = 0
    const [shirt, hair, skin, trousers, tie] = styles[id]
    const root = (this.root = group(scene)),
      torso = (this.torso = group(root, 0, 0.989, 0))
    this.head = group(
      torso,
      0,
      id === 'nina' ? 0.698 : id === 'helen' ? 0.666 : 0.61,
      id === 'nina' ? 0.047 : 0.065,
    )
    const scale = { ruth: 1.06, nina: 0.93, helen: 0.97, martin: 0.98 }[id] || 1
    this.head.scale.set(scale, id === 'ruth' ? 0.92 : scale, scale)
    this.face = face(this.head, id, skin, hair)
    outfit(torso, id, shirt, skin, trousers, tie)
    this.legs = []
    if (id === 'ruth')
      loft(
        root,
        0x403a40,
        [
          [0.485, 0.172, 0.12],
          [0.763, 0.19, 0.136],
          [0.933, 0.192, 0.14],
        ],
        22,
      )
    if (id === 'martin') {
      const badge = group(torso, -0.113, 0.303, 0.157)
      badge.rotation.set(-0.1, -0.32, 0.038)
      const ink = texture(512, 344, (c) => {
        c.fillStyle = '#fffdf0'
        c.fillRect(0, 0, 512, 344)
        c.fillStyle = '#174580'
        c.fillRect(0, 0, 512, 207)
        c.fillStyle = 'white'
        c.font = 'bold 196px Arial'
        c.textAlign = 'center'
        c.fillText('IT', 256, 175)
        c.fillStyle = '#1f2a3e'
        c.font = 'bold 97px Arial'
        c.fillText('MARTIN', 256, 308)
      })
      box(badge, 0x213451, 0, 0, 0, 0.148, 0.102, 0.009, 0.005)
      plane(badge, mat(0xffffff, { map: ink }), 0, 0, 0.005, 0.141, 0.095)
      box(badge, 0xb3b6ae, 0, 0.057, 0, 0.037, 0.023, 0.009, 0.002)
    }
    const base = group(root)
    loft(
      base,
      trousers,
      [
        [0.777, 0.16, 0.1],
        [0.85, 0.185, 0.129],
        [1.02, 0.18, 0.126],
      ],
      24,
    )
    cyl(base, 0x563a2a, 0, 0.995, 0, 0.184, 0.045).scale.z = 0.73
    box(base, 0xa68c6e, 0, 0.996, 0.138, 0.064, 0.043, 0.012, 0.004)
    batch(base)
    for (const s of [-1, 1]) {
      const leg = group(root, s * 0.097, 0.86, 0)
      loft(
        leg,
        trousers,
        [
          [-0.788, 0.083, 0.074],
          [-0.749, 0.074, 0.083],
          [-0.48, 0.072, 0.079],
          [-0.393, 0.078, 0.083, 0.025],
          [-0.07, 0.088, 0.112],
          [0.033, 0.087, 0.094],
        ],
        24,
      )
      ball(leg, 0x483128, 0, -0.791, 0.04, 0.088, 0.066, 0.157)
      box(leg, 0x37251d, 0, -0.836, 0.04, 0.165, 0.038, 0.297, 0.019)
      batch(leg)
      this.legs.push(leg)
    }
    this.left = arm(root, 1, shirt, skin, id === 'martin')
    this.right = arm(root, -1, shirt, skin, id === 'martin')
    this.mug = id === 'dave' ? makeMug(root) : null
    this.shadow = shadow(scene, 0, 0.006, 0, 1.5, 0.82, 0.53)
    this.phase = Object.keys(styles).indexOf(id) * 1.83
    this.size = { dave: 1, ruth: 0.933, nina: 0.957, helen: 0.98, martin: 1.012, clerk: 0.965 }[id]
    root.scale.setScalar(this.size)
  }
  pose(time, a) {
    const { root, torso, head, phase, size } = this
    const {
      x = 0.33,
      z = -0.349,
      rot = -0.14,
      reach = 0,
      walk = 0,
      shock = 0,
      mood = 0,
      talk = 0,
      shy = 0,
      side = 0,
      grip = 0,
      look = 0,
      down = 0,
      sip = 0,
      setting = 0,
      checking = 0,
      pull = 0,
      trayIndex = 0,
      paper = 0,
      bend = 0,
    } = a
    const t = time + phase
    // Follow the sheet back with the shoulders as it leaves the tray.
    const drawingBack = paper * (a.withdraw || 0)
    const leanReach = reach * (1 - drawingBack)
    const leanAside = drawingBack * (0.04 + 0.17 * smooth(0.239 - x, 0, 0.13))
    const lean = mix(
      0.056 + 0.161 * leanReach + 0.08 * shy + 0.24 * down - 0.11 * shock,
      0.3 + 0.17 * trayIndex,
      pull,
    )
    const nina = this.id === 'nina'
    const breath = sin(t * 2.74) * 0.004
    const stride = sin(t * 8.2) * walk
    const drop = mix(down * 0.25, [0.09, 0.21, 0.36][Math.max(0, trayIndex)], pull)
    root.position.set(x, -drop + abs(stride) * 0.03, z)
    root.rotation.y = rot
    this.shadow.position.set(x, 0.006, z)
    this.legs.forEach((o, i) => {
      o.rotation.x = (i ? 1 : -1) * stride * 0.43
    })
    torso.position.set(0.009 * sin(t * 1.98) - 0.019 * reach, 0.99 + breath, 0.016 + reach * 0.029)
    torso.rotation.set(
      lean,
      -0.085 * reach + 0.07 * side,
      0.02 * sin(t * 1.1) + 0.073 * leanReach - 0.043 * shock - leanAside,
    )
    head.rotation.set(
      0.035 +
        look * 0.055 +
        0.01 * reach -
        0.09 * shock +
        0.096 * shy +
        0.024 * sin(t * 1.58) -
        sip * 0.22 +
        talk * 0.023 -
        (nina ? 0.042 + 0.13 * down : 0),
      -0.105 + 0.034 * sin(t * 0.94) + side * 0.66 - 0.085 * reach + 0.08 * shock,
      -0.045 - 0.123 * reach - 0.112 * shock - 0.14 * shy + 0.029 * sin(t * 1.33) + (nina ? 0.07 * side : 0),
    )
    const p = (t + 1.06) % (3.83 + 0.21 * phase)
    const blink = Math.max(0, 1 - abs(p - 0.105) / 0.1)
    this.face(
      t,
      mood,
      smooth(blink, 0, 0.8),
      talk,
      clamp(side * 1.8 - 0.37 + 0.15 * sin(t * 0.97), -1, 1),
      -0.26 - 0.33 * look + 0.57 * shock + 0.22 * side,
      shock,
      shy,
    )
    const shoulder = (s) =>
      v(s * 0.209, 0.411, 0)
        .applyEuler(torso.rotation)
        .add(torso.position)
    const local = (p) =>
      p
        .sub(root.position)
        .applyAxisAngle(v(0, 1, 0), -rot)
        .divideScalar(size)
    const idle = v(-0.266 - 0.024 * sin(t), 0.918 + breath, 0.083 - 0.18 * stride)
    idle.lerp(v(-0.213, 1.21 + breath, 0.3), 0.21 + shock * 0.5)
    const target = local(v(...(a.target || [-0.12, 1.322, 0.04])))
    const wrist = idle.lerp(target, reach)
    this.right(
      shoulder(-1),
      wrist,
      mix(grip + 0.2 * (1 - reach), 0.96, pull),
      mix(mix(1.09 * (1 - reach) + 0.13 * reach - 0.24 * shock, bend, paper), 0.03, pull),
      mix(0.32 + 0.18 * reach, -rot, Math.max(pull, paper)),
      mix(-0.21 - 1.39 * (1 - reach) - checking * 2.2, 0, Math.max(pull, paper)),
      paper,
    )
    this.tip = wrist
      .clone()
      .add(v(0.056, -0.024, 0.107))
      .multiplyScalar(size)
      .applyAxisAngle(v(0, 1, 0), rot)
      .add(root.position)
    if (this.mug) {
      const m = this.mug
      m.position.set(0.219 - 0.204 * sip + 0.046 * reach, 1.239 + 0.212 * sip + breath, 0.341 + 0.051 * sip)
      m.position.lerp(local(v(0.427, 1.269, 0.15)), setting * (1 - pull))
      m.rotation.set(-sip * 0.69, -0.16, 0)
      const lw = m.position.clone().add(v(0.11, 0.005, -0.094))
      this.left(shoulder(1), lw.lerp(v(0.29, 0.97, 0.11), smooth(setting, 0.88, 1)), 0.91, 0.16, -0.08, -1.56)
    } else {
      const carry = a.carry || 0
      this.carryHand = this.left(
        shoulder(1),
        v(0.247, 0.985 + 0.048 * sin(t * 0.68), 0.15 + stride * 0.2)
          .lerp(v(0.221, 1.294 + breath, 0.345), carry)
          .lerp(a.push ? local(v(...a.push)) : v(), a.push ? reach : 0),
        0.38,
        0.68 - carry * 0.56,
        -0.59 - carry * 0.28,
        1.53 + carry * 1.5,
      )
    }
  }
  show(on) {
    this.root.visible = this.shadow.visible = on
  }
}
