import test from 'node:test'
import assert from 'node:assert/strict'
import { Sound } from '../src/audio.js'

// Exercise startup before the first animation frame, with and without autoplay.
function audioFixture(t, allowed) {
  const node = () => ({ connect: (next) => next, disconnect() {} })
  class Context {
    state = 'suspended'
    currentTime = 0
    async resume() {
      if (allowed) this.state = 'running'
    }
    createGain() {
      return {
        ...node(),
        gain: {
          setTargetAtTime(value) {
            this.value = value
          },
        },
      }
    }
    createDynamicsCompressor() {
      return { ...node(), threshold: {}, ratio: {} }
    }
    createAnalyser() {
      return node()
    }
    createStereoPanner() {
      return { ...node(), pan: {} }
    }
    createBufferSource() {
      return {
        ...node(),
        start() {
          this.started = true
        },
        stop() {
          this.onended()
        },
      }
    }
    async decodeAudioData() {
      return { duration: 19.2 }
    }
  }
  const clip = 'data:audio/mpeg;base64,AA=='
  globalThis.window = {
    AudioContext: Context,
    folio: { library: { music: clip, wake: clip, footsteps: clip, 'office-loop': clip } },
  }
  t.after(() => {
    delete globalThis.window
  })
  return () => {
    allowed = true
  }
}

test('title requests audible music immediately and keeps other sounds out of the menu', async (t) => {
  audioFixture(t, true)
  const sound = new Sound()
  sound.enterTitle()
  await Promise.resolve()
  const { music } = sound.tracks
  assert.equal(sound.ctx.state, 'running')
  assert.ok(music.s.loop && music.s.started)
  assert.ok(music.g.gain.value > 0 && sound.master.gain.value > 0)
  assert.equal(sound.active.size, 1)
  sound.track('office-loop', 0.18)
  sound.effect('wake')
  sound.enterTitle()
  assert.deepEqual([...sound.active], [music.s])
})

test('a blocked loop resumes once on interaction, respecting mute and music off', async (t) => {
  const allow = audioFixture(t, false)
  const sound = new Sound()
  sound.enterTitle()
  await Promise.resolve()
  assert.equal(sound.ctx.state, 'suspended')
  allow()
  sound.mute(true)
  sound.resumeTitle()
  assert.equal(sound.ctx.state, 'suspended')
  sound.mute(false)
  sound.resumeTitle()
  sound.resumeTitle()
  assert.equal(sound.ctx.state, 'running')
  assert.equal(sound.active.size, 1)
  sound.musicOn = false
  sound.enterTitle()
  assert.equal(sound.tracks.music.g.gain.value, 0)
})
