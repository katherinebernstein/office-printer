// Steer before contact. Resolve any remaining overlap using the same set of
// positions for the whole cast, so update order cannot decide who walks through.
export function walk(actors, dt) {
  const gap = 0.72
  for (const a of actors) {
    a.dist = Math.hypot(a.goalX - a.x, a.goalZ - a.z)
  }
  const steps = Math.max(1, Math.ceil(dt * 50))
  for (let k = 0; k < steps; k++) {
    for (const a of actors) {
      let x = a.goalX - a.x,
        z = a.goalZ - a.z
      const dist = Math.hypot(x, z)
      a.dx = 0
      a.dz = 0
      if (dist < 0.002) continue
      x /= dist
      z /= dist
      let avoid = 0
      for (const b of actors) {
        if (b === a) continue
        const rx = b.x - a.x,
          rz = b.z - a.z
        const front = rx * x + rz * z
        if (front < 0.03 || front > Math.min(dist + 0.12, 1.28)) continue
        const lateral = rx * z - rz * x
        if (Math.abs(lateral) >= gap + 0.06) continue
        const offset =
          ((lateral < 0 ? -1 : 1) * (gap + 0.06 - Math.abs(lateral)) * 1.35) / Math.max(front, 0.34)
        if (Math.abs(offset) > Math.abs(avoid)) avoid = offset
      }
      const speed = Math.min(dist, (dt * (a.main ? 1.6 : 1.33)) / steps) / Math.hypot(1, avoid)
      a.dx = (x - z * avoid) * speed
      a.dz = (z + x * avoid) * speed
    }
    for (const a of actors) {
      a.x += a.dx
      a.z = Math.min(a.maxZ ?? -0.265, a.z + a.dz)
    }
    for (let pass = 0; pass < 5; pass++) {
      for (let i = 0; i < actors.length; i++)
        for (let j = i + 1; j < actors.length; j++) {
          const a = actors[i],
            b = actors[j],
            x = a.x - b.x,
            z = a.z - b.z,
            d = Math.hypot(x, z)
          if (d >= gap) continue
          const u = d ? x / d : 1,
            v = d ? z / d : 0
          const share = a.main ? 0.08 : b.main ? 0.92 : 0.5
          const push = gap - d
          a.x += u * push * share
          a.z = Math.min(a.maxZ ?? -0.265, a.z + v * push * share)
          b.x -= u * push * (1 - share)
          b.z = Math.min(b.maxZ ?? -0.265, b.z - v * push * (1 - share))
        }
    }
  }
}
