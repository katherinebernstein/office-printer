const stock = { ticket: 'Work order', roll: 'Printout', pad: 'Desk pad' }
const serial = (n) => String(n).padStart(2, '0')
const ticks = ['M2 10Q5 13 8 17Q13 7 22 1', 'M3 11L8 16Q16 4 21 3', 'M3 9Q7 11 9 17L20 2']
// All three versions use the same ordered list and the same persistent discoveries.
export function serviceList(content, entries, save, remember) {
  const tasks = Object.entries(entries)
  const total = tasks.filter(([key]) => save.found.includes(key)).length
  const buttons = document.createElement('div')
  buttons.className = 'stocks'
  buttons.setAttribute('role', 'group')
  buttons.setAttribute('aria-label', 'Service list style')
  const paper = document.createElement('article')
  paper.className = 'paper'
  paper.tabIndex = 0
  paper.setAttribute('aria-label', 'Service list')
  const meta = document.createElement('div')
  meta.className = 'form-head'
  const icon = document.querySelector('.brand svg').cloneNode(true)
  icon.setAttribute('aria-hidden', 'true')
  meta.innerHTML = `<div class="form-brand"><b>Dobbins &amp; Pike</b><em>Facilities</em></div>
    <div class="form-title">Service list</div>
    <div class="file-number">Unit 4F–02 <i></i> Copy room</div>
    <div class="ink-count" aria-label="${total} of ${tasks.length} completed"><strong>${serial(total)} / ${tasks.length}</strong><span>${total === tasks.length ? 'All done' : 'Checked'}</span></div>`
  meta.querySelector('.form-brand').prepend(icon)
  paper.append(meta)
  const cols = document.createElement('div')
  cols.className = 'form-cols'
  cols.innerHTML = '<span>No.</span><span>Service items</span><span>Done</span>'
  cols.setAttribute('aria-hidden', 'true')
  const list = document.createElement('ol')
  for (const [i, [id, label]] of tasks.entries()) {
    const done = save.found.includes(id)
    const row = document.createElement('li')
    row.innerHTML = `<span class="num" aria-hidden="true">${serial(i + 1)}</span>
       <span class="item">${label}</span>
       <span class="tick" role="img" aria-label="${done ? 'Completed' : 'Open'}">
         ${done ? '<svg viewBox="0 0 24 20" aria-hidden="true"><path d="' + ticks[i % 3] + '"/></svg>' : ''}</span>`
    if (done) row.className = 'done'
    list.append(row)
  }
  const sign = document.createElement('div')
  sign.className = 'file-note'
  sign.innerHTML = '<span>Keep on file between shifts.</span><b>DP–14 &nbsp; REV. 03</b>'
  paper.append(cols, list, sign)
  function select(id) {
    content.dataset.stock = id
    for (const el of buttons.children) el.setAttribute('aria-pressed', el.value === id ? 'true' : 'false')
  }
  for (const [id, label] of Object.entries(stock)) {
    const b = document.createElement('button')
    b.type = 'button'
    b.textContent = label
    b.value = id
    b.onclick = () => {
      select(id)
      save.stock = id
      remember()
    }
    buttons.append(b)
  }
  content.append(buttons, paper)
  select(Object.hasOwn(stock, save.stock) ? save.stock : 'ticket')
}
