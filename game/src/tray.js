// The player faces -Z. All distances are in metres, measured from the
// same moving drawer face for the printer mesh, the actor and the inset.
export const trayY = (i) => 0.906 - i * 0.274
export const faceDepth = 0.073
export const drawerZ = (open) => 0.054 - 0.293 * open
export const frontZ = (open) => drawerZ(open) - faceDepth / 2
export const pullHeight = 0.04
export const pullDepth = 0.047

const approach = (value, target, step) => value + Math.max(-step, Math.min(step, target - value))
export class TrayMotion {
  index = -1
  open = 0
  reach = 0
  update(s, dt) {
    // A new request can arrive before the last drawer is shut. Retract the
    // old one before moving the hand to the next handle.
    const requested =
      s.opening >= 0 && s.opening < 3 && (s.fault >= 0 || s.drawer > 0.01) && !s.transition && !s.departing
    const target = requested ? s.opening : -1
    if (this.index < 0) this.index = target
    const active = this.index >= 0 && this.index === target
    const drawing = active && (s.fault >= 0 || (s.mode !== 'feed' && !s.busy))
    const extension = drawing && this.reach === 1 ? s.drawer : 0
    this.open = approach(this.open, extension, dt * (extension < this.open ? 3.6 : 2.4))
    this.reach = approach(this.reach, drawing || this.open > 0 ? 1 : 0, dt * (drawing ? 2.5 : 4))
    if (!this.reach) this.index = -1
  }
  get bodyZ() {
    return frontZ(this.open) - 0.635
  }
  wrist(size) {
    return [0, trayY(this.index) + pullHeight + 0.044 * size, frontZ(this.open) - pullDepth - 0.119 * size]
  }
}
