import { T, PI, cos, sin, v, mix, clamp, smooth, group, loft, mesh, mat, ball, batch } from './kit.js'

// The palm faces down the local -Y axis. Each digit has one continuous surface
// running over both knuckles. The nail is a tint on the surface itself.
const sides = 16,
  rings = 22
const profile = [1.16, 1.05, 1.03, 0.98, 1, 0.94, 0.91, 0.94, 0.88, 0.84, 0.81, 0.58, 0.045]
export function hand(g, skin, side) {
  const palm = group(g),
    base = group(palm)
  palm.scale.setScalar(1.08)
  const pad = loft(
    base,
    skin,
    [
      [-0.018, 0.026, 0.022],
      [0.005, 0.031, 0.022],
      [0.029, 0.04, 0.024],
      [0.052, 0.046, 0.021],
      [0.067, 0.044, 0.015],
      [0.076, 0.035, 0.006],
      [0.077, 0.027, 0.002],
    ],
    30,
    0.8,
  )
  pad.rotation.x = PI / 2
  ball(base, skin, -side * 0.024, -0.009, 0.033, 0.022, 0.021, 0.034)
  batch(base)
  const color = new T.Color(skin)
  const nail = color.clone().lerp(new T.Color(0xffd8c1), 0.33)
  const geom = new T.BufferGeometry()
  const pos = new T.BufferAttribute(new Float32Array(5 * sides * (rings + 1) * 3), 3)
  const colors = [],
    indices = []
  for (let digit = 0; digit < 5; digit++) {
    for (let j = 0; j <= rings; j++) {
      const start = (digit * (rings + 1) + j) * sides
      for (let n = 0; n < sides; n++) {
        const u = (2 * PI * n) / sides
        const onNail = ((j / rings - 0.844) / 0.096) ** 2 + ((u - PI / 2) / 0.855) ** 2 < 1
        colors.push(...(onNail ? nail : color).toArray())
        if (j === rings) continue
        const a = start + n,
          b = start + ((n + 1) % sides)
        indices.push(a, b, a + sides, b, b + sides, a + sides)
      }
    }
  }
  geom.setAttribute('position', pos)
  geom.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geom.setIndex(indices)
  geom.boundingSphere = new T.Sphere(v(0, 0, 0.065), 0.116)
  mesh(palm, geom, mat(0xffffff, { vertexColors: true }))
  let lastCurl, lastPaper
  const axis = v(),
    across = v(),
    upper = v(),
    center = v()
  function grip(k, paper = 0) {
    const curl = clamp(k)
    if (lastCurl === curl && lastPaper === paper) return
    lastCurl = curl
    lastPaper = paper
    let vertex = 0
    for (let i = 0; i < 5; i++) {
      const thumb = i === 4
      const len = [0.082, 0.089, 0.083, 0.069, 0.084 + 0.024 * paper][i]
      const radius = [0.0114, 0.0116, 0.011, 0.0096, 0.014][i]
      const spread = (i - 1.5) * side * (0.072 - 0.045 * curl)
      if (thumb) center.set(-side * 0.028, -0.006, 0.02)
      else center.set(side * (i - 1.5) * 0.023, 0.001, 0.059 - 0.002 * Math.abs(i - 1))
      for (let j = 0; j <= rings; j++) {
        const u = j / rings
        if (thumb) {
          // Oppose the index finger without curling through the palm.
          const yaw = -side * mix(0.78, -0.35 - 0.52 * curl, smooth(u, 0, 1))
          const pitch = mix(0.53 + 0.23 * curl, 0.54, paper) - (0.49 + 0.43 * paper) * smooth(u, 0.42, 1)
          axis.set(sin(yaw) * cos(pitch), -sin(pitch), cos(yaw) * cos(pitch))
        } else {
          const base = 0.055 + 0.049 * i + 0.46 * curl
          const angle =
            base +
            (0.17 + 0.83 * curl) * smooth(u, 0.29, 0.55) +
            (0.075 + 0.48 * curl) * smooth(u, 0.61, 0.82)
          const pitch = mix(angle, 0.095 + 0.015 * i + 0.123 * smooth(u, 0.29, 0.72), paper)
          axis.set(sin(spread) * cos(pitch), -sin(pitch), cos(spread) * cos(pitch))
        }
        if (j) center.addScaledVector(axis, len / rings)
        across.set(axis.z, 0, -axis.x)
        if (!thumb) across.set(cos(spread), 0, -sin(spread))
        across.normalize()
        upper.crossVectors(axis, across)
        const t = u * (profile.length - 1),
          m = Math.min(profile.length - 2, Math.floor(t))
        const r = radius * mix(profile[m], profile[m + 1], t - m)
        for (let n = 0; n < sides; n++) {
          const a = (2 * PI * n) / sides,
            x = r * cos(a),
            y = r * sin(a)
          pos.setXYZ(
            vertex++,
            center.x + across.x * x + upper.x * y,
            center.y + across.y * x + upper.y * y,
            center.z + across.z * x + upper.z * y,
          )
        }
      }
    }
    pos.needsUpdate = true
    geom.computeVertexNormals()
  }
  grip(0)
  return { palm, grip }
}
