// Sample data. Added transactions and saved forms stay in localStorage.
const load = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback } catch { return fallback } }
const save = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* storage unavailable */ } }

const months = [['Aug', 14200, 9800], ['Sep', 15800, 10100], ['Oct', 15100, 10400], ['Nov', 17600, 11200]]
const tx = load('tx', [
  ['2026-12-03', 'Website orders', 'Income', 8200], ['2026-12-05', 'Shop rent', 'Expense', 2400],
  ['2026-12-12', 'Wholesale payment', 'Income', 10700], ['2026-12-15', 'Salaries', 'Expense', 7200],
  ['2026-12-20', 'Marketing', 'Expense', 1100], ['2026-12-22', 'Supplies', 'Expense', 900],
])
const customers = [['Olive Cafe', 'owner@olive.example', 6400], ['North Print', 'hello@north.example', 3900], ['Cedar Market', 'buy@cedar.example', 8600]]
const products = [['Gift box', 25, 140], ['Coffee blend', 12, 310], ['Ceramic mug', 9, 95]]
const orders = [['#1041', 'Olive Cafe', 'Delivered', 540], ['#1042', 'Cedar Market', 'Processing', 1250], ['#1043', 'North Print', 'Delivered', 320]]
const invoices = [['INV-201', 'Olive Cafe', '2026-12-10', 'Paid', 1800], ['INV-202', 'Cedar Market', '2027-01-09', 'Pending', 2600], ['INV-203', 'North Print', '2026-12-15', 'Overdue', 950]]
const budgets = [['Rent', 2400, 2400], ['Salaries', 7200, 8000], ['Marketing', 1100, 1000], ['Supplies', 900, 1500]]

const money = (n) => '$' + n.toLocaleString('en-US', { maximumFractionDigits: 2 })
const sum = (type) => tx.filter((t) => t[2] === type).reduce((total, t) => total + t[3], 0)

// textContent keeps typed text from being read as HTML
function fill(name, rows) {
  document.querySelector(`[data-table="${name}"]`).replaceChildren(...rows.map((row) => {
    const tr = document.createElement('tr')
    for (const cell of row) {
      const td = document.createElement('td')
      td.className = 'py-2 pr-4'
      td.textContent = cell
      tr.append(td)
    }
    return tr
  }))
}

function render() {
  const income = sum('Income')
  const expense = sum('Expense')
  const unpaid = invoices.filter((i) => i[3] !== 'Paid').reduce((total, i) => total + i[4], 0)
  document.querySelector('#kpis').innerHTML = [['Income (Dec)', income], ['Expenses (Dec)', expense], ['Profit (Dec)', income - expense], ['Unpaid invoices', unpaid]]
    .map(([label, value]) => `<article class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"><h2 class="text-sm text-slate-500">${label}</h2><p class="mt-1 text-2xl font-bold">${money(value)}</p></article>`).join('')

  const rows = [...tx].reverse().map((t) => [t[0], t[1], t[2], money(t[3])])
  fill('all', rows)
  fill('recent', rows.slice(0, 5))

  const all = [...months, ['Dec', income, expense]]
  fill('report', all.map(([m, i, e]) => [m, money(i), money(e), money(i - e)]))
  const totalIncome = all.reduce((total, [, i]) => total + i, 0)
  const totalExpense = all.reduce((total, [, , e]) => total + e, 0)
  const totalProfit = totalIncome - totalExpense
  const averageProfit = totalProfit / all.length
  const best = all.reduce((top, row) => row[1] - row[2] > top[1] - top[2] ? row : top, all[0])
  document.querySelector('#analyticsIncome').textContent = money(totalIncome)
  document.querySelector('#analyticsProfit').textContent = money(totalProfit)
  document.querySelector('#analyticsMargin').textContent = `${(totalProfit / totalIncome * 100).toFixed(1)}% net margin for this period`
  document.querySelector('#analyticsAverage').textContent = money(averageProfit)
  document.querySelector('#analyticsBest').textContent = `${best[0]} had the highest profit (${money(best[1] - best[2])})`
  document.querySelector('#analyticsInsight').textContent = `Income exceeded expenses in all ${all.length} months. The business kept ${(totalProfit / totalIncome * 100).toFixed(1)} cents of each dollar earned, with ${best[0]} bringing in the highest monthly profit.`

  const chart = document.querySelector('#analyticsChart')
  const chartMax = Math.max(1, ...all.flatMap(([, i, e]) => [i, e]))
  const scale = Math.ceil(chartMax / 4 / 1000) * 1000
  const axisMax = scale * 4
  const top = 24
  const bottom = 242
  const plotHeight = bottom - top
  const groupWidth = 132
  const bars = all.map(([month, monthIncome, monthExpense], index) => {
    const center = 92 + index * groupWidth
    const incomeHeight = monthIncome / axisMax * plotHeight
    const expenseHeight = monthExpense / axisMax * plotHeight
    const incomeY = bottom - incomeHeight
    const expenseY = bottom - expenseHeight
    return `<rect x="${center - 31}" y="${incomeY.toFixed(1)}" width="28" height="${incomeHeight.toFixed(1)}" rx="5" fill="#047857"><title>${month} income: ${money(monthIncome)}</title></rect><rect x="${center + 3}" y="${expenseY.toFixed(1)}" width="28" height="${expenseHeight.toFixed(1)}" rx="5" fill="#cbd5e1"><title>${month} expenses: ${money(monthExpense)}</title></rect><text x="${center}" y="270" text-anchor="middle" fill="#64748b" font-size="13">${month}</text>`
  }).join('')
  const grid = Array.from({ length: 5 }, (_, index) => {
    const value = axisMax - scale * index
    const y = top + plotHeight * index / 4
    return `<line x1="48" y1="${y}" x2="686" y2="${y}" stroke="#e2e8f0" stroke-dasharray="3 5"/><text x="40" y="${y + 4}" text-anchor="end" fill="#64748b" font-size="11">${value === 0 ? '$0' : `$${value / 1000}k`}</text>`
  }).join('')
  chart.innerHTML = `<title id="chartTitle">Monthly income and expenses</title><desc id="chartDesc">Grouped bar chart comparing income and expenses from August through December.</desc>${grid}${bars}`
}

fill('customers', customers.map(([n, e, t]) => [n, e, money(t)]))
fill('products', products.map(([n, p, s]) => [n, money(p), s]))
fill('orders', orders.map(([a, b, c, d]) => [a, b, c, money(d)]))
fill('invoices', invoices.map(([a, b, c, d, e]) => [a, b, c, d, money(e)]))
document.querySelector('#budgetList').innerHTML = budgets.map(([name, spent, limit]) =>
  `<article class="rounded-xl border border-slate-200 bg-white p-5"><h2 class="font-semibold">${name}</h2><p class="my-2 text-sm ${spent > limit ? 'text-red-700' : 'text-slate-500'}">${money(spent)} of ${money(limit)}${spent > limit ? ' (over budget)' : ''}</p><progress class="w-full accent-brand-600" max="${limit}" value="${spent}" aria-label="${name} budget used"></progress></article>`).join('')

document.querySelector('#txForm').addEventListener('submit', (event) => {
  event.preventDefault()
  const data = new FormData(event.target)
  const today = new Date().toLocaleDateString('en-CA')
  tx.push([today, data.get('desc'), data.get('type'), Number(data.get('amount'))])
  save('tx', tx)
  event.target.reset()
  render()
})

for (const form of document.querySelectorAll('form.save')) {
  const key = form.closest('section').id
  const saved = load(key, {})
  for (const [name, value] of Object.entries(saved)) {
    const input = form.elements[name]
    if (!input || input.type === 'file') continue
    if (input.type === 'checkbox') input.checked = Boolean(value)
    else input.value = value
  }
  if (key === 'profile') {
    const picker = form.elements.avatarFile
    const preview = document.querySelector('#profilePreview')
    const removeButton = document.querySelector('#removeAvatar')
    let avatar = saved.avatar || ''
    let avatarChanged = false
    const placeholder = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><rect width="80" height="80" rx="40" fill="#e2e8f0"/><circle cx="40" cy="30" r="14" fill="#94a3b8"/><path d="M14 75c2-17 12-25 26-25s24 8 26 25" fill="#94a3b8"/></svg>')}`
    preview.src = avatar || placeholder
    picker.addEventListener('change', () => {
      const file = picker.files[0]
      if (!file) return
      if (!file.type.startsWith('image/') || file.size > 5 * 1024 * 1024) {
        picker.value = ''
        form.querySelector('[role="status"]').textContent = 'Choose an image smaller than 5 MB.'
        return
      }
      preview.src = URL.createObjectURL(file)
      avatarChanged = true
      form.querySelector('[role="status"]').textContent = ''
    })
    removeButton.addEventListener('click', () => {
      picker.value = ''
      avatar = ''
      avatarChanged = true
      preview.src = placeholder
      form.querySelector('[role="status"]').textContent = 'Photo will be removed when you save.'
    })
    form.addEventListener('submit', async (event) => {
      event.preventDefault()
      const data = Object.fromEntries(new FormData(form).entries())
      delete data.avatarFile
      data.weeklySummary = form.elements.weeklySummary.checked
      if (avatarChanged && picker.files[0]) {
        try {
          const bitmap = await createImageBitmap(picker.files[0])
          const canvas = document.createElement('canvas')
          const scale = Math.min(1, 400 / Math.max(bitmap.width, bitmap.height))
          canvas.width = Math.round(bitmap.width * scale)
          canvas.height = Math.round(bitmap.height * scale)
          canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height)
          avatar = canvas.toDataURL('image/jpeg', 0.82)
          bitmap.close()
        } catch {
          form.querySelector('[role="status"]').textContent = 'That image could not be loaded. Try another photo.'
          return
        }
      }
      if (avatar) data.avatar = avatar
      else delete data.avatar
      save(key, data)
      avatarChanged = false
      form.querySelector('[role="status"]').textContent = 'Profile saved on this device.'
    })
    continue
  }
  form.addEventListener('submit', (event) => {
    event.preventDefault()
    save(key, Object.fromEntries(new FormData(form)))
    form.querySelector('[role="status"]').textContent = 'Saved on this device.'
  })
}

// Views are chosen by the address hash, such as dashboard.html#invoices
const views = [...document.querySelectorAll('.view')]
const menu = document.querySelector('#side')
const button = document.querySelector('#menuBtn')
function show() {
  const id = views.some((v) => v.id === location.hash.slice(1)) ? location.hash.slice(1) : 'overview'
  views.forEach((v) => { v.hidden = v.id !== id })
  document.querySelectorAll('#side a').forEach((a) => {
    if (a.hash === '#' + id) a.setAttribute('aria-current', 'page')
    else a.removeAttribute('aria-current')
  })
  menu.classList.add('hidden')
  button.setAttribute('aria-expanded', 'false')
}
button.addEventListener('click', () => button.setAttribute('aria-expanded', String(!menu.classList.toggle('hidden'))))
addEventListener('hashchange', show)
document.querySelector('#print').addEventListener('click', () => print())
render()
show()
