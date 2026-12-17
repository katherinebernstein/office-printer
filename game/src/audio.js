const gainFor = { 'office-loop': 0.18, music: 0.21, title: 0.42 }
export class Sound {
  constructor(onStateChange = () => {}) {
    this.onStateChange = onStateChange
    this.muted = false
    this.musicOn = true
    this.musicLevel = 0
    this.bank = {}
    this.active = new Set()
    this.pendingEffects = new Map()
    this.queue = []
    this.clock = 0
    this.caption = ''
    this.who = ''
    this.vol = 0
    this.tracks = {}
  }
  unlock() {
    if (this.ctx) return this.pause(false)
    const C = window.AudioContext || window.webkitAudioContext
    if (!C) return
    try {
      this.ctx = new C()
    } catch {
      // A browser without available audio output can still run the game.
      return
    }
    const ctx = this.ctx
    ctx.onstatechange = this.onStateChange
    this.master = ctx.createGain()
    this.master.gain.value = this.muted ? 0 : 0.89
    const limiter = ctx.createDynamicsCompressor()
    limiter.threshold.value = -8
    limiter.ratio.value = 5
    this.output = ctx.createGain()
    this.master.connect(limiter).connect(this.output).connect(ctx.destination)
    this.pause(false)
    this.analyser = ctx.createAnalyser()
    this.analyser.fftSize = 512
    this.data = new Uint8Array(512)
    this.analyser.connect(this.master)
    const library = window.folio.library
    for (const k of ['music', ...Object.keys(library).filter((k) => k !== 'music')]) {
      const url = library[k]
      const raw = atob(url.slice(url.indexOf(',') + 1))
      const buf = Uint8Array.from(raw, (c) => c.charCodeAt(0))
      ctx
        .decodeAudioData(buf.buffer)
        .then((a) => {
          this.bank[k] = a
          // Start the requested mix as soon as the loop decodes, even between frames.
          if (k === 'music') this.track(k, this.musicLevel)
          // Decoding alone must never cue office noise on the title screen.
          const effect = this.pendingEffects.get(k)
          if (effect) this.play(k, ...effect)
          this.pendingEffects.delete(k)
        })
        .catch(() => {
          this.bank[k] = null
          this.pendingEffects.delete(k)
        })
    }
  }
  resumeTitle() {
    if (this.ctx && this.ctx.state !== 'running' && this.musicOn && !this.muted) this.pause(false)
  }
  // Keep the same music source running across the menu and game. Clear
  // every other sound before resuming a suspended shift or final report.
  enterTitle() {
    if (!this.ctx) this.unlock()
    this.clear()
    const music = this.tracks.music
    for (const source of this.active) {
      if (source !== music?.s) source.stop()
    }
    this.tracks = music ? { music } : {}
    if (this.ctx) {
      this.output.gain.value = 1
      this.track('music', this.musicOn ? gainFor.title : 0)
    }
  }
  effect(key, gain, pan = 0) {
    if (!this.ctx) return
    // Start shift can be pressed before its first few clips have decoded.
    if (this.bank[key] === undefined) this.pendingEffects.set(key, [gain, pan])
    else this.play(key, gain, pan)
  }
  play(key, gain = 0.22, pan = 0, loop = false, voice = false) {
    if (!this.ctx || !this.bank[key]) return
    let ctx = this.ctx,
      s = ctx.createBufferSource(),
      g = ctx.createGain(),
      p = ctx.createStereoPanner()
    s.buffer = this.bank[key]
    s.loop = loop
    // Preserve the 19.2-second loop length if the decoder includes MP3 padding.
    if (key === 'music' && loop && s.buffer.duration > 19.2) s.loopStart = s.buffer.duration - 19.2
    g.gain.value = gain
    p.pan.value = pan
    s.connect(g)
      .connect(p)
      .connect(voice ? this.analyser : this.master)
    s.start()
    this.active.add(s)
    s.onended = () => {
      this.active.delete(s)
      s.disconnect()
      g.disconnect()
      p.disconnect()
    }
    return { s, g }
  }
  track(k, volume, pan = 0) {
    if (k === 'music') this.musicLevel = volume
    let track = this.tracks[k]
    if (!track && volume > 0) this.tracks[k] = track = this.play(k, 0, pan, true)
    if (track && track.level !== volume) {
      track.level = volume
      track.g.gain.setTargetAtTime(volume, this.ctx.currentTime, k === 'feed' ? 0.037 : 0.21)
    }
  }
  get speaking() {
    return !!this.ctx && (!!this.voice || this.queue.length > 0 || this.clock > 0)
  }
  forgetReaction() {
    this.queue = this.queue.filter((q) => q.kind === 'story')
  }
  line(id, kind = 'story') {
    if (this.queue.some((q) => q.id === id) || this.current === id || this.lastId === id) return
    if (kind === 'intro' && (this.current || this.queue.length)) return
    if (kind !== 'intro') this.forgetReaction()
    if (kind === 'reaction' && this.queue.length) return
    this.queue.push({ id, kind, ttl: kind === 'story' ? Infinity : 3.2 })
  }
  clear() {
    if (this.voice) this.voice.s.stop()
    this.who = ''
    this.caption = ''
    this.current = ''
    this.lastId = ''
    this.voice = null
    this.pendingEffects.clear()
    this.queue.length = 0
    this.clock = 0
    this.vol = 0
  }
  mute(on) {
    this.muted = on
    if (this.ctx) this.master.gain.setTargetAtTime(on ? 0 : 0.89, this.ctx.currentTime, 0.025)
  }
  pause(on) {
    if (!this.ctx) return
    if (on) this.ctx.suspend().catch(() => {})
    else this.ctx.resume().catch(this.onStateChange)
  }
  update(dt, s, pan) {
    if (!this.ctx) return
    if (s.scene === 'title') {
      this.track('music', this.musicOn ? gainFor.title : 0)
      return
    }
    const volume = 1 - s.blackout
    if (this.output.gain.value !== volume) this.output.gain.value = volume
    this.queue = this.queue.filter((q) => (q.ttl -= dt) > 0 && this.bank[q.id] !== null)
    if (!this.voice) this.clock -= dt
    if (!this.voice && this.clock <= 0) {
      this.current = ''
      this.caption = ''
      this.who = ''
      this.voice = null
      const k = this.queue[0]?.id
      if (k && this.bank[k]) {
        this.queue.shift()
        this.current = k
        this.lastId = k
        this.who = k.split('-')[0]
        this.caption = window.folio.lines[k]
        this.voice = this.play(k, 1.08, pan(this.who), false, true)
        // Only the Web Audio source knows when the final syllable has played.
        // Never let an old scene's onended callback release a newer line.
        const started = this.voice
        started.s.addEventListener('ended', () => {
          if (this.voice !== started) return
          this.voice = null
          this.clock = 0.14
        })
      }
    }
    this.analyser.getByteTimeDomainData(this.data)
    let sum = 0
    for (let i = 0; i < this.data.length; i += 3) sum += ((this.data[i] - 128) / 128) ** 2
    this.vol += (Math.min(1, Math.sqrt(sum / 171) * 5) - this.vol) * (1 - Math.exp(-22 * dt))
    const hushed = s.shy || s.scene === 'report'
    this.track('office-loop', hushed ? 0.059 : gainFor['office-loop'], -0.16)
    this.track(
      'music',
      !this.musicOn || s.inspection || s.scene === 'removal' || hushed || s.miss > 0 || s.mode === 'hold'
        ? 0
        : this.who
          ? 0.053
          : gainFor.music,
    )
    this.track('feed', s.mode === 'feed' && !s.transition && !s.fast ? 0.132 : 0, 0.06)
    this.track('runaway', s.fast && (s.mode === 'feed' || s.mode === 'auto') ? 0.17 : 0, 0.09)
  }
}
