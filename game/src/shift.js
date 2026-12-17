import { patience, respond } from './reactions.js'
// The simulation has no dependency on WebGL or the audio clock.
export const jobs = {
  door: ['Dave', 'Door sign.docx', 1, 'Meeting in progress'],
  place: ['Ruth', 'Places.pdf', 3, 'Helen Ward'],
  cv: ['Nina', 'N Patel – CV.pdf', 1, 'Discretion'],
  pack: ['Dave', 'Board pack.pdf', 5, 'Quarterly figures'],
  wifi: ['Ruth', 'Guest Wi-Fi.pdf', 1, 'Guest Wi-Fi'],
  agenda: ['Helen', 'Agenda revised.pdf', 1, 'Revised agenda'],
  deadline: ['Dave', 'Page 6 – rent.pdf', 1, 'Revised rent'],
  test: ['Martin', 'Test page', 1, 'Color alignment'],
  repeat: ['Ruth', 'Places.pdf', 1, 'Helen Ward'],
  trick: ['Ruth', 'Places.pdf', 1, 'Helen Ward'],
  poster: ['Ruth', 'image001.jpg', 18, 'Actual size'],
  tomorrow: ['Dave', 'Keep here.docx', 1, 'Do not move Martin'],
  default: ['Dave', 'Handbook.pdf', 186, 'Staff handbook'],
}
// Timed print queue for the promotion epilogue. No playable jobs remain here.
export const promotion = [
  { at: 5.1, floor: 3, department: 'Sales', copies: 8 },
  { at: 6.25, floor: 4, department: 'Accounts', copies: 9 },
  { at: 7.2, floor: 5, department: 'HR', copies: 6 },
]
export const promotionCopies = promotion.reduce((sum, job) => sum + job.copies, 0)
export const extraPages = jobs.default[2] * promotionCopies
export const promotionAt = 3.35
export const chapters = {
  door: [0, 60, 'The first inch', 'Dave needs a sign for the boardroom door.'],
  place: [60, 120, 'Heavy stock', 'Ruth knows exactly how to fix you.'],
  cv: [180, 120, 'Strictly confidential', 'Nina wants one copy of her résumé. Her boss is making coffee.'],
  rush: [300, 120, 'The board pack', 'Three people. One output tray. Select a job on the display.'],
  deadline: [455, 25, 'Just the last page', 'Dave can leave without page six. Keep him interested.'],
  test: [480, 20, 'IT inspection', 'Martin’s here. Two faults and he’ll replace you.'],
  repeat: [500, 20, 'Same settings', 'Ruth tries the same file with Martin watching.'],
  trick: [520, 22, 'A second opinion', 'Martin is walking away. Ruth has one more job.'],
  poster: [550, 40, 'Actual size', 'Ruth has borrowed scissors and a shipping carton.'],
  tomorrow: [0, 45, 'Wednesday', 'Feed the final page to label cardboard Martin.'],
  removal: [565, 7.9, 'Out of service', 'Martin is wheeling you out.'],
  default: [600, 12.5, 'Default printer', 'You now serve floors 3, 4 and 5.'],
  report: [0, 0, 'Service report', ''],
}
export const results = {
  reliable: ['The reliable one', 'You fooled IT. Facilities made you the default printer for three floors.'],
  replaced: [
    'Replacement',
    'Martin confirmed two faults and wheeled you out. Your name has been removed from the print menu.',
  ],
  permanent: [
    'Permanent IT support',
    'You only behaved when Martin watched. Ruth built a life-size cardboard Martin. The real one went to the dentist.',
  ],
}
export const discoveries = {
  late: 'Keep Dave reaching for page 6 until the meeting starts',
  teach: 'Pause for three taps, then resume so Nina learns the trick',
  safe: 'Finish Martin’s IT check with fewer than two faults',
  miss: 'Use Take back when the display says “In reach”',
  cyan: 'Choose Replace cyan during a black-and-white job',
  trays: 'Request all three paper trays from the same person',
  secret: 'Give Nina one copy before Helen comes over',
  exposed: 'Ding to call Helen over while Nina’s résumé prints',
  forty: 'Print 40 résumés. Try Door C when Nina reaches for Cancel.',
  crossed: 'Switch to Guest Wi-Fi after the first board pack page',
  please: 'Ding three times on Helen’s agenda to get a “please”',
  proof: 'Claim cyan is empty, then print Martin’s color test',
  tape: 'Steal Ruth’s card when Martin looks away. Print it when he’s back.',
  fold: 'Press Jam when a sheet is in reach',
}
export const faults = [
  'Load Letter · Tray 1',
  'Load Letter · Tray 2',
  'Load Letter · Tray 3',
  'Replace cyan',
  '49.04 · Close door C',
]
const blank = () => ({
  sheets: 0,
  misses: 0,
  jams: 0,
  late: false,
  apology: false,
  fedUp: [],
  walkouts: 0,
  note: '',
  failed: 0,
  ending: '',
  found: [],
  sign: false,
  cv: 0,
  posterFold: false,
  twisted: 0,
  days: 1,
})
const next = {
  door: 'place',
  place: 'cv',
  cv: 'rush',
  rush: 'deadline',
  deadline: 'test',
  test: 'repeat',
  repeat: 'trick',
  trick: 'default',
  poster: 'tomorrow',
}
const cap = (n, a, b) => Math.min(b, Math.max(a, n))
const stageJob = (id) => ({ id, left: jobs[id][2], page: 1, qty: 1, copy: 1, temper: patience() })
export class Shift {
  constructor(emit = () => {}) {
    this.emit = emit
    this.stats = blank()
    this.time = 0
    this.scene = 'title'
    this.queue = [stageJob('door')]
    this.index = 0
    this.mode = 'idle'
    this.progress = 0.84
    this.fault = -1
    this.mood = 0
    this.age = 0
    this.busy = 0
    this.remaining = 0
    this.timers = []
    this.resetAct()
  }
  get job() {
    return this.queue[this.index]
  }
  get id() {
    return this.job.id
  }
  get person() {
    return jobs[this.id][0].toLowerCase()
  }
  get inspection() {
    return ['test', 'repeat', 'trick'].includes(this.scene)
  }
  get ending() {
    return ['tomorrow', 'removal', 'default'].includes(this.scene)
  }
  // Fade the picture and sound together. Leave the last 1.5 seconds completely black.
  get blackout() {
    if (this.scene === 'report' && this.stats.ending === 'replaced') return 1
    if (this.scene !== 'removal') return 0
    const t = cap((3.5 - this.remaining) / 2, 0, 1)
    return t * t * (3 - 2 * t)
  }
  get now() {
    const a = chapters[this.scene]
    return a ? Math.floor(a[0] + a[1] - this.remaining) : 0
  }
  get clock() {
    let t = 8 * 3600 + 52 * 60 + this.now
    return (
      Math.floor(t / 3600) +
      ':' +
      String(Math.floor(t / 60) % 60).padStart(2, '0') +
      ':' +
      String(t % 60).padStart(2, '0')
    )
  }
  get looking() {
    return this.inspection && (this.scene !== 'trick' || this.age < 2.4 || this.watch > 0 || this.retest)
  }
  get canSteal() {
    return ['feed', 'hold'].includes(this.mode) && this.progress > 0.025 && !this.busy && this.fault < 0
  }
  get status() {
    if (this.scene === 'title') return 'Ready'
    if (this.fault >= 0) return faults[this.fault]
    if (this.transition === 'removal') return 'Out of service'
    if (this.scene === 'tomorrow' && this.transition && this.printed && this.busy < 3.25)
      return 'Notice posted'
    if (this.transition === 'test' && this.stats.late) return 'Meeting started'
    if (this.busy) return this.transition ? (this.printed ? 'Job complete' : 'Job closed') : 'Collecting'
    if (this.mode === 'jam')
      return this.progress > 0.67
        ? 'Jam · exit slot'
        : this.progress > 0.34
          ? 'Jam · side door'
          : 'Jam · pickup'
    if (this.mode === 'back') return 'Reversing'
    if (this.mode === 'feed') return this.progress > 0.68 ? 'In reach' : 'Printing'
    if (this.mode === 'hold') return 'On hold'
    if (this.retest) return 'Retest requested'
    if (this.scene === 'trick') return this.looking ? 'Martin watching' : 'Martin away'
    return 'Ready'
  }
  event(type, value, data) {
    this.emit({ type, value, data })
  }
  sound(id, volume, pan) {
    this.event('fx', id, { volume, pan })
  }
  say(id, delay = 0) {
    if (delay) this.after(delay, () => this.say(id))
    else this.event('say', id)
  }
  after(t, f) {
    this.timers.push({ at: this.age + t, f })
  }
  found(id) {
    if (!this.stats.found.includes(id)) {
      this.stats.found.push(id)
      this.event('found', id)
    }
  }
  resetAct() {
    Object.assign(this, {
      transition: null,
      switchTo: null,
      miss: 0,
      shock: 0,
      look: 0,
      tap: 0,
      grip: 0,
      reach: 0,
      shy: false,
      setting: 0,
      wait: 0,
      dings: 0,
      chime: 0,
      departing: false,
      idleTime: 0,
      pulls: 0,
      faultAge: 0,
      drawer: 0,
      opened: 0,
      opening: -1,
      taps: 0,
      stalled: false,
      attempts: 0,
      watch: 0,
      retake: 0,
      handOff: 0,
      curious: false,
      seen: false,
      ritual: 0,
      warning: false,
      helentime: 0,
      offToDoor: false,
      leftRoom: false,
      attracted: false,
      cvCancel: 0,
      timerSet: false,
      fast: false,
      steals: 0,
      believed: false,
      retest: false,
      claimed: false,
      jamAge: 0,
      willLeave: 0,
      reaction: 0,
      skew: 0,
      witnessed: false,
      called: false,
      quick: false,
      printed: 0,
    })
  }
  start(scene = 'door', snapshot) {
    this.stats = { ...blank(), ...structuredClone(snapshot) }
    this.time = 0
    this.enter(scene)
  }
  enter(scene) {
    this.resetAct()
    Object.assign(this, {
      scene,
      age: 0,
      mood: 0,
      remaining: chapters[scene][1],
      index: 0,
      busy: 0,
      mode: 'idle',
      fault: -1,
      progress: 0,
      timers: [],
    })
    this.queue = (
      scene === 'rush'
        ? ['pack', 'wifi', 'agenda']
        : [scene === 'report' ? 'door' : scene === 'removal' ? 'test' : scene]
    ).map(stageJob)
    this.endingWait = 0
    this.event('chapter', scene, structuredClone(this.stats))
    if (scene === 'report') return
    if (scene === 'removal') {
      this.after(1.82, () => this.sound('tape', 0.36))
      this.after(2.75, () => this.sound('trolley', 0.4, -0.52))
      return
    }
    this.sound('keyboard', 0.35, -0.63)
    if (scene === 'door') {
      this.sound('wake', 0.24)
      this.intro('dave-sign', 0.7)
    }
    if (scene === 'place') {
      this.sound('footsteps', 0.31, -0.54)
      this.intro('ruth-intro', 0.7)
    }
    if (scene === 'cv') {
      this.sound('teaspoon', 0.17, 0.78)
      this.intro('nina-01', 0.68)
    }
    if (scene === 'rush') {
      this.intro('helen-02', 0.68)
      this.sound('door', 0.33)
    }
    if (scene === 'deadline') {
      this.intro('dave-01', 0.68)
      this.sound('desk-phone', 0.08, -0.66)
    }
    if (scene === 'test') {
      this.sound('trolley', 0.19, 0.88)
      this.intro('martin-01', 0.68)
    }
    if (scene === 'repeat') {
      this.intro('martin-04', 0.39)
    }
    if (scene === 'trick') {
      this.intro('ruth-05', 0.15)
      this.sound('footsteps', 0.4, 0.28)
    }
    if (scene === 'poster') {
      this.sound('tape', 0.28)
      this.job.qty = 1
    }
    if (scene === 'tomorrow') {
      this.sound('startup', 0.39)
      this.say('dave-07', 1.56)
    }
    if (scene === 'default') {
      this.sound('done', 0.35)
      this.job.qty = promotionCopies
      this.after(promotionAt, () => this.sound('startup', 0.36))
      for (const job of promotion) this.after(job.at, () => this.sound('done', 0.34, (job.floor - 4) * 0.4))
    }
  }
  endIn(delay, to = next[this.scene]) {
    this.transition = to
    this.busy = delay
    this.mode = 'idle'
    this.progress = 0
    this.fault = -1
  }
  changeJob(index) {
    if (this.busy || index < 0 || index >= this.queue.length || this.mode === 'jam' || this.fault >= 0) return
    if (this.mode !== 'idle') {
      this.switchTo = index
      return
    }
    if (this.index !== index && this.id === 'agenda') this.event('say', 'helen-switch', 'reaction')
    this.index = index
    this.mood = Math.min(4, this.job.temper.level)
    this.idleTime = 0
    this.setting = 0
    this.shy = false
    this.wait = 0
    this.dings = 0
    this.stalled = false
    this.sound('keyboard', 0.1)
  }
  get canLeave() {
    return ['door', 'place', 'cv', 'rush'].includes(this.scene) && !this.transition && !this.departing
  }
  giveUp() {
    if (!this.canLeave) return
    this.departing = true
    if (this.scene === 'door' && this.job.temper.steals < 3) this.event('say', 'dave-quit', 'reaction')
    if (this.scene === 'rush' && this.queue.length > 1) {
      this.mode = 'idle'
      this.busy = 1.65
      this.progress = 0
      this.fault = -1
      this.switchTo = null
    } else this.endIn(1.85)
  }
  action(key, val = 0) {
    if (['report', 'title', 'removal'].includes(this.scene) || this.transition || this.departing) return
    if (this.scene === 'default') {
      if (key === 'review') this.enter('report')
      return
    }
    this.idleTime = 0
    const current = this.job,
      p = current.temper
    if (key === 'leave') {
      this.giveUp()
      return
    }

    if (key === 'sleep') {
      if (this.scene === 'deadline' || this.inspection || this.ending) return
      this.resolveTime()
      return
    }
    if (key === 'ding') {
      if (this.chime > 0) return
      this.sound('done', 0.44)
      this.dings++
      this.chime = 0.69
      this.look = 1.2
      if (this.scene === 'deadline' && this.dings === 1 && !this.leftRoom) {
        this.offToDoor = false
        this.willLeave = 3
        this.attracted = true
      }
      if (this.scene === 'cv') {
        this.helentime = 7
        if (this.printed) this.expose()
      }
      if (this.scene === 'trick') {
        this.watch = 4
        if (this.mode === 'jam' || this.mode === 'back' || this.fault >= 0) this.caught()
      }
      p.turn++
      respond(this, 'ding')

      return
    }
    // A tiny gap between copies should never swallow an input.
    if (this.busy && this.mode === 'auto' && this.fast) {
      this.busy = 0
      this.mode = 'feed'
    }
    if (this.busy) return
    if (key === 'job') {
      this.changeJob(val)
      return
    }
    if (key === 'copies' && this.mode !== 'jam' && !this.ending && this.scene !== 'poster') {
      const sizes = [1, 2, 10, 40]
      this.job.qty = sizes[(sizes.indexOf(this.job.qty) + 1) % sizes.length]
      this.job.copy = 1
      const count = this.job.qty,
        seq = ++p.turn
      this.after(0.34, () => {
        if (current === this.job && seq === p.turn && this.job.qty === count) respond(this, 'copies', count)
      })
      this.sound('keyboard', 0.13)
      return
    }
    if (key === 'fault') {
      if (this.mode === 'jam' || this.mode === 'back') return
      if (this.fault === val || val === -1) {
        this.clearFault()
        return
      }
      if (this.scene === 'cv' && this.cvCancel > 0 && val === 4) this.cvCancel += 4
      this.witnessed = false
      this.fault = val
      this.faultAge = 0
      this.pulls++
      this.opening = val
      this.drawer = 0
      this.sound('error', 0.35)
      if (this.mode === 'feed') this.mode = 'hold'
      if (val === 3 && !['test', 'poster'].includes(this.scene)) {
        this.found('cyan')
      }
      p.turn++
      respond(this, ['tray', 'tray', 'tray', 'cyan', 'door'][val], val)
      if (val < 3 && p.trays.every(Boolean)) this.found('trays')

      if (this.inspection) {
        if (this.looking) this.caught()
        else this.trick()
      }
      return
    }
    if (this.fault !== -1) {
      this.clearFault()
      if (key !== 'feed') return
    }
    if (this.mode === 'jam' || this.mode === 'back') return
    if (key === 'feed') {
      if (this.mode === 'feed') {
        this.mode = 'hold'
        const seq = ++p.turn
        this.after(0.85, () => {
          if (current === this.job && this.mode === 'hold' && seq === p.turn && this.fault < 0)
            respond(this, 'hold')
        })
        this.wait = 0
        this.sound('paper', 0.058)
        this.event('motor', false)
        return
      }
      this.wait = 0
      this.mode = 'feed'
      this.event('motor', true)
      if (!this.leftRoom) {
        this.offToDoor = false
        this.willLeave = 0
      }
      if (this.scene === 'deadline' && this.age > 6 && !this.called) {
        this.called = true
        this.say('dave-02')
      }
      return
    }
    if (key === 'back' && this.canSteal) {
      let pinch = this.progress > 0.68 && this.reach > 0.39
      this.witnessed = false
      this.mode = 'back'
      this.event('motor', false)
      this.sound('take-back', 0.34)
      this.wait = 0
      this.attempts++
      if (pinch) {
        this.stats.misses++
        this.found('miss')
        this.miss = 2.82
        this.shock = 1
        this.steals++
        p.turn++
        respond(this, 'back')
        if (this.scene === 'tomorrow') {
          this.stats.twisted++
          this.sound('tape', 0.12)
        }
      } else {
        this.look = 0.7
        p.turn++
        respond(this, 'early')
      }
      if (this.scene === 'tomorrow' && this.stats.twisted === 1) this.say('dave-card')
      if (this.inspection) {
        if (this.looking) this.caught(true)
        else this.trick()
      }
      return
    }
    if (key === 'jam' && this.canSteal) {
      this.witnessed = false
      this.mode = 'jam'
      this.event('motor', false)
      this.sound('jam', 0.34)
      this.stats.jams++
      this.jamAge = 0
      this.shock = 0.74
      p.turn++
      respond(this, 'jam', this.progress > 0.67)
      if (this.progress > 0.67) {
        this.found('fold')
        if (this.id === 'poster') this.stats.posterFold = this.job.page
      }
      if (this.inspection) {
        if (this.looking) this.caught()
        else this.trick()
      }
    }
  }
  clearFault() {
    if (this.fault < 0) return
    this.fault = -1
    this.wait = 0
    this.sound('startup', 0.14)
    if (this.drawer > 0.23) this.ritual = 4
  }
  intro(id, delay) {
    this.after(delay, () => {
      if (!this.transition && !this.job.temper.turn && !this.retest) this.event('say', id, 'intro')
    })
  }

  expose() {
    if (this.seen) return
    this.seen = true
    this.found('exposed')
    this.helentime = 10
    this.say('helen-03', 0.26)
    this.say('nina-05', 1.52)
    this.say('helen-04', 4.47)
  }
  trick() {
    if (this.believed) return
    this.believed = true
    this.say('ruth-06', 0.44)
    this.after(2.28, () => {
      this.watch = 18
      this.sound('footsteps', 0.41, 0.4)
      if (this.fault >= 0 || this.mode === 'jam') this.caught()
    })
  }
  caught(back = false) {
    if (this.witnessed || this.transition) return
    this.witnessed = true
    this.stats.failed++
    this.believed = false
    if (this.stats.failed >= 2) {
      this.say(
        back && this.stats.sawReverse ? 'martin-back' : this.fault === 4 ? 'martin-08' : 'martin-second',
      )
      this.say('martin-defective')
      this.stats.ending = 'replaced'
      this.endIn(6.0, 'removal')
    } else {
      this.stats.sawReverse = back
      const why = back
        ? '07'
        : this.mode === 'jam'
          ? this.progress > 0.67
            ? 'fold'
            : 'jam'
          : this.fault < 0
            ? '06'
            : ['tray', 'tray', 'tray', 'cyan', 'door'][this.fault]
      this.say('martin-' + why)
      this.retest = true
      this.remaining = Math.max(17, this.remaining)
      this.watch = 22
      this.after(3.2, () => {
        if (this.retest && !this.busy && this.mode === 'idle' && this.fault < 0) this.say('martin-04')
      })
    }
  }

  complete() {
    const j = this.job,
      scene = this.scene
    this.progress = 0
    this.mode = 'idle'
    this.miss = 0
    this.wait = 0
    this.printed++
    this.stats.sheets++
    j.temper.held = false
    j.temper.leaving = 0
    this.idleTime = 0
    this.event('completed', this.person)
    this.event('motor', false)
    this.sound('paper', 0.23)
    this.event('deliver', j.id, j.page)
    if (!this.stats.note && ['place', 'door', 'rush'].includes(scene)) {
      let note =
        this.ritual > 0 && this.steals >= 2
          ? 'YOU HAVE TO ASK'
          : this.ritual > 0 && this.opening < 3 && this.opening >= 0
            ? 'LEAVE ' + (this.opening + 1) + ' OPEN A BIT'
            : this.taps > 0 && this.ritual > 0
              ? 'THREE TAPS'
              : ''
      if (note) {
        this.stats.note = note
        this.sound('tape', 0.18)
        this.say(note.startsWith('LEAVE') ? 'ruth-02' : 'ruth-04', 0.2)
      }
    }
    if (scene === 'door') this.stats.sign = true
    if (scene === 'rush' && j.id === 'wifi' && this.queue.some((k) => k.id === 'pack' && k.page > 1)) {
      if (!this.stats.found.includes('crossed'))
        this.say(this.job.temper.level ? 'helen-cross' : 'dave-cross')
      this.found('crossed')
    }
    if (scene === 'cv') {
      this.stats.cv++
      if (this.helentime > 0 || (this.printed > 1 && this.age > 8)) this.expose()
      if (this.printed === 2 && !this.seen) this.say('nina-03')
      if (this.printed === 6) {
        this.cvCancel = 6.85
        this.say('nina-08')
      }
      if (this.printed === 15 && !this.seen) this.say('nina-04')
      if (this.printed === 40) this.found('forty')
    }
    if (scene === 'test' && this.stats.found.includes('cyan')) {
      this.found('proof')
      this.say('martin-proof')
    }
    if (this.inspection) {
      if (this.retest) this.retest = false
      if (scene === 'test') {
        this.endIn(2.27)
        return
      }
      if (scene === 'repeat') {
        this.say('martin-03', 0.44)
        this.endIn(3.38)
        return
      }
      if (scene === 'trick') {
        if (this.believed && this.looking) {
          this.stats.ending = 'permanent'
          this.found('safe')
          this.found('tape')
          this.sound('tape', 0.28)
          this.say('ruth-07', 0.6)
          this.say('martin-05', 4.31)
          this.endIn(7.4, 'poster')
        } else if (!this.looking && !this.believed && !this.quick) {
          this.quick = true
          this.say('ruth-06', 0.1)
          this.watch = 3.33
          this.busy = 2.48
          this.remaining = Math.max(this.remaining, 13)
        } else this.reliable()
        return
      }
    }
    if (this.ending) {
      if (scene === 'tomorrow') this.after(0.95, () => this.sound('tape', 0.32, -0.26))
      this.endIn(scene === 'tomorrow' ? 5 : 2.5, 'report')
      return
    }
    if (this.scene === 'deadline' && this.remaining <= 1.65) {
      this.late()
      return
    }
    if (j.copy < j.qty) j.copy++
    else {
      j.copy = 1
      j.page++
      j.left--
    }
    if (!j.left) {
      if (scene === 'rush' && this.queue.length > 1) {
        this.queue.splice(this.index, 1)
        this.index = 0
        this.busy = 1.66
        this.mood = Math.min(4, this.job.temper.level)
        this.switchTo = null
        this.event('swap')
        return
      }
      if (scene === 'cv') {
        if (!this.seen && this.printed === 1) {
          this.say('nina-06', 0.44)
          this.found('secret')
        }
        this.endIn(this.seen ? 8.1 : 3.25)
        return
      }
      if (scene === 'poster') this.sound('tape', 0.29)
      this.endIn(this.scene === 'door' && this.ritual ? 4.74 : 2.63)
      return
    }
    this.fast = j.qty > 2 || scene === 'poster'
    this.busy = this.fast ? 0.061 : 0.63
    this.mode = 'auto'
  }
  late() {
    this.found('late')
    this.stats.late = true
    this.sound('door', 0.58)
    this.endIn(3.28, 'test')
  }
  reliable() {
    this.stats.ending = 'reliable'
    this.found('safe')
    this.sound('startup', 0.3)
    this.endIn(2.8, 'default')
  }
  resolveTime() {
    if (this.transition) return
    if (this.inspection) {
      if (this.scene === 'trick' && !this.retest) {
        this.reliable()
        return
      }
      this.witnessed = false
      this.caught()
      return
    }
    if (this.scene === 'deadline' && !this.leftRoom) {
      this.late()
      return
    }
    this.event('motor', false)
    this.endIn(1.28, this.ending ? 'report' : next[this.scene])
  }
  update(dt) {
    if (this.scene === 'report' || this.scene === 'title') return
    this.time += dt
    this.age += dt
    const was = this.scene
    for (const t of this.timers.filter((e) => e.at <= this.age)) {
      this.timers.splice(this.timers.indexOf(t), 1)
      t.f()
      if (this.scene !== was) return
    }
    if (this.scene === 'removal') {
      this.remaining = Math.max(0, chapters.removal[1] - this.age)
      if (!this.remaining) this.enter('report')
      return
    }
    if (this.scene === 'default') {
      this.remaining = Math.max(0, chapters.default[1] - this.age)
      // A visual gag only. Don't credit the printer with sheets it has yet to deliver.
      if (this.age >= promotion[0].at) {
        const pages = (this.age - promotion[0].at) * 5.5
        this.mode = 'feed'
        this.fast = true
        this.printed = Math.floor(pages)
        this.progress = pages - this.printed
      }
      if (!this.remaining) this.enter('report')
      return
    }
    for (const f of ['miss', 'shock', 'look', 'tap', 'watch', 'helentime', 'ritual', 'reaction', 'chime'])
      this[f] = Math.max(0, (this[f] || 0) - dt)
    const step = (x, k, n) => x + (k - x) * (1 - Math.exp(-n * dt))
    const reaching = this.progress > 0.42 || this.miss > 2.28
    this.reach = step(this.reach, reaching ? 1 : this.miss > 0 ? 0.44 : 0, reaching ? 6 : 3.4)
    this.grip = step(this.grip, this.miss > 1.92 || this.progress > 0.97 ? 1 : 0, 12)
    if (this.busy > 0) {
      // Wait for the actual playback, including queued punch lines.
      if (this.busy <= dt && (this.transition || this.departing) && this.speaking?.()) return
      this.busy = Math.max(0, this.busy - dt)
      if (!this.busy) {
        if (this.transition) {
          this.enter(this.transition)
          return
        }
        if (this.departing) {
          this.queue.splice(this.index, 1)
          this.index = 0
          this.departing = false
          this.mood = Math.min(4, this.job.temper.level)
          this.wait = 0
          this.idleTime = 0
          this.stalled = false
          this.event('swap')
          return
        }
        if (this.switchTo != null) {
          this.mode = 'idle'
          this.changeJob(this.switchTo)
          this.switchTo = null
          return
        }
        if (this.mode === 'auto') {
          this.mode = 'feed'
          this.event('motor', true)
        }
      }
      return
    }
    if (this.id === 'door' && !this.timerSet) {
      if (this.mode === 'idle' && this.fault < 0 && !this.dings && !this.job.temper.turn) return
      this.timerSet = true
    }
    if (this.canLeave) {
      const p = this.job.temper
      if (this.mode === 'idle' || this.mode === 'hold') this.idleTime += dt
      if (this.idleTime >= 18) {
        this.giveUp()
        return
      }
      if (p.leaving > 0 && this.mode !== 'feed') {
        p.leaving -= dt
        if (p.leaving <= 0) {
          this.stats.walkouts++
          this.giveUp()
          return
        }
      }
    }
    let before = this.remaining
    this.remaining = Math.max(0, this.remaining - dt)
    if (!this.remaining) {
      this.resolveTime()
      return
    }
    const age = this.age,
      scene = this.scene
    if (this.stats.note && !this.claimed && age > 2.2 && ['cv', 'rush'].includes(scene)) {
      this.claimed = true
      this.found('teach')
      if (this.stats.note === 'THREE TAPS') {
        this.tap = 1.1
        this.sound('three-taps', 0.37)
      } else if (this.stats.note.includes('OPEN')) {
        this.opening = +this.stats.note[6] - 1
        this.ritual = 3.6
        this.drawer = 0.83
        this.sound('drawer', 0.26)
      } else if (scene === 'rush') {
        this.say('helen-06')
        this.found('please')
      } else this.say('nina-02')
    }
    if (scene === 'cv') {
      if (age >= 6 && age - dt < 6) {
        this.sound('teaspoon', 0.22, 0.67)
        if (!this.seen && !this.job.temper.beeps && !this.job.temper.turn) this.say('nina-07')
        this.helentime = 9
      }
      if (this.cvCancel > 0 && this.fault < 0) {
        this.cvCancel -= dt
        if (this.cvCancel <= 0) {
          this.sound('error', 0.36)
          this.endIn(this.seen ? 4.5 : 2.5)
          return
        }
      }
    }
    if (scene === 'deadline') {
      if (before >= 20 && this.remaining < 20) {
        this.say('helen-01')
        this.offToDoor = true
        this.willLeave = 7
      }
      if (before >= 10 && this.remaining < 10) this.say('helen-07')
      if (
        this.mode === 'feed' ||
        (this.mode === 'hold' && this.progress > 0.36 && this.wait < 4) ||
        this.miss
      ) {
        this.offToDoor = false
        this.willLeave = 6
      }
      if (this.age > 5 && !this.leftRoom && !(this.miss || this.mode === 'feed')) {
        this.willLeave -= dt
        if (this.willLeave < 4) this.offToDoor = true
        if (this.willLeave < 0) {
          this.leftRoom = true
          this.sound('door', 0.45)
          this.endIn(2.2, 'test')
          return
        }
      }
    }
    if (this.inspection && before >= 9 && this.remaining < 9 && !this.retest) this.say('martin-02')
    if (this.fault >= 0) {
      this.faultAge += dt
      if (this.fault < 3) {
        if (this.faultAge >= 0.45 && this.faultAge - dt < 0.45) this.sound('drawer', 0.31)
        this.drawer = cap((this.faultAge - 0.45) * 2.33, 0, 1)
      }
      if (this.faultAge > 4.58) this.clearFault()
      return
    }
    if (this.ritual <= 0) this.drawer = step(this.drawer, 0, 4)
    if (this.mode === 'jam') {
      this.jamAge += dt
      if (this.jamAge > 3.25) {
        this.mode = 'idle'
        this.progress = 0
        this.sound('paper', 0.25)
        this.event('clearJam')
      }
      return
    }
    if (this.mode === 'back') {
      this.progress = Math.max(0, this.progress - dt * 1.98)
      if (!this.progress) {
        this.mode = 'idle'
        this.wait = 0
        this.fast = false
        if (this.switchTo != null) {
          this.changeJob(this.switchTo)
          this.switchTo = null
        }
      }
      return
    }
    if (this.mode === 'feed') {
      const rush = this.scene === 'poster' || this.fast
      const speed = rush
        ? this.scene === 'poster'
          ? 1.65
          : 4.85
        : this.progress < 0.63
          ? 0.63
          : this.progress < 0.9
            ? 0.126
            : 0.285
      this.progress = Math.min(1, this.progress + dt * speed)
      if (this.progress >= 1) this.complete()
      return
    }
    this.wait += dt
    if (
      this.person === 'dave' &&
      this.wait > 3.5 &&
      this.job.temper.steals === 2 &&
      !this.job.temper.said.has('dave-05') &&
      !this.ritual &&
      !this.shy &&
      this.wait < 3.5 + dt
    ) {
      this.job.temper.said.add('dave-05')
      this.say('dave-05')
      this.ritual = 7
    }
    if (this.wait > 2.25 && this.mode === 'hold' && !this.stalled && !this.inspection) {
      this.stalled = true
      this.tap = 1.14
      this.taps++
      if (this.person === 'dave' && !this.job.temper.said.has('dave-tap')) {
        this.job.temper.said.add('dave-tap')
        this.event('say', 'dave-tap', 'reaction')
      }
      this.ritual = 6
      this.sound('three-taps', 0.45)
    }
  }
}
