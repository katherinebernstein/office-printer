// The pile and the wrist share a contact point on the leading edge.
// Distances are in metres. Time is the simulation clock, so pausing freezes both.
export const trayTop = 1.22
export const leadingEdge = 0.028
export const sheetThickness = 0.00088
function ease(t, a, b) {
  const v = Math.max(0, Math.min(1, (t - a) / (b - a)))
  return v * v * (3 - 2 * v)
}
export class PaperHandling {
  count = 0
  owner = null
  elapsed = -1
  deposit(s) {
    // Tomorrow's adhesive label has its own path from tray to standee.
    if (s.scene === 'tomorrow') return
    const batch = s.id === 'poster' || s.job.qty > 2
    this.count = batch ? Math.min(40, this.count + 1) : 1
    this.owner = s.person
    this.elapsed = batch && (s.job.left > 1 || s.job.copy < s.job.qty) ? -1 : 0
  }
  update(s, dt) {
    if (!this.count) return
    if (this.elapsed < 0) {
      if (s.transition || s.departing || s.person !== this.owner) this.elapsed = 0
      else return
    }
    this.elapsed += dt
    if (this.elapsed >= 1.48) {
      this.count = 0
      this.owner = null
      this.elapsed = -1
    }
  }
  pose(s) {
    const count = s.scene === 'default' ? Math.min(40, s.printed) : this.count
    const h = sheetThickness * Math.max(0, count - 1)
    const age = this.elapsed
    const lift = ease(age, 0.1, 0.71)
    const down = ease(age, 0.78, 1.32)
    const angle = 0.55 * lift + 0.91 * ease(age, 0.69, 1.1)
    const x = -0.095 - 0.167 * ease(age, 0.1, 0.6)
    const y = trayTop + h + 0.22 * lift + 0.055 * Math.sin(lift * Math.PI) - 0.49 * down
    const z = leadingEdge + 0.012 - 0.18 * lift - 0.076 * down
    const c = Math.cos(angle),
      d = Math.sin(angle)
    const center = [x + 0.095, y - h * c - 0.163 * d, z - h * d + 0.163 * c]
    // On a long run keep a finger at the side of the stack, ready to
    // square each sheet. Only grip and lift once the last one lands.
    const guide = (count > 0 || s.scene === 'poster') && age < 0
    const progress = s.progress
    const settle = guide ? 1 - ease(progress, 0.55, 1) : 1 - ease(progress, 0.65, 1)
    const offset = age >= 0 ? 0 : settle
    const contact = [
      x - (guide ? 0.032 : 0.008) * offset,
      y + (guide ? 0.004 : 0.054) * offset + 0.009 * Math.sin(Math.PI * progress) * offset,
      z + (guide ? 0.025 : 0.065) * offset,
    ]
    const bend = angle + 0.085 * offset
    const reach =
      age >= 0
        ? 1 - ease(age, 1.16, 1.48)
        : count
          ? 1
          : s.scene === 'poster'
            ? ease(progress, 0, 0.6)
            : ease(progress, 0.37, 0.65)
    return { count, h, angle, center, contact, bend, reach, withdraw: ease(age, 0.1, 0.4) }
  }
}
// Offset from the wrist to the index fingertip, in the hand's local frame.
export function paperWrist({ contact: [x, y, z], bend }, size) {
  const c = Math.cos(bend),
    d = Math.sin(bend)
  return [x - 0.035 * size, y + (0.0205 * c + 0.13 * d) * size, z + (0.0205 * d - 0.13 * c) * size]
}
