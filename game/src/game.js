import { Shift, chapters, jobs, results, discoveries, faults } from './shift.js'
import { review, promotionPanel } from './review.js'
import { scorecard, format } from './score.js'
import { stage } from './director.js'
import { Sound } from './audio.js'
import { serviceList } from './service.js'
import { advice } from './reactions.js'
const $ = (sel) => document.querySelector(sel)
const ui = $('#stage'),
  sound = new Sound(updateSoundButton)
let world,
  modal = '',
  popover = '',
  paused = false,
  started = false,
  cc = true,
  hq = true,
  chapterTimer = 0,
  hintTimer = 0,
  manualHint = ''
let checkpoint = null
let briefing = false
let lastScore,
  pointsTime = 0
const promotionView = promotionPanel($('#promotion'), () => input('review'))
function updatePoints(dt) {
  const score = scorecard(s.stats)
  const diff = score.total - (lastScore?.total ?? score.total)
  const message = $('#points small')
  if (diff > 0) {
    const item = score.rows.find((r) => r.amount > (lastScore.rows.find((t) => t.key === r.key)?.amount || 0))
    text(
      message,
      '+' + format(diff) + ' · ' + (item?.key === 'job' ? 'Job retained' : item?.label || 'Misery'),
    )
    pointsTime = 2.4
  }
  pointsTime -= dt
  message.hidden = pointsTime <= 0
  text($('#points b'), format(score.total))
  lastScore = score
}
function dismiss() {
  briefing = false
  $('#inspection').hidden = true
}
const localName = 'office-printer-v1'
let save = { found: [], chapters: {}, endings: [] }
try {
  save = JSON.parse(localStorage.getItem(localName)) || save
} catch {}
function remember() {
  try {
    localStorage.setItem(localName, JSON.stringify(save))
  } catch {}
}

function hint(text, seconds = 3) {
  manualHint = text
  hintTimer = seconds
}
function text(el, str) {
  if (el.textContent !== str) el.textContent = str
}
const keys = {
  feed: ['Feed', 'Space', 'M12 3v12m-5-5 5 5 5-5M4 14v6h16v-6'],
  back: ['Take back', 'R', 'M9 4 3 10l6 6M4 10h10a6 6 0 0 1 6 6v4'],
  jam: ['Jam', 'J', 'M6 3h12v5l-2 2 3 2-4 2 3 2v5H6v-5l-2-2 4-2-3-2 1-2V3m3 4h6M9 17h6'],
  ding: ['Ding', 'D', 'M4 17c2-2 2-4 2-8a6 6 0 0 1 12 0c0 4 0 6 2 8H4m6 3q2 2 4 0M12 2v1'],
  fault: ['Fault', 'F', 'M12 3 2 20h20L12 3Zm0 6v4m0 3v.2'],
}
const icons = {
  pause: 'M8 5v14M16 5v14',
  help: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Zm-13-3a3 3 0 1 1 4 2.83q-1 .5-1 2.17m0 3v.1',
  sound: 'M3 9h4l5-4v14l-5-4H3ZM16 8q4 4 0 8M19 5q6 7 0 14',
  mute: 'M3 9h4l5-4v14l-5-4H3Zm13 1 5 5m0-5-5 5',
  tool: 'M20.8 7.1a6 6 0 0 1-7.9 7.6L6.7 21a2.8 2.8 0 0 1-3.9-4l6.3-6.3a6 6 0 0 1 7.7-7.6l-4 4 3.9 4z',
}
const svg = (d, w = 2) =>
  '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="' +
  w +
  '" stroke-linecap="round" stroke-linejoin="round"><path d="' +
  d +
  '"/></svg>'
$('#pause').innerHTML = svg(icons.pause, 3.8)
$('#help').innerHTML = svg(icons.help)
$('#startIcon').innerHTML = svg('M8 5 18 12 8 19Z').replace('fill="none"', 'fill="currentColor"')
$('#tasks span').innerHTML = svg(icons.tool)
for (const [id, [label, shortcut, path]] of Object.entries(keys)) {
  let b = document.createElement('button')
  b.id = id
  b.className = 'key'
  b.title = label + ' · ' + shortcut
  b.innerHTML = '<span>' + svg(path) + '</span><div><b>' + label + '</b> <kbd>' + shortcut + '</kbd></div>'
  b.onclick = () => input(id)
  $('#actionkeys').append(b)
}
function emit(e) {
  if (e.type === 'fx') sound.effect(e.value, e.data.volume, e.data.pan)
  if (e.type === 'say') sound.line(e.value, e.data)
  if (e.type === 'completed') sound.forgetReaction()
  if (e.type === 'deliver') world.printer.collect(s)
  if (e.type === 'clearJam') hint('Jam cleared. Feed to try again.')
  if (e.type === 'found') {
    if (!save.found.includes(e.value)) {
      save.found.push(e.value)
      remember()
    }
    $('#tasks').classList.add('earned')
  }
  if (e.type === 'swap') hint('Next job in the queue')
  if (e.type === 'chapter') {
    s.speaking = () => sound.speaking
    checkpoint = e.data
    ui.dataset.scene = s.scene
    ui.classList.toggle('retired', s.scene === 'report' && s.stats.ending === 'replaced')
    if (s.scene === 'removal') world.glance(0, 0)
    $('#promotion').hidden = s.scene !== 'default'
    if (s.scene === 'default') promotionView(s)
    briefing = s.scene === 'test'
    $('#inspection').hidden = !briefing
    world.printer.reset()
    sound.clear()
    pop()
    chapterTimer = 4.2
    hintTimer = 0
    if (s.scene === 'report') {
      if (!save.endings.includes(s.stats.ending)) save.endings.push(s.stats.ending)
      save.best = Math.max(save.best || 0, scorecard(s.stats).total)
      remember()
      panel('report')
      return
    }
    if (['door', 'place', 'cv', 'rush', 'deadline', 'test', 'trick'].includes(e.value)) {
      save.chapters[e.value] = e.data
      remember()
    }
    $('#chapter small').textContent = dayName() + '   /   ' + s.clock.slice(0, 4) + ' AM'
    $('#chapter strong').textContent = chapters[e.value][2]
    $('#chapter span').textContent = chapters[e.value][3]
    $('#chapter').classList.add('show')
    if (e.value === 'door') {
      sound.effect('footsteps', 0.27, -0.65)
      hint('Press Space to feed the first page', 6)
    }
    if (s.inspection || s.ending) chapterTimer = 0
  }
}
let s = new Shift(emit)
function dayName() {
  return s.scene === 'tomorrow' ? 'Wednesday' : 'Tuesday'
}
function pop(which = '') {
  const box = $('#pop')
  box.replaceChildren()
  box.hidden = !which
  popover = which
  if (!which) return
  const list = which === 'fault' ? faults : s.queue.map((j) => jobs[j.id][0] + ' · ' + jobs[j.id][1])
  box.style.left = which === 'fault' ? 'auto' : '7vw'
  box.style.right = which === 'fault' ? '4vw' : 'auto'
  list.forEach((name, i) => {
    const b = document.createElement('button')
    b.textContent = name
    if (which === 'job' && s.index === i) b.className = 'current'
    b.onclick = () => {
      pop()
      s.action(which, i)
      if (which === 'job' && s.mode !== 'idle') hint('Job selected for the next sheet')
    }
    box.append(b)
  })
}
function input(id) {
  if (paused || !started || s.scene === 'removal') return
  if (s.scene === 'default') {
    if (id === 'review') s.action(id)
    return
  }
  if (briefing) dismiss()
  sound.unlock()
  if (id === 'fault' && s.fault === -1 && s.mode !== 'jam') {
    pop(popover ? '' : 'fault')
    return
  }
  if (id === 'job') {
    if (s.queue.length === 1) hint('Only one job in the queue')
    else pop(popover ? '' : 'job')
    return
  }
  pop()
  hintTimer = 0
  if (id === 'sleep' && (s.inspection || s.scene === 'deadline' || s.ending)) {
    hint('Finish the live job first.')
    return
  }
  if (s.mode === 'jam' && !['ding', 'sleep', 'leave'].includes(id)) {
    hint('Wait for the jam to be cleared.')
    return
  }
  if (id === 'copies' && (s.scene === 'poster' || s.ending)) {
    hint('Job settings locked.')
    return
  }
  if (id === 'feed' && s.mode === 'idle' && s.scene === 'door' && s.attempts === 0)
    hint(innerWidth < 635 ? 'Tap Take back as Dave reaches' : 'Press R as Dave reaches for the sheet', 4.3)
  s.action(id, id === 'fault' ? -1 : 0)
  const el = $('#' + id)
  if (el) {
    el.classList.add('pressed')
    setTimeout(() => el.classList.remove('pressed'), 125)
  }
}
function updateSoundButton() {
  const button = $('#mute')
  button.disabled = !sound.ctx
  const silent = sound.muted || (!started && !sound.musicOn)
  const label = !sound.ctx ? 'Audio unavailable' : silent ? 'Enable sound' : 'Mute sound'
  // A suspended context can mean the browser is waiting for user activation.
  // The speaker always reflects the player's setting.
  const waiting = !started && !silent && sound.ctx?.state === 'suspended'
  button.innerHTML = svg(silent || !sound.ctx ? icons.mute : icons.sound)
  button.title = label + ' · M' + (waiting ? ' · Music starts on first interaction' : '')
  button.setAttribute('aria-label', label)
}
function mute() {
  if (!started && (sound.muted || !sound.musicOn)) {
    sound.musicOn = true
    sound.mute(false)
    sound.resumeTitle()
  } else {
    sound.mute(!sound.muted)
  }
  updateSoundButton()
}
function start(ch = 'door', snapshot = null) {
  sound.unlock()
  started = true
  close()
  updateSoundButton()
  ui.dataset.mode = 'play'
  lastScore = null
  pointsTime = 0
  world.glance(0, 0)
  s.start(ch, snapshot || (ch === 'door' ? null : save.chapters[ch]))
}
function close() {
  $('#shade').hidden = true
  modal = ''
  paused = false
  pop()
  sound.pause(false)
  world?.glance(0, 0)
  if (document.activeElement instanceof HTMLButtonElement) document.activeElement.blur()
}
function home() {
  dismiss()
  $('#patience').hidden = true
  sound.enterTitle()
  close()
  s = new Shift(emit)
  started = false
  ui.dataset.mode = 'title'
  ui.dataset.scene = ''
  ui.classList.remove('retired')
  $('#promotion').hidden = true
  updateSoundButton()
  $('#fade').style.opacity = 0
  world.printer.reset()
  $('#sticky').hidden = true
  $('#jump').hidden = !Object.keys(save.chapters).length
}
function panel(mode) {
  modal = mode
  paused = true
  if (started) sound.pause(true)
  pop()
  const sheet = $('#shade'),
    content = $('#content'),
    foot = $('#foot')
  sheet.hidden = false
  $('#modal').dataset.panel = mode
  content.replaceChildren()
  foot.replaceChildren()
  $('#close').hidden = mode === 'report'
  text(
    $('#heading'),
    {
      pause: 'On standby',
      help: 'How to play',
      tasks: 'Service list',
      report: 'Shift complete · ' + results[s.stats.ending]?.[0],
      points: 'Your misery score',
      jump: 'Choose a scene',
    }[mode],
  )
  function button(str, fn, parent = foot) {
    const b = document.createElement('button')
    b.textContent = str
    b.onclick = fn
    parent.append(b)
    return b
  }
  function row(name, value) {
    const b = button('', null, content)
    b.className = 'set'
    b.innerHTML = '<span>' + name + '</span><b>' + value + '</b>'
    return b
  }
  function closing() {
    if (s.scene === 'report') panel('report')
    else close()
  }
  if (mode === 'help') {
    content.innerHTML =
      '<p><b>Ruin as many days as you can without getting replaced.</b> Earn 50 points for every jam or page snatched in reach. Open Misery to see what else you’ve earned. Keep your job for 500 more.</p><p>Feed a page. Press Take back when it’s in reach. A jam or a snatch adds two bars of frustration. Dings, faults, extra copies and long pauses add one. At five bars people give up unless you finish their page. Use Next person to move on sooner.</p><p>Martin from IT replaces you if he sees two faults. Let him see clean pages. Watch for the moment he looks away.</p>'
    for (let [key, label] of [
      ['Space', 'Feed, pause or resume a page'],
      ['R', 'Reverse while the return key is yellow'],
      ['J', 'Jam the moving sheet'],
      ['D', 'Ding, even when nothing printed'],
      ['F', 'Invent a fault or clear the warning'],
      ['C', 'Set 1, 2, 10 or 40 copies'],
      ['Q', 'Switch jobs in a busy queue'],
      ['L', 'See your service list'],
      ['P', 'See your misery score'],
      ['S', 'Skip a quiet job'],
      ['Esc', 'Pause or resume'],
    ]) {
      content.insertAdjacentHTML(
        'beforeend',
        '<div class="control"><kbd>' + key + '</kbd><span>' + label + '</span></div>',
      )
    }
    content.insertAdjacentHTML(
      'beforeend',
      '<p>Move the pointer to either edge to glance around. The office remembers which fix appeared to work.</p>',
    )
    button('Got it', closing)
  } else if (mode === 'pause') {
    row('Dialogue captions', cc ? 'On' : 'Off').onclick = () => {
      cc = !cc
      panel('pause')
    }
    row('Music', sound.musicOn ? 'On' : 'Off').onclick = () => {
      sound.musicOn = !sound.musicOn
      panel('pause')
    }
    row('Sound', sound.muted ? 'Muted' : 'On').onclick = () => {
      mute()
      panel('pause')
    }
    row('Graphics', hq ? 'High' : 'Economy').onclick = () => {
      hq = !hq
      world.screen.quality(hq)
      panel('pause')
    }
    row('How to play', 'H').onclick = () => panel('help')
    row('Choose a scene', '→').onclick = () => panel('jump')
    row('Title screen', '→').onclick = home
    button('Resume', close)
    button('Restart scene', () => start(s.scene, checkpoint))
  } else if (mode === 'points') {
    review(content, s.stats, save, false)
    button('Resume', close)
    button('Service list', () => panel('tasks'))
  } else if (mode === 'tasks') {
    $('#tasks').classList.remove('earned')
    serviceList(content, discoveries, save, remember)
    button('Resume', close)
    if (!s.inspection && !s.ending && s.scene !== 'deadline' && !s.transition)
      button('Skip this job', () => {
        close()
        input('sleep')
      })
  } else if (mode === 'jump') {
    for (const [id, [a, b, title]] of Object.entries(chapters)) {
      if (id === 'door' || save.chapters[id]) row(title, '→').onclick = () => start(id)
    }
    button('Back', closing)
  } else {
    review(content, s.stats, save, true)
    button('New shift', () => start())
    button('Choose a scene', () => panel('jump'))
    button('Title', home)
  }
  content.scrollTop = 0
  $('#modal').scrollTop = 0
  $('#foot button')?.focus({ preventScroll: true })
}
function back() {
  if (popover) {
    pop()
    return
  }
  if (modal === 'report') return
  if (paused) {
    if (s.scene === 'report') panel('report')
    else close()
    return
  }
  if (started) panel('pause')
}
$('#start').onclick = () => start()
$('#ack').onclick = dismiss
$('#leave').onclick = () => {
  pop()
  s.action('leave')
}
$('#mute').onclick = mute
$('#help').onclick = () => panel('help')
$('#pause').onclick = () => panel('pause')
$('#jump').onclick = () => panel('jump')
$('#points').onclick = () => panel('points')
$('#tasks').onclick = () => panel('tasks')
$('#job').onclick = () => input('job')
$('#copies').onclick = () => input('copies')
$('#close').onclick = back
$('#shade').onclick = (e) => {
  if (e.target === $('#shade')) back()
}
$('#office').onclick = () => pop()
$('#office').onpointermove = (e) => {
  if (paused || !started) return
  const x = (e.clientX / innerWidth) * 2 - 1,
    y = (e.clientY / innerHeight) * 2 - 1
  world.glance(Math.sign(x) * Math.max(0, (Math.abs(x) - 0.68) / 0.32), y * 0.39)
}
$('#office').onpointerleave = () => world?.glance(0, 0)
window.addEventListener('keydown', (e) => {
  if (e.repeat || e.metaKey || e.altKey || e.ctrlKey) return
  if (e.code === 'Escape') {
    back()
    return
  }
  if (e.code === 'KeyM') {
    mute()
    return
  }
  if (!started && e.target instanceof HTMLButtonElement && ['Space', 'Enter'].includes(e.code)) return
  if (!started) sound.resumeTitle()
  if (paused) return
  if (briefing && e.code === 'Enter') {
    e.preventDefault()
    dismiss()
    return
  }
  if (
    e.target instanceof HTMLButtonElement &&
    (e.code === 'Enter' || e.code === 'Space') &&
    e.target.closest('#patience,#inspection')
  )
    return
  if (e.code === 'KeyH') {
    panel('help')
    return
  }
  if (!started && ['Space', 'Enter'].includes(e.code)) {
    e.preventDefault()
    start()
    return
  }
  if (!started) return
  if (s.scene === 'default') {
    if (e.code === 'Enter' || e.code === 'Space') {
      e.preventDefault()
      input('review')
    }
    return
  }
  if (s.scene === 'removal') return
  if (e.code === 'KeyP') {
    panel('points')
    return
  }
  if (e.code === 'KeyL') {
    panel('tasks')
    return
  }
  const key = {
    Space: 'feed',
    KeyR: 'back',
    KeyD: 'ding',
    KeyJ: 'jam',
    KeyC: 'copies',
    KeyF: 'fault',
    KeyQ: 'job',
    KeyS: 'sleep',
  }[e.code]
  if (key) {
    e.preventDefault()
    input(key)
  }
})
document.addEventListener('visibilitychange', () => {
  if (!started) sound.pause(document.hidden)
  else if (document.hidden && !paused) panel('pause')
})
// Mouse activation can arrive on press, touch activation on release.
function resumeTitleOnInput(e) {
  if (!started && !document.hidden && !e.target.closest('#mute')) sound.resumeTitle()
}
for (const type of ['pointerdown', 'pointerup', 'touchend', 'click']) {
  document.addEventListener(type, resumeTitleOnInput, { capture: true, passive: true })
}
document.addEventListener('pointerdown', (e) => {
  if (popover && !e.target.closest('#pop,#fault,#job')) pop()
})

const patiencePanel = $('#patience')
function displayPatience() {
  const it = s.inspection
  const active = s.canLeave || it || s.scene === 'deadline'
  patiencePanel.hidden = !active || briefing || !!s.transition
  if (patiencePanel.hidden) return
  const level = s.job.temper.level
  const who = jobs[s.id][0]
  const state = ['Calm', 'Puzzled', 'Irritated', 'Frustrated', 'Furious', 'Fed up'][level]
  const watching = s.looking
  const title = it ? 'IT · Martin' : who
  const label = it ? (watching ? 'Watching' : 'Looking away') + ' · ' + s.stats.failed + '/2 faults' : state
  text($('#patience b'), title)
  text($('#patience span'), label)
  const idle = !s.job.temper.turn && s.mode === 'idle' && !s.busy
  text($('#patience .tip'), idle && chapterTimer > 0 && !it ? chapters[s.scene][3] : advice(s))
  $('#patience i').hidden = it
  $('#patience em').style.width = level * 20 + '%'
  patiencePanel.dataset.status = it ? (watching ? 'watch' : 'away') : level > 3 ? 'angry' : 'calm'
  $('#leave').hidden = !s.canLeave
  text($('#leave'), s.scene === 'rush' ? 'Skip this job →' : 'Next person →')
}
function renderUI(dt) {
  displayPatience()
  updatePoints(dt)
  if (s.scene === 'default') promotionView(s)
  chapterTimer -= dt
  hintTimer -= dt
  $('#chapter').classList.toggle('show', chapterTimer > 0 && (!s.canLeave || innerWidth > 740))
  const val = s.job
  text($('#day'), dayName())
  text($('time'), s.clock)
  text(
    $('#owner'),
    jobs[s.id][0] + '  /  ' + (s.scene === 'poster' ? 'Poster' : s.scene === 'test' ? 'Color' : 'Mono'),
  )
  text(
    $('#jobnum'),
    s.queue.length > 1
      ? 'Queue ' + (s.index + 1) + '/' + s.queue.length + ' ▾'
      : 'Page ' + Math.min(val.page, jobs[s.id][2]) + '/' + jobs[s.id][2],
  )
  text($('#file'), jobs[s.id][1])
  text($('#copies b'), String(val.qty > 1 ? Math.max(0, val.qty - val.copy + 1) : val.qty).padStart(2, '0'))
  text($('#status'), s.status)
  text(
    $('#path'),
    s.fault >= 0 ? '' : s.mode === 'feed' || s.mode === 'hold' ? Math.ceil(s.progress * 100) + '%' : '',
  )
  text(
    $('#feed b'),
    s.mode === 'feed' ? 'Pause' : s.mode === 'hold' ? 'Resume' : s.fault >= 0 ? 'Clear' : 'Feed',
  )
  $('#feed').classList.toggle('ready', !s.busy && s.mode === 'idle')
  $('#back').disabled = $('#jam').disabled = !s.canSteal
  $('#fault').classList.toggle('on', s.fault >= 0)
  $('.readout').classList.toggle('alert', s.fault >= 0 || s.mode === 'jam')
  $('#actionkeys')
    .querySelectorAll('button')
    .forEach((b) => {
      if (b.id !== 'back' && b.id !== 'jam') b.disabled = !!s.transition
    })
  let msg = hintTimer > 0 ? manualHint : ''
  if (!msg && s.scene === 'door' && s.mode === 'idle' && !s.timerSet)
    msg = innerWidth < 635 ? 'Tap Feed to start' : 'Feed the first page  ·  Space'
  if (s.mode === 'jam') msg = 'Clearing jam…'
  if (s.scene === 'rush' && s.mode === 'idle' && !s.busy && s.printed && s.queue.length > 1)
    msg = 'Select a job on the display  ·  Q'
  if (s.scene === 'deadline' && s.remaining <= 10 && !s.transition)
    msg = 'Meeting starts in ' + Math.ceil(s.remaining) + 's'
  if (s.transition === 'removal') msg = 'Two faults confirmed. You’ve been replaced.'
  if (s.scene === 'trick' && s.believed && !s.transition)
    msg = s.looking ? 'Martin is watching again' : 'Martin is turning around…'
  if (s.scene === 'cv' && s.seen && s.cvCancel > 0 && s.fault === 4) msg = 'Nina is looking for Door C'
  if (s.inspection && s.retest && !s.transition) msg = 'One fault confirmed  ·  Retest'
  if (s.scene === 'cv' && s.cvCancel > 0 && !s.transition && s.fault !== 4)
    msg = 'Nina is reaching for Cancel'
  if (s.scene === 'deadline' && !s.transition && s.remaining < 10) text($('#patience .tip'), msg)
  if (s.scene === 'tomorrow' && s.mode === 'idle' && !s.transition && s.fault < 0)
    msg = 'Final page · Feed to label cardboard Martin'
  if (s.scene === 'poster' && s.mode === 'idle' && !s.transition && s.fault < 0)
    msg = 'You fooled IT · Feed Ruth’s poster'
  if (s.transition === 'report') msg = ''
  text(
    $('#hint'),
    briefing ||
      (s.inspection && s.transition !== 'removal') ||
      (!patiencePanel.hidden && (innerWidth <= 880 || s.scene === 'deadline' || innerHeight > innerWidth))
      ? ''
      : msg,
  )
  text($('#subtitle strong'), cc ? sound.who : '')
  text($('#subtitle span'), cc ? sound.caption : '')
  const note = s.ending || s.scene === 'poster' || s.scene === 'report' ? '' : s.stats.note
  $('#sticky').hidden = !note
  text($('#sticky'), note)
  $('#fade').style.opacity =
    s.scene === 'removal'
      ? s.blackout
      : s.transition === 'removal'
        ? 0
        : s.transition && s.busy < 0.63
          ? 1 - s.busy / 0.63
          : Math.max(0, 1 - s.age / 0.48)
}
let previous = 0
function frame(ms) {
  let dt = previous ? Math.min(0.13, (ms - previous) / 1000) : 0.016
  previous = ms
  if (!document.hidden && !started) sound.update(dt, s)
  if (!paused && !document.hidden) {
    if (started) {
      for (let n = dt; n > 0; n -= 1 / 60) {
        if (briefing && s.age >= 1.2) break
        s.update(Math.min(n, 1 / 60))
      }
      sound.update(dt, s, (n) => world.pan(n))
      renderUI(dt)
    }
    world.update(dt, s, sound)
  }
  requestAnimationFrame(frame)
}
try {
  world = stage($('#office'))
  $('#jump').hidden = !Object.keys(save.chapters).length
  world.update(0.016, s, sound)
  $('#loading').hidden = true
  sound.enterTitle()
  if (document.hidden) sound.pause(true)
  updateSoundButton()
  requestAnimationFrame(frame)
} catch (err) {
  console.error(err)
  $('#loading').textContent =
    'This office needs WebGL 2. Open it in a browser with hardware acceleration enabled.'
}
