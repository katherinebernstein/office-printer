import { jobs, results, promotion, promotionAt, extraPages } from './shift.js'
import { format, scorecard, formulas, highlight, jobBonus } from './score.js'
const el = (parent, tag, className, text) => {
  const node = document.createElement(tag)
  if (className) node.className = className
  if (text != null) node.textContent = text
  parent.append(node)
  return node
}
const line = (parent, style, copy) => el(parent, 'div', style, copy)

const verdict = {
  reliable: [
    'You won',
    'Retained',
    'Reliable',
    'Try a fault while Martin looks away. Clear it before he turns back, then print perfectly.',
  ],
  permanent: [
    'Best ending',
    'Retained',
    'Requires supervision',
    'Try printing perfectly for Martin the whole time. Facilities rewards reliability.',
  ],
  replaced: [
    'You lost',
    'Replaced',
    'Beyond repair',
    'Let Martin see clean pages. Save the trouble for when he looks away.',
  ],
}
export function review(content, stats, save, final) {
  const { total, totals, rows, rating, retained } = scorecard(stats)
  const ending = final ? stats.ending : ''
  const page = line(content, 'review')
  const letterhead = line(page, 'letterhead')
  el(letterhead, 'strong', '', 'Dobbins & Pike')
  el(letterhead, 'span', '', document.getElementById('tagline').textContent)
  el(letterhead, 'b', '', 'Equipment Performance Review')
  const outcome = line(page, 'review-outcome')
  const copy = line(outcome, '')
  line(copy, 'review-kicker', final ? 'Shift complete   /   4F–02' : 'Shift in progress   /   4F–02')
  el(copy, 'h3', '', final ? results[ending][0] : 'Your misery score')
  if (final) {
    const [label, employment] = verdict[ending]
    const stamp = line(outcome, 'stamp' + (retained ? '' : ' fired'))
    el(stamp, 'b', '', label)
    el(stamp, 'span', '', employment)
    line(page, 'review-body', results[ending][1])
    if (ending === 'reliable')
      line(page, 'punchline', 'Your reward? ' + format(extraPages) + ' more pages to print.')
  } else {
    line(
      page,
      'review-body',
      'Ruin as many days as you can. Keep your job for a 500-point bonus. Two faults in front of Martin get you replaced.',
    )
  }
  const score = line(page, 'score-strip')
  const big = line(score, '')
  line(big, 'review-kicker', 'Total misery inflicted')
  const totalText = el(big, 'strong', '', format(total))
  el(totalText, 'small', '', ' pts')
  const grade = line(score, '')
  line(grade, 'review-kicker', 'Performance rating')
  line(grade, 'rating', rating)
  if (save.best != null) line(grade, 'best', 'Personal best   ' + format(save.best) + ' pts')
  const lower = line(page, 'review-columns')
  const ledger = line(lower, 'ledger')
  for (const [group, name] of Object.entries(formulas)) {
    const head = line(ledger, 'subtotal')
    el(head, 'strong', '', name)
    el(head, 'b', '', format(totals[group]))
    const items = rows.filter((r) => r.group === group)
    if (!items.length)
      line(ledger, 'empty', group === 'misery' ? 'No incidents recorded.' : 'No lasting effects reported.')
    for (const r of items) {
      const entry = line(ledger, 'entry')
      el(entry, 'span', '', r.label)
      el(entry, 'b', '', r.amount ? (r.count > 1 ? r.count + ' × ' + r.unit : '+' + r.unit) : '0')
    }
  }
  const notes = line(lower, 'assessment')
  if (final) {
    line(notes, 'review-kicker', 'Management’s assessment')
    line(notes, 'manager', verdict[ending][2])
    line(notes, 'review-kicker', 'Actual contribution')
    line(notes, 'redpen', highlight(stats))
    line(notes, 'review-kicker', 'Next shift')
    line(notes, 'tip-text', verdict[ending][3])
  } else {
    line(notes, 'review-kicker', 'Ways to earn points')
    for (const tip of [
      '+50 per jam or page snatched in reach.',
      '+100 per person pushed to five bars.',
      '+500 if Dave misses the start of the meeting.',
      'Get people to apologize, beg or invent new office procedures for bonuses.',
    ])
      line(notes, 'tip-text', tip)
  }
  const foot = line(page, 'review-log')
  el(foot, 'span', '', format(stats.sheets) + ' sheets delivered')
  el(foot, 'span', '', save.endings.length + ' of 3 endings found')
}

// On pause, the queue, audio and scene all stop on the same beat.
export function promotionPanel(container, go) {
  const box = line(container, 'promotion-paper')
  const win = line(box, 'win-copy')
  line(win, 'review-kicker', 'IT inspection   /   Ticket closed')
  el(win, 'h2', '', 'You won.')
  line(win, 'win-claim', 'You kept your job.')
  const why = line(win, 'win-why')
  line(win, 'keep-bonus', '+' + jobBonus + ' pts   /   Job retained')
  const offer = line(box, 'offer')
  line(offer, 'review-kicker', 'Facilities   /   Promotion notice')
  el(offer, 'h2', '', 'Congratulations!')
  line(offer, 'win-claim', 'You’re the default printer for three floors.')
  const list = line(offer, 'promotion-list')
  const documentName = line(list, 'review-kicker', jobs.default[3] + '   /   ' + jobs.default[2] + ' pages')
  const pending = promotion.map(({ floor, department, copies }) => {
    const row = line(list, 'queue-job')
    el(row, 'b', '', 'Floor ' + floor + ' · ' + department)
    el(row, 'span', '', copies + ' copies')
    el(row, 'b', '', format(jobs.default[2] * copies) + ' pp.')
    return row
  })
  const total = line(offer, 'queue-total')
  const sum = el(total, 'strong')
  el(total, 'span', '', ' more pages to print')
  const kicker = line(offer, 'paperless', 'Please consider the environment before printing this notice.')
  const button = el(container, 'button', 'view-review', 'View review →')
  button.onclick = go
  let last = -1
  return (s) => {
    const count = promotion.filter((job) => job.at <= s.age).length
    const step = s.age < promotionAt ? 0 : count + 1
    if (s.age < 0.2) last = -1
    if (last === step) return
    last = step
    why.textContent = s.stats.failed
      ? 'Martin caught one fault. He needed two to replace you.'
      : 'Martin couldn’t find a single fault.'
    win.hidden = step !== 0
    offer.hidden = step === 0
    documentName.hidden = total.hidden = count === 0
    let pages = 0
    pending.forEach((node, i) => {
      node.hidden = i >= count
      if (i < count) pages += promotion[i].copies * jobs.default[2]
    })
    sum.textContent = format(pages)
    kicker.hidden = pages !== extraPages
  }
}
