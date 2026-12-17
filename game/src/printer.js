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
  sign,
  rng,
  grain,
} from './kit.js'
import { trayY, drawerZ, faceDepth, pullHeight, pullDepth } from './tray.js'
import { PaperHandling, trayTop, sheetThickness, leadingEdge } from './paper.js'
import { jobs } from './shift.js'
const dark = 0x353337
function sheetArt(job, n, photo) {
  if (job === 'poster')
    return texture(384, 500, (c, w, h) => {
      const tw = photo.width / 3,
        th = photo.height / 6
      const col = (n - 1) % 3,
        row = 5 - Math.floor((n - 1) / 3)
      c.fillStyle = '#fffdf7'
      c.fillRect(0, 0, w, h)
      c.drawImage(photo, tw * col, th * row, tw, th, 8, 8, w - 16, h - 26)
      c.fillStyle = '#4d5356'
      c.font = 'bold 12px monospace'
      c.fillText('image001.jpg   /   ACTUAL SIZE', 8, h - 5)
      c.fillText(String(n).padStart(2, '0') + ' / 18', w - 64, h - 5)
    })
  return texture(768, 1000, (c, w, h) => {
    c.fillStyle = '#fffdf7'
    c.fillRect(0, 0, w, h)
    const ink = '#313737',
      teal = '#25635e'
    function type(text, x, y, size, color = ink, font = 'Arial', weight = 'bold') {
      c.fillStyle = color
      c.font = weight + ' ' + size + 'px ' + font
      c.fillText(text, x, y, 675)
    }
    function rect(x, y, w, h, tint = ink) {
      c.fillStyle = tint
      c.fillRect(x, y, w, h)
    }
    type('DOBBINS & PIKE', 38, 79, 45, teal)
    rect(39, 102, 678, 6, teal)
    if (job === 'door') {
      c.textAlign = 'center'
      type('MEETING IN', w / 2, 233, 100)
      type('PROGRESS', w / 2, 362, 107)
      rect(53, 452, 656, 9)
      type('PLEASE DO NOT DISTURB', w / 2, 713, 49)
    } else if (job === 'test') {
      type('COLOR TEST', 40, 230, 92)
      ;['#00a5d0', '#ed1680', '#f9dc34', '#212122'].forEach((s, i) => rect(48, 263 + i * 119, 642, 96, s))
    } else {
      if (job === 'cv') {
        rect(0, 0, w, h, '#fffdf7')
        type('NINA PATEL', 36, 100, 74, teal)
        type('CURRICULUM VITAE', 36, 192, 58)
        rect(38, 232, 682, 8)
        type('Senior Account Manager', 40, 323, 46)
        type('SKILLS    /    Discretion', 40, 441, 47)
      } else if (job === 'place' || job === 'repeat' || job === 'trick') {
        type(['HELEN WARD', 'G. WALLACE', 'S. BATES'][n - 1] || 'HELEN WARD', 36, 280, 92, ink, 'Georgia')
        return
      } else {
        type(jobs[job][3].toUpperCase(), 39, 220, 75)
        type(
          job === 'deadline'
            ? 'PAGE 6   /   FINAL'
            : job === 'wifi'
              ? 'Password   PaperJam7'
              : '04   /   TUESDAY',
          42,
          341,
          49,
        )
      }
      for (let j = 0; j < 16; j++) rect(43, 511 + j * 25, 392 + rng() * 256, 7, '#8f887e')
    }
  })
}
export class Copier {
  constructor(scene) {
    const cover = 0xdacfb7
    const g = (this.root = group(scene)),
      hard = group(g)
    const lip = grain(0xd8cdb3, 6, 12)
    // Shell, inset return path, paper stops and threaded rollers.
    box(hard, cover, 0, 0.581, 0.478, 0.973, 1.133, 0.862, 0.038)
    box(hard, dark, 0, 1.13, 0.31, 0.784, 0.112, 0.611, 0.031)
    box(hard, 0x484446, 0, 1.18, 0.326, 0.733, 0.048, 0.621, 0.023)
    for (let i = -11; i <= 11; i++) {
      box(hard, 0x36343a, i * 0.0314, 1.201, 0.315, 0.008, 0.016, 0.56, 0.004)
      box(hard, 0x534f4b, i * 0.0314 - 0.003, 1.21, 0.316, 0.002, 0.002, 0.548)
    }
    for (let s of [-1, 1]) {
      box(hard, lip, s * 0.446, 1.126, 0.378, 0.158, 0.151, 0.691, 0.027)
      box(hard, 0x6c6458, s * 0.422, 1.201, 0.425, 0.006, 0.003, 0.486)
      for (let j = 0; j < 12; j++)
        box(hard, 0x524a42, s * 0.468, 1.202, 0.209 + j * 0.013, 0.056, 0.002, 0.004)
      box(hard, 0x252427, s * 0.226, 1.215, 0.419, 0.145, 0.04, 0.089, 0.015)
      box(hard, 0x6b6661, s * 0.202, 1.233, 0.415, 0.081, 0.008, 0.059, 0.004)
    }
    this.rollers = []
    for (let x of [-0.104, 0.104]) {
      const roller = group(g, x, 1.207, 0.419)
      this.rollers.push(roller)
      cyl(roller, 0x231e1c, 0, 0, 0, 0.023, 0.072).rotation.z = PI / 2
      for (let k = 0; k < 12; k++) {
        let a = (k * PI) / 6
        box(roller, 0x5e5752, 0, sin(a) * 0.023, cos(a) * 0.023, 0.068, 0.003, 0.002)
      }
      batch(roller)
    }
    box(hard, lip, 0, 1.157, 0.693, 1.19, 0.182, 0.42, 0.038)
    box(hard, 0x4a4038, 0, 1.239, 0.533, 0.61, 0.026, 0.04, 0.008)
    box(hard, lip, 0, 1.246, 0.552, 0.713, 0.033, 0.119, 0.012)
    for (let j = 0; j < 13; j++) box(hard, 0x686258, -0.46 + j * 0.009, 1.25, 0.607, 0.003, 0.003, 0.099)
    const badge = sign(
      hard,
      'D&P   •   4F–02',
      -0.292,
      1.265,
      0.563,
      0.138,
      0.064,
      '#3d6975',
      '#eff2da',
      'bold',
      true,
    )
    badge.rotation.z = 0.023
    // Uneven badges, slotted vents and the manual keys on the front lip.
    const p = group(g, 0, 1.253, 0.683)
    for (let j = 0; j < 3; j++) {
      const x = j * 0.073 - 0.077
      box(p, 0x3b3936, x, 0, 0, 0.064, 0.009, 0.052, 0.004)
      box(p, j === 2 ? 0x55776d : 0x706b60, x, 0.007, 0, 0.058, 0.012, 0.045, 0.005)
      sign(p, ['II', '◇', '▶'][j], x, 0.0134, 0, 0.025, 0.027, null, '#f4f1de', 'normal', true)
    }
    for (let j = 0; j < 10; j++) box(p, 0x796d5e, 0.234 + j * 0.009, -0.001, 0, 0.003, 0.002, 0.058)
    box(p, 0x837568, -0.267, -0.001, 0, 0.164, 0.002, 0.05, 0.001)
    sign(p, 'LEASE  •  0472', -0.267, 0.001, 0, 0.15, 0.043, '#ab9c84', '#433e37', 'bold', true)
    this.keys = p
    batch(hard)
    this.lamp = ball(g, flat(0xbfeb64), 0.263, 1.266, 0.542, 0.009, 0.005, 0.009)
    this.paperMat = mat(0xe9e6de, { side: T.DoubleSide, roughness: 0.89 })
    this.paper = mesh(
      g,
      grid(12, 46, () => [0, 0, 0]),
      this.paperMat,
    )
    this.paper.frustumCulled = false
    this.paper.castShadow = true
    this.pile = group(g)
    this.layers = []
    for (let j = 0; j < 39; j++)
      this.layers.push(
        box(
          this.pile,
          j % 2 ? 0xc8c3b8 : 0xeeeae1,
          (rng() - 0.5) * 0.006,
          sheetThickness * j,
          rng() * 0.003,
          0.259,
          0.00095,
          0.35,
        ),
      )
    this.layers.forEach((layer) => (layer.rotation.y = (rng() - 0.5) * 0.028))
    this.output = plane(this.pile, this.paperMat.clone(), 0, 0, 0, 0.26, 0.35, true)
    this.output.castShadow = true
    this.reset()
    this.key = ''
    this.maps = new Map()
    this.smudge = shadow(g, 0, 1.215, 0.18, 0.29, 0.26, 0.64)
    this.drawers = []
    for (let i = 0; i < 3; i++) {
      const o = group(g, 0, trayY(i), drawerZ(0))
      box(o, cover, 0, 0, 0, 0.904, 0.257, faceDepth, 0.02)
      // Leave space between the handle and the face for curled fingers.
      for (const x of [-0.142, 0.142])
        box(o, 0x514c49, x, pullHeight, -(faceDepth + pullDepth) / 2, 0.035, 0.029, pullDepth + 0.004, 0.006)
      box(o, 0x544f4e, 0, pullHeight, -faceDepth / 2 - pullDepth, 0.332, 0.027, 0.024, 0.009)
      const label = sign(o, '0' + (i + 1), 0.353, 0.034, -0.041, 0.089, 0.053, '#696961', '#fff9de')
      label.rotation.y = PI
      box(o, 0xeee9d6, 0, 0, 0.236, 0.608, 0.158, 0.33)
      box(o, 0x676056, 0, -0.082, 0.25, 0.823, 0.044, 0.457)
      this.drawers.push(o)
      batch(o)
    }
  }
  collect(s) {
    this.handling.deposit(s)
    if (!this.handling.count) return
    this.output.material.map = this.paperMat.map
    this.output.material.needsUpdate = true
  }
  reset() {
    this.handling = new PaperHandling()
    this.pile.visible = false
  }
  update(s, t, tip, tray, pickup) {
    const id = s.id,
      page = Math.min(s.job.page, jobs[id][2]),
      key = id === 'poster' || id === 'place' ? id + page : id
    if (this.key !== key) {
      this.key = key
      if (!this.maps.has(key))
        this.maps.set(key, id === 'tomorrow' ? this.notice : sheetArt(id, page, this.photo))
      this.paperMat.map = this.maps.get(key)
      this.paperMat.alphaTest = id === 'tomorrow' ? 0.22 : 0
      this.paperMat.needsUpdate = true
    }
    this.keys.visible = ['title', 'default', 'removal'].includes(s.scene)
    this.root.position.y = 0
    this.lamp.material.color.set(
      s.fault !== -1 || s.mode === 'jam' ? 0xff6932 : s.mode === 'feed' ? 0xcaff52 : 0x88bf4e,
    )
    const p = s.progress
    this.rollers.forEach((o) => (o.rotation.x = p * 13))
    const a = this.paper.geometry.attributes,
      j = s.mode === 'jam',
      amount = j ? smooth(s.jamAge, 0, 0.35) : 0
    const { count: stack, h, center, angle } = pickup
    this.pile.visible = stack > 0
    if (stack) {
      this.layers.forEach((o, i) => (o.visible = i < stack - 1))
      this.output.position.y = h
      this.pile.position.set(...center)
      this.pile.rotation.x = angle
      if (s.scene === 'default' && this.output.material.map !== this.paperMat.map) {
        this.output.material.map = this.paperMat.map
        this.output.material.needsUpdate = true
      }
    }
    const landing = id === 'tomorrow' || j ? 0 : smooth(p, 0.85, 1)
    this.paper.visible = p > 0.004
    if (this.paper.visible) {
      for (let i = 0; i < a.position.count; i++) {
        let u = a.uv.getX(i),
          y = a.uv.getY(i),
          f = Math.max(0, p + y - 1),
          x = (u - 0.5) * 0.26
        const crease = amount * sin(f * 62) * 0.017
        const bend = 0.025 * sin(f * PI) + 0.007 * cos(4 * x * PI + 3 * t) * f + 0.023 * f * f
        a.position.setXYZ(
          i,
          x + amount * sin(f * 24) * 0.003,
          mix(1.236 + crease + bend, trayTop, landing) + sheetThickness * stack * Math.max(f, landing),
          (id === 'tomorrow'
            ? 0.374 - f * 0.244
            : mix(0.449 - 0.369 * f, leadingEdge + 0.35 * (1 - f), landing)) +
            amount * f * 0.106,
        )
      }
      a.position.needsUpdate = true
      this.paper.geometry.computeVertexNormals()
    }
    this.smudge.position.x = tip?.x || 0
    this.smudge.material.opacity = 0.63 * Math.max(s.reach, pickup.reach) * (1 - smooth(angle, 0, 0.5))
    this.drawers.forEach((o, i) => (o.position.z = drawerZ(i === tray.index ? tray.open : 0)))
  }
}
