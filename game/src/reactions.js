// Memory belongs to a person in the queue, not to the copier. Switching jobs
// shouldn't make Helen inherit Dave's temper or forget her own last request.
export function patience() {
  return {
    level: 0,
    last: '',
    at: -Infinity,
    said: new Set(),
    trays: [0, 0, 0],
    steals: 0,
    beeps: 0,
    jams: 0,
    held: false,
    turn: 0,
    copies: 0,
    leaving: 0,
  }
}
export function respond(s, kind, value) {
  const p = s.job.temper
  const who = s.person
  const recent = s.age - p.at < 8 ? p.last : ''
  if (s.ending || s.transition) return
  if (s.inspection && !['ding', 'hold', 'copies'].includes(kind)) return
  if (s.inspection && who !== 'martin' && kind === 'copies') return
  const repeat = recent === kind
  const say = (...choices) => {
    for (let ref of choices) {
      if (!ref) continue
      const id = ref.includes('-') ? ref : who + '-' + ref
      if (p.said.has(id)) continue
      p.said.add(id)
      s.event('say', id, 'reaction')
      break
    }
  }
  let weight = 1
  if (kind === 'copies') {
    if (value === 1) {
      if (p.copies && ['nina', 'dave'].includes(who)) say('one')
      weight = 0
    } else if (who === 'ruth' && s.id === 'wifi') say('wifi')
    else if (value === 40 && ['nina', 'dave'].includes(who)) say('forty', 'copies')
    else say('copies')
    if (p.copies > 1) weight = 0
    p.copies = value
  }
  if (kind === 'tray') {
    const count = ++p.trays[value],
      different = p.trays.filter(Boolean).length
    if (who === 'ruth') {
      if (count >= 3) say('08', '09')
      else if (count === 2) say('09')
      else if (different === 3) say('all')
      else if (different === 2) say('next', 'tray')
      else say(value === 2 ? 'third' : 'tray')
    } else if (who === 'dave') {
      say(count > 1 && 'same', different === 3 && 'all', different > 1 && 'next', 'tray')
    } else say('tray')
  }
  if (kind === 'cyan') {
    if (who === 'ruth') say(s.id === 'wifi' ? 'wifi' : '01')
    else say('cyan', who === 'dave' && 'cyanagain')
  }
  if (kind === 'door') {
    if (who === 'nina' && s.cvCancel > 0) say('cancel', 'door')
    else say(who === 'ruth' ? '03' : 'door')
  }
  if (kind === 'hold') {
    p.held = true
    if (who !== 'nina' || s.progress > 0.36) say('hold')
  }
  if (kind === 'early') {
    p.held = false
    weight = 0
    if (who === 'dave' && s.progress > 0.19) say('early')
  }
  if (kind === 'back') {
    weight = 2
    ++p.steals
    if (who === 'dave') {
      if (p.steals === 2) s.setting = 1
      if (p.steals === 3) {
        s.say('dave-10')
        const job = s.job
        s.after(2.65, () => {
          if (s.job === job && !s.transition) {
            s.shy = true
            s.stats.apology = true
            s.say('dave-12')
          }
        })
        s.after(6.5, () => {
          if (s.job === job && !s.transition) {
            s.shy = true
            if (!s.busy && s.mode === 'idle' && p.last === 'back') s.say('dave-11')
            s.ritual = 7
          }
        })
      } else if (s.scene === 'deadline' && s.remaining < 14) say('last', '04')
      else if (p.steals < 3)
        say(p.held && 'held', recent === 'ding' && 'false', p.steals === 1 ? '03' : '04', '04')
      else say('quit')
    }
    if (who === 'ruth') say(p.held && 'held', p.steals > 1 && 'again', 'back', 'held')
    if (who === 'helen' || who === 'nina') say(p.held && 'held', 'back', who === 'nina' ? '02' : '05')
    p.held = false
  }
  if (kind === 'jam') {
    p.held = false
    weight = 2
    p.jams++
    if (who === 'dave') say(recent === 'back' && 'jamming', p.jams > 1 && 'jamagain', value && 'fold', 'jam')
    if (who === 'ruth')
      say(s.scene === 'poster' && 'poster', p.jams > 1 && 'jamagain', value && 'fold', 'jam')
    if (who === 'nina') say(value && 'fold', 'jam', '02')
    if (who === 'helen') say('jam', '05')
  }
  if (kind === 'ding') {
    const jam = s.mode === 'jam' || recent === 'jam'
    const fault = s.fault >= 0
    p.beeps++
    if (who === 'dave') {
      if (jam) say('jingle', 'empty')
      else if (recent === 'back') say('after', 'false')
      else say(p.beeps > 1 && 'empty', 'ding', 'false')
    } else if (who === 'ruth') say((fault || jam || repeat) && 'false', 'ding', 'false')
    else if (who === 'nina') {
      if (!s.seen) say((jam || fault || p.copies > 1) && 'false', p.beeps > 1 && 'more', 'ding', '07')
    } else if (who === 'helen') say(jam && 'false', p.beeps > 2 && 'again', p.beeps > 1 && '08', 'ding')
    else if (who === 'martin') say((jam || fault) && 'false', p.beeps > 1 && 'again', 'ding')
  }
  if (!['hold', 'early'].includes(kind)) {
    p.last = kind
    p.at = s.age
  }
  if (s.inspection || s.scene === 'poster') return
  if (!weight) return
  p.level = Math.min(5, p.level + weight)
  s.mood = Math.min(4, p.level)
  if (who === 'helen' && p.level >= 3 && !p.said.has('helen-06')) {
    p.said.add('helen-06')
    const job = s.job
    s.after(1.35, () => {
      if (s.job === job && !s.transition) {
        s.say('helen-06')
        s.found('please')
      }
    })
  }
  if (p.level === 5 && !p.leaving && s.scene !== 'deadline') {
    p.leaving = who === 'dave' && p.steals === 3 ? 8.4 : 3.1
    const name = who[0].toUpperCase() + who.slice(1)
    if (s.canLeave && !s.stats.fedUp.includes(name)) s.stats.fedUp.push(name)
    s.event('fedUp', who)
  }
}

export function advice(s) {
  if (s.transition) return ''
  const p = s.job.temper
  if (s.inspection) {
    if (!s.looking) return 'He’s looking away. Now try Take back.'
    if (s.retest) return 'One more fault and you’re replaced. Feed a clean page.'
    if (s.believed) return 'He’s back. Finish the page cleanly.'
    return 'Let the page print. Two faults and you’re replaced.'
  }
  if (p.leaving)
    return s.mode === 'jam'
      ? 'That did it. They’re walking away.'
      : s.mode === 'feed'
        ? 'One last chance to give them the page.'
        : 'Giving up. Feed a page now or let them walk.'
  if (s.mode === 'jam') return 'Ding while the page is stuck for +1 frustration.'
  if (s.fault >= 0) return 'Ding during the fault, or Feed to clear it.'
  if (s.scene === 'deadline') return 'Take back page six as Dave reaches for it.'
  if (s.scene === 'cv' && s.job.qty === 1 && !p.level && s.mode === 'idle')
    return 'Try changing Copies while Helen gets coffee.'
  if (s.mode === 'hold') return 'Take it back now, or resume with Feed.'
  if (s.mode === 'feed')
    return s.progress > 0.68
      ? 'Take back now for +2 frustration!'
      : 'Wait for their hand, or Jam for +2 frustration.'
  if (s.scene === 'rush' && s.queue.length > 1 && !p.level)
    return 'Choose a job on the display to change who’s waiting.'
  if (p.last === 'back') return 'Ding with an empty tray for +1 frustration.'
  if (p.last === 'ding') return 'Choose a fake Fault for +1 frustration.'
  if (p.last === 'tray') return 'Try asking for another tray.'
  return 'Feed a page, then take it back as they reach.'
}
