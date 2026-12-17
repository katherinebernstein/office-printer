// Only this shift's events count. Discoveries saved from earlier shifts never pay twice.
export const format = (n) => n.toLocaleString('en-US')
export const formulas = {
  misery: 'Office misery',
  damage: 'Psychological damage',
  security: 'Job security',
}
export const jobBonus = 500
export function scorecard(stats) {
  const rows = []
  const found = (key) => stats.found.includes(key)
  function credit(group, key, label, unit, count = 1) {
    if (count) rows.push({ group, key, label, unit, count, amount: unit * count })
  }
  const incident = (...args) => credit('misery', ...args)
  const damage = (...args) => credit('damage', ...args)
  incident('miss', 'Snatched a page from reaching hands', 50, stats.misses)
  incident('jam', 'Jammed a sheet', 50, stats.jams)
  if (stats.late) incident('late', 'Made Dave late for the board meeting', 500)
  if (found('trays')) incident('trays', 'Sent someone to all three trays', 150)
  if (found('cyan')) incident('cyan', 'Demanded cyan for a black-and-white job', 100)
  if (found('exposed')) incident('exposed', 'Showed Nina’s résumé to her boss', 300)
  if (found('forty')) incident('forty', 'Printed 40 copies of Nina’s résumé', 400)
  if (found('crossed')) incident('crossed', 'Slipped the Wi-Fi password into the board pack', 300)
  for (const person of stats.fedUp || [])
    incident('temper-' + person, 'Pushed ' + person + ' to the limit', 100)
  incident('walkout', 'Made someone abandon a print job', 150, stats.walkouts || 0)
  if (stats.apology) damage('apology', 'Made Dave apologize to the office', 250)
  if (found('please')) damage('please', 'Got Helen to say “please”', 250)
  if (stats.note) damage('note', 'Ruth wrote “' + stats.note + '”', 200)
  if (found('teach')) damage('teach', 'Someone followed Ruth’s instructions', 300)
  if (found('proof')) damage('proof', 'Passed the color test with “no cyan”', 150)
  if (stats.ending === 'permanent') damage('tape', 'Convinced Ruth to make a cardboard Martin', 1000)
  const retained = stats.ending === 'permanent' || stats.ending === 'reliable'
  const status = stats.failed >= 2 ? 'Replaced' : stats.failed ? 'Got away with it' : 'Completely innocent'
  const faults = stats.failed + ' of 2 faults confirmed'
  credit(
    'security',
    'job',
    stats.ending ? status + ' · ' + faults : faults + ' · Keep your job for +500',
    retained ? jobBonus : 0,
  )
  const totals = { misery: 0, damage: 0, security: 0 }
  for (const row of rows) totals[row.group] += row.amount
  const total = totals.misery + totals.damage + totals.security
  const rating =
    total >= 3500
      ? 'Hostile Work Environment'
      : total >= 2300
        ? 'Outstanding Nuisance'
        : total >= 1200
          ? 'Exceeds Irritations'
          : total >= 700
            ? 'Meets Irritations'
            : total > 0
              ? 'Minor Inconvenience'
              : 'Employee of the Month'
  return { rows, totals, total, rating, retained, status }
}

export function highlight(s) {
  if (s.twisted) return 'Dave adjusted the cardboard man before he questioned the printer.'
  if (s.found.includes('forty')) return 'Nina asked for one confidential copy. You made forty.'
  if (s.found.includes('crossed')) return 'The board now has the guest Wi-Fi password in writing.'
  if (s.apology) return 'You pulled the page away. Dave apologized.'
  if (s.found.includes('teach')) return 'Ruth’s guess is now office procedure.'
  if (s.late) return 'The board meeting started without Dave.'
  if (s.found.includes('please')) return 'Helen said “please.” No one thought to record it.'
  if (s.found.includes('exposed')) return 'Helen found out Nina was job hunting. From you.'
  if (s.found.includes('proof')) return 'The cyan came back the moment IT arrived.'
  if (s.misses)
    return s.misses === 1
      ? 'One employee caught a handful of air.'
      : format(s.misses) + ' empty grabs. The paper was right there.'
  if (s.jams)
    return s.jams === 1
      ? 'One sheet went in. It stayed in.'
      : format(s.jams) + ' jams in one morning. A productive use of paper.'
  if (s.fedUp?.length) return s.fedUp[0] + ' ran out of patience before you ran out of paper.'
  if (s.note) return 'Ruth put your new operating instructions in writing.'
  if (s.found.includes('trays')) return 'Someone checked every paper tray on your say-so.'
  if (s.found.includes('cyan')) return 'You demanded cyan to print black ink.'
  return 'No measurable disruption. A worrying trend.'
}
