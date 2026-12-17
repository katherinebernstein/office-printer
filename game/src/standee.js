import { T, group, flat, texture, plane, smooth, v } from './kit.js'

// Millimetres on the shipping carton, measured from the top left of Ruth’s printout.
// The same illustration is tiled across the 18 sheets, before the tape and Post-it.
const W = 760,
  H = 1900
const outline = [
  [8, 798],
  [24, 575],
  [62, 486],
  [150, 433],
  [221, 413],
  [204, 352],
  [146, 313],
  [135, 237],
  [150, 212],
  [153, 116],
  [177, 70],
  [238, 24],
  [311, 5],
  [418, 2],
  [510, 15],
  [572, 46],
  [604, 88],
  [619, 138],
  [616, 207],
  [637, 237],
  [625, 302],
  [596, 339],
  [564, 353],
  [540, 413],
  [654, 458],
  [712, 511],
  [741, 574],
  [758, 810],
  [696, 1019],
  [648, 1061],
  [619, 1047],
  [614, 1752],
  [680, 1810],
  [678, 1896],
  [394, 1896],
  [376, 1242],
  [353, 1896],
  [68, 1896],
  [66, 1820],
  [144, 1758],
  [140, 1043],
  [87, 1050],
  [41, 1010],
]
const ink = '#302632',
  paper = '#fff9e6',
  green = '#8fb796',
  skin = '#b86b49',
  beard = '#433039'
function trace() {
  const p = new Path2D()
  for (const [x, y] of outline) p.lineTo(x, y)
  p.closePath()
  return p
}

function print(c) {
  c.lineCap = 'round'
  c.lineJoin = 'round'
  const shape = (d, color, weight = 8, stroke = ink) => {
    const path = new Path2D(d)
    if (color) {
      c.fillStyle = color
      c.fill(path)
    }
    if (weight) {
      c.lineWidth = weight
      c.strokeStyle = stroke
      c.stroke(path)
    }
  }
  const oval = (x, y, w, h, col, line = 0) => {
    c.beginPath()
    c.ellipse(x, y, w, h, 0, 0, Math.PI * 2)
    c.fillStyle = col
    c.fill()
    if (line) {
      c.strokeStyle = ink
      c.lineWidth = line
      c.stroke()
    }
  }
  // Oversized shoes, two trouser creases and one long strip of packing tape.
  shape(
    'M185 1720 L317 1724 L317 1860 H106 V1830 L186 1780 Z M443 1720 L572 1720 L576 1770 L641 1825 L640 1860 H435 Z',
    beard,
  )
  shape('M177 887 H580 V1730 L429 1742 L380 1134 L314 1742 L181 1739Z', '#566074')
  shape('M239 1120 L251 1707 M512 1146 L506 1710', null, 6)
  for (const i of [-1, 1]) {
    c.save()
    if (i === 1) {
      c.translate(W, 0)
      c.scale(-1, 1)
    }
    shape('M69 674 L85 965 Q90 1028 144 999 L194 932 L167 687Z', skin)
    shape('M141 530 L184 820 H62 L79 582Z', green)
    shape('M53 741 L178 755 L172 815 L54 797Z', '#bed3ad')
    c.restore()
  }
  shape('M255 446 Q105 476 92 569 L156 604 L180 890 L574 890 L605 601 L666 559 Q640 476 491 439Z', green)
  shape('M538 498 L602 535 L574 887 L517 885Z', '#68907a', 0)
  shape('M164 601 L187 884 H568 L601 604 M383 528 L383 884', null, 6)
  shape('M182 875 H572 V924 H184Z', beard)
  shape('M343 877 H416 V921 H343Z', '#d7bc80')
  for (let y = 573; y < 845; y += 84) oval(397, y, 7, 7, paper, 3)
  shape('M244 405 L377 495 L304 572 L198 465Z M502 401 L377 495 L444 569 L558 457Z', '#c3dcb4')
  shape('M453 615 V745 Q516 796 572 742 L583 612Z', '#87a688')
  shape('M502 640 L518 541 L540 544 L523 642Z', '#994993', 5)
  // Name badge with a bent clip. Kept on the same side as the live actor’s.
  c.save()
  c.translate(239, 658)
  c.rotate(-0.078)
  shape('M-103 -77 H103 V77 H-103Z', '#183652', 6)
  c.fillStyle = paper
  c.fillRect(-97, 9, 194, 62)
  c.textAlign = 'center'
  c.font = 'bold 74px Arial'
  c.fillText('IT', 0, -4)
  c.fillStyle = ink
  c.font = 'bold 44px Arial'
  c.fillText('MARTIN', 0, 55, 183)
  shape('M-21 -99 H21 V-68 H-21Z', '#bac1b1', 4)
  c.restore()

  // The office newsletter version of Martin. Heavy marker lines, flat spot colors.
  shape('M242 241 Q153 196 178 282 Q183 318 234 322 M529 228 Q604 200 589 275 Q587 311 523 318', skin, 10)
  shape('M209 270 Q184 243 196 281 M549 272 Q574 231 570 277', null, 6)
  shape('M202 184 Q189 59 370 63 Q575 52 564 198 L541 332 Q523 450 383 457 Q240 448 222 339Z', skin, 11)
  shape('M227 168 Q236 97 310 90 L295 179 L263 328 L218 270Z', '#d28356', 0)
  shape(
    'M208 241 Q158 183 205 121 Q191 93 236 86 Q235 55 275 65 Q302 26 337 49 Q365 18 405 43 Q435 24 470 53 Q516 38 530 76 Q582 79 573 133 Q598 159 553 232 L538 161 Q525 132 509 124 Q467 140 445 113 Q407 136 375 119 Q338 139 310 119 Q276 146 249 134 L228 180Z',
    beard,
    11,
  )
  shape(
    'M223 141 Q209 97 261 96 M279 89 Q291 57 320 77 M343 76 Q364 51 394 70 M464 80 Q497 62 507 98 M549 136 L560 187 M211 168 L214 200',
    null,
    10,
    '#8b7070',
  )
  shape(
    'M218 262 L253 322 Q275 357 318 366 L378 351 L450 366 Q502 346 544 260 L538 344 Q509 466 381 467 Q258 465 225 336Z',
    beard,
    9,
  )
  shape('M284 387 Q376 413 464 381 Q403 447 346 429Z', '#784940', 0)
  shape('M313 385 L439 393', null, 10)
  shape('M303 435 L320 440 M457 434 L474 424', null, 5, '#988380')
  // A deeply unconvinced stare through a pair of enormous square frames.
  shape('M244 181 Q288 153 338 184 M415 162 Q472 141 511 169', null, 17)
  shape('M199 224 L236 231 M532 224 L563 217 M365 236 Q383 222 402 237', null, 16)
  for (const [x, y] of [
    [298, 253],
    [467, 247],
  ]) {
    c.save()
    c.translate(x, y)
    shape('M-68 -47 Q-7 -60 67 -47 Q80 14 52 42 Q-4 64 -53 38 Q-75 26 -68 -47Z', paper, 15)
    oval(-2, 6, 13, 19, ink)
    oval(-6, 0, 4, 5, '#fff')
    shape('M-57 -25 L-36 -37 M-49 -12 L-14 -34', null, 6, '#c3dddc')
    c.restore()
  }
  shape('M377 253 L348 312 Q363 334 404 314', skin, 9)
  shape('M381 341 Q341 312 286 372 Q324 376 380 356 Q435 368 466 357 Q429 316 381 341Z', ink, 6)
  // Screen-tone dots printed only in the shadows.
  c.fillStyle = '#3b203942'
  for (let y = 0; y < 160; y += 9)
    for (let x = 0; x < 96; x += 9) {
      c.beginPath()
      c.arc(496 + x + (y % 2) * 4, 710 + y, 2.3, 0, Math.PI * 2)
      c.fill()
    }
}

function tape(c, x, y, angle, w, h) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.beginPath()
  c.moveTo(0, 0)
  c.lineTo(w, 0)
  for (let i = 0; i <= 8; i++) c.lineTo(w + 3 * (i % 2), (h * i) / 8)
  for (let i = 8; i >= 0; i--) c.lineTo(3 * (i % 2), (h * i) / 8)
  c.closePath()
  c.fillStyle = '#f6dda6c4'
  c.fill()
  c.strokeStyle = '#70442660'
  c.lineWidth = 1.6
  c.stroke()
  c.fillStyle = '#fff9db94'
  c.fillRect(3, 3, w - 8, 4)
  c.restore()
}
function assembled(c) {
  const edge = trace()
  c.clip(edge)
  // A roughly scissor-cut margin, with the raw fluting showing around the print.
  for (const [width, color] of [
    [43, '#916442'],
    [37, '#c99459'],
    [25, '#e8b980'],
    [7, '#875238'],
  ]) {
    c.lineWidth = width
    c.strokeStyle = color
    c.stroke(edge)
  }
  c.setLineDash([1, 6])
  c.strokeStyle = '#77472772'
  c.lineWidth = 32
  c.stroke(edge)
  c.setLineDash([])
  for (let row = 1; row < 6; row++) {
    let y = (H * row) / 6
    c.fillStyle = '#38262a44'
    c.fillRect(0, y, W, 3)
    c.fillStyle = '#fff9ed7d'
    c.fillRect(0, y - 2, W, 2)
  }
  tape(c, 135, 305, 0.05, 113, 43)
  tape(c, 535, 320, -0.25, 104, 39)
  tape(c, 229, 45, -0.22, 100, 35)
  tape(c, 40, 618, 0.28, 85, 41)
  tape(c, 534, 850, -0.26, 121, 35)
  tape(c, 136, 1270, -0.19, 120, 36)
  tape(c, 450, 1570, 0.1, 123, 38)
}
function memo(c) {
  c.scale(2, 2)
  c.translate(20, 25)
  c.beginPath()
  c.moveTo(0, 0)
  c.lineTo(312, 0)
  c.lineTo(312, 163)
  c.lineTo(276, 201)
  c.lineTo(0, 201)
  c.closePath()
  const paper = c.createLinearGradient(0, 0, 12, 200)
  paper.addColorStop(0, '#ffcf52')
  paper.addColorStop(0.25, '#fff080')
  paper.addColorStop(1, '#ffe265')
  c.shadowColor = '#26170fb8'
  c.shadowOffsetY = 12
  c.shadowOffsetX = 7
  c.shadowBlur = 10
  c.fillStyle = paper
  c.fill()
  c.shadowColor = 'transparent'
  c.beginPath()
  c.moveTo(276, 201)
  c.lineTo(275, 160)
  c.lineTo(312, 163)
  c.fillStyle = '#e7af47'
  c.fill()
  c.fillStyle = '#302332'
  c.textAlign = 'center'
  c.font = '48px patrick-hand, Arial'
  c.fillText('DO NOT MOVE', 154, 77, 278)
  c.font = '66px patrick-hand, Arial'
  c.fillText('MARTIN', 155, 149, 258)
  c.strokeStyle = '#b93621'
  c.lineWidth = 5
  c.beginPath()
  c.moveTo(57, 164)
  c.quadraticCurveTo(142, 155, 255, 162)
  c.stroke()
  tape(c, 93, -14, 0.05, 135, 35)
}

export function standee(scene) {
  const root = group(scene)
  const map = texture(W * 2, H * 2, (c) => {
    c.scale(2, 2)
    c.fillStyle = paper
    c.fillRect(0, 0, W, H)
    print(c)
  })
  const poster = document.createElement('canvas')
  poster.width = W
  poster.height = H
  poster.getContext('2d').drawImage(map.image, 0, 0, W, H)
  assembled(map.image.getContext('2d'))
  const contour = new T.Shape(outline.map(([x, y]) => new T.Vector2(x - W / 2, H - y)))
  const board = new T.ExtrudeGeometry(contour, { depth: 28, bevelEnabled: false })
  const { position, uv } = board.attributes
  const [caps, sides] = board.groups
  for (let i = 0; i < caps.count; i++) uv.setXY(i, position.getX(i) / W + 0.5, position.getY(i) / H)
  // Fit a corrugated cross-section to each edge of the polygon.
  for (let i = sides.start; i < position.count; i += 6) {
    const x = position.getX(i),
      y = position.getY(i)
    for (let j = i; j < i + 6; j++)
      uv.setXY(j, Math.hypot(position.getX(j) - x, position.getY(j) - y) / 22, position.getZ(j) / 28)
  }
  const flute = texture(64, 64, (c) => {
    c.fillStyle = '#714325'
    c.fillRect(0, 0, 64, 64)
    c.strokeStyle = '#efc18c'
    c.lineWidth = 6
    c.beginPath()
    c.moveTo(0, 32)
    c.bezierCurveTo(16, -45, 48, 109, 64, 32)
    c.stroke()
    c.fillStyle = '#d6a76d'
    c.fillRect(0, 0, 64, 9)
    c.fillRect(0, 55, 64, 9)
  })
  flute.wrapS = T.RepeatWrapping
  const body = new T.Mesh(board, [flat(0xffffff, { map }), flat(0xffffff, { map: flute })])
  body.scale.setScalar(0.001)
  body.castShadow = true
  root.add(body)
  const note = plane(
    root,
    flat(0xffffff, { map: texture(704, 488, memo), alphaTest: 0.25 }),
    0.141,
    1.265,
    0.032,
    0.352,
    0.244,
  )
  note.rotation.z = -0.09
  const crease = group(root)
  for (const [offset, color] of [
    [0, 0x897762],
    [0.006, 0xffeed9],
  ])
    plane(crease, flat(color), 0, offset, 0.029, 0.185, 0.006)
  crease.rotation.z = -0.16
  // The notice crosses the same space as Dave’s hand. At the end it is fixed
  // to the board in local coordinates, even as the camera turns.
  const onShirt = note.position.clone(),
    taped = note.quaternion.clone()
  const onTray = new T.Quaternion().setFromEuler(new T.Euler(-Math.PI / 2, 0, 0))
  function label(s) {
    note.visible = s.transition === 'report' && !!s.printed
    if (!note.visible) return null
    const f = 1 - smooth(s.busy, 4.05, 5)
    const arc = Math.sin(Math.PI * f)
    const depart = root.worldToLocal(v(0, 1.262 + 0.215 * arc, 0.237))
    note.position.copy(depart).lerp(onShirt, f)
    note.quaternion
      .copy(root.quaternion)
      .invert()
      .multiply(onTray)
      .slerp(taped, smooth(f, 0, 0.84))
    note.scale.set(0.74 + 0.26 * f, 1, 1)
    return note.localToWorld(v(0.13, 0.043, 0.042)).toArray()
  }
  return { root, poster, crease, label, notice: note.material.map }
}
