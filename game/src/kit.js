import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
export { T }
export const PI = Math.PI,
  sin = Math.sin,
  cos = Math.cos,
  abs = Math.abs,
  pow = Math.pow,
  v = (...args) => new T.Vector3(...args),
  mix = (x, y, a) => x + (y - x) * a,
  clamp = (x, min = 0, max = 1) => Math.max(min, Math.min(max, x)),
  smooth = (x, a = 0, b = 1) => {
    let u = clamp((x - a) / (b - a))
    return u * u * (3 - 2 * u)
  },
  damp = (a, b, k, dt) => mix(a, b, 1 - Math.exp(-k * dt))
let seed = 108
export const rng = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
export function group(g, x = 0, y = 0, z = 0) {
  const o = new T.Group()
  g?.add(o)
  o.position.set(x, y, z)
  return o
}
const mats = new Map()
export function mat(c, props) {
  if (c?.isMaterial) return c
  if (!props && mats.has(c)) return mats.get(c)
  const m = new T.MeshStandardMaterial({ color: c, roughness: 0.76, ...props })
  if (!props) mats.set(c, m)
  return m
}
export function flat(color, props = {}) {
  return new T.MeshBasicMaterial({ color, ...props })
}
export function mesh(g, geom, c, x = 0, y = 0, z = 0) {
  const o = new T.Mesh(geom, mat(c))
  g.add(o)
  o.position.set(x, y, z)
  o.castShadow = o.receiveShadow = !o.material.isMeshBasicMaterial
  return o
}
const unit = new T.BoxGeometry(),
  sphere = new T.SphereGeometry(1, 28, 18),
  lowball = new T.SphereGeometry(1, 14, 10)
export function box(g, c, x, y, z, w, h, d, r = 0) {
  const o = mesh(g, r ? new RoundedBoxGeometry(w, h, d, 2, r) : unit, c, x, y, z)
  if (!r) o.scale.set(w, h, d)
  return o
}
export function ball(g, c, x, y, z, w, h = w, d = w, low = false) {
  const o = mesh(g, low ? lowball : sphere, c, x, y, z)
  o.scale.set(w, h, d)
  return o
}
export function cyl(g, c, x, y, z, r, h, b = r, n = 32) {
  return mesh(g, new T.CylinderGeometry(r, b, h, n), c, x, y, z)
}
export function rod(g, c, a, b, r, s = r, n = 14) {
  const u = new T.Vector3(...a),
    end = v(...b),
    diff = end.clone().sub(u),
    mid = u.lerp(end, 0.5)
  const o = cyl(g, c, ...mid, s, diff.length(), r, n)
  o.quaternion.setFromUnitVectors(v(0, 1, 0), diff.normalize())
  return o
}
export function texture(w, h, paint, srgb = true) {
  const cn = document.createElement('canvas')
  cn.width = w
  cn.height = h
  const ctx = cn.getContext('2d')
  paint(ctx, w, h)
  const t = new T.CanvasTexture(cn)
  if (srgb) t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 4
  return t
}
export function plane(g, c, x, y, z, w, h, lay = false) {
  const o = mesh(g, new T.PlaneGeometry(w, h), c, x, y, z)
  if (lay) o.rotation.x = -PI / 2
  o.castShadow = false
  return o
}
export function sign(g, label, x, y, z, w, h, bg = '#ece2c8', ink = '#383632', weight = 'bold', lay = false) {
  const t = texture(512, 128, (ctx) => {
    if (bg) {
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, 512, 128)
    }
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = weight + ' 83px Arial'
    ctx.fillStyle = ink
    ctx.fillText(label, 256, 68, 467)
  })
  return plane(g, mat(0xffffff, { map: t, transparent: !bg, roughness: 0.8 }), x, y, z, w, h, lay)
}
const shade = texture(128, 128, (ctx, w, h) => {
  let grad = ctx.createRadialGradient(64, 64, 1, 64, 64, 64)
  grad.addColorStop(0, '#ffffff')
  grad.addColorStop(0.5, '#ffffff73')
  grad.addColorStop(1, '#ffffff00')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, w, h)
})
export function shadow(g, x, y, z, w, d, a = 0.46) {
  let o = plane(
    g,
    flat(0x291a14, { transparent: true, opacity: a, depthWrite: false, map: shade }),
    x,
    y,
    z,
    w,
    d,
    true,
  )
  o.receiveShadow = false
  return o
}
// Join static pieces once, keeping independent moving parts out of the batches.
export function batch(root, cast = true) {
  root.updateWorldMatrix(true, true)
  const inv = root.matrixWorld.clone().invert(),
    sets = new Map(),
    remove = []
  root.traverse((o) => {
    if (
      !o.isMesh ||
      o.material.transparent ||
      o.material.map ||
      o.material.side !== T.FrontSide ||
      o.material.vertexColors ||
      o.material.isMeshBasicMaterial
    )
      return
    const m = o.material,
      key = m.roughness + '-' + m.metalness
    if (!sets.has(key)) sets.set(key, [])
    const a = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()
    a.applyMatrix4(new T.Matrix4().multiplyMatrices(inv, o.matrixWorld))
    const colors = new Float32Array(a.attributes.position.count * 3)
    for (let j = 0; j < colors.length; j += 3) m.color.toArray(colors, j)
    a.setAttribute('color', new T.BufferAttribute(colors, 3))
    sets.get(key).push([a, m])
    remove.push(o)
  })
  remove.forEach((o) => o.removeFromParent())
  for (const arr of sets.values()) {
    const m = arr[0][1].clone()
    m.color.set(0xffffff)
    m.vertexColors = true
    const o = mesh(root, mergeGeometries(arr.map(([a]) => a)), m)
    o.castShadow = cast
    arr.forEach(([a]) => a.dispose())
  }
}
export function grid(nx, ny, fn, colors = false) {
  const p = [],
    u = [],
    indices = [],
    tints = []
  for (let j = 0; j <= ny; j++)
    for (let i = 0; i <= nx; i++) {
      const a = i / nx,
        b = j / ny,
        pt = fn(a, b)
      p.push(pt[0], pt[1], pt[2])
      u.push(a, b)
      if (colors) tints.push(...pt[3])
      if (j < ny && i < nx) {
        let k = j * (nx + 1) + i
        indices.push(k, k + 1, k + nx + 1, k + 1, k + nx + 2, k + nx + 1)
      }
    }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(u, 2))
  if (colors) geo.setAttribute('color', new T.Float32BufferAttribute(tints, 3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}
// Rings are [height, half width, depth, forward offset, side offset].
export function loft(g, c, rings, n = 36, power = 1, paint = null) {
  const pts = rings.map(([y, w, d, z = 0, x = 0]) => [y, w, d, z, x])
  const signed = (q) => Math.sign(q) * Math.abs(q) ** power
  function sample(a, b) {
    let h = b * (pts.length - 1),
      i = Math.min(pts.length - 2, Math.floor(h)),
      t = h - i
    let [y, w, d, z, x] = pts[i].map((k, j) =>
      catmull(t, pts[Math.max(0, i - 1)][j], k, pts[i + 1][j], pts[Math.min(pts.length - 1, i + 2)][j]),
    )
    let u = PI * 2 * (a - 0.5),
      s = signed(sin(u)),
      p = signed(cos(u))
    let point = [x + w * s, y, z + d * p]
    if (paint) point.push(paint(...point, p))
    return point
  }
  const geo = grid(n, (pts.length - 1) * 3, sample, !!paint)
  return mesh(g, geo, paint ? mat(c, { vertexColors: true }) : c)
}
// A tapered sweep. Elliptical locks, brows, folds and fingers use the same basis.
export function sweep(g, c, pts, r = 0.01, aspect = 1, steps = 18, sides = 9, axis = [0, 0, 1]) {
  const curve = new T.CatmullRomCurve3(
    pts.map((p) => v(...p)),
    false,
    'catmullrom',
    0.42,
  )
  const rad = Array.isArray(r) ? r : [r, r]
  let p, n, b, rr
  const geo = grid(sides, steps, (u, t) => {
    if (u === 0) {
      p = curve.getPoint(t)
      const tangent = curve.getTangent(t)
      n = v(...axis).cross(tangent)
      if (n.length() < 0.001) n = v(1, 0, 0).cross(tangent)
      n.normalize()
      b = tangent.clone().cross(n).normalize()
      const f = t * (rad.length - 1),
        i = Math.min(rad.length - 2, Math.floor(f))
      rr = mix(rad[i], rad[i + 1], f - i)
    }
    return p
      .clone()
      .addScaledVector(n, rr * cos(u * PI * 2))
      .addScaledVector(b, aspect * rr * sin(u * PI * 2))
      .toArray()
  })
  return mesh(g, geo, c)
}
export function grain(base, freq = 8, amp = 18) {
  const t = texture(256, 256, (ctx, w, h) => {
    const data = ctx.createImageData(w, h)
    for (let i = 0; i < data.data.length; i += 4) {
      const l = 247 - rng() * amp
      data.data[i] = data.data[i + 1] = data.data[i + 2] = l
      data.data[i + 3] = 255
    }
    ctx.putImageData(data, 0, 0)
  })
  t.wrapS = t.wrapT = T.RepeatWrapping
  t.repeat.set(freq, freq)
  return mat(base, { map: t })
}
function catmull(t, a, b, c, d) {
  return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)))
}
