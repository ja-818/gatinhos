import { names } from './names.js'
import { worlds } from './worlds.js'
import { icon } from './icons.js'
import { camera } from './camera.js'
import { unlock, mute, meow, bell } from './audio.js'

const $ = (selector) => document.querySelector(selector)
const pic = (i) => 'cats/' + i + '.webp'
const key = 'miaulua-1'
function load() {
  try {
    return JSON.parse(localStorage.getItem(key))
  } catch {}
}
const state = load() || { world: 0, progress: {}, muted: false }
const save = () => {
  try {
    localStorage.setItem(key, JSON.stringify(state))
  } catch {}
}
const nameOf = (i) => names[state.world][i]
let progress, kitties, combo, lastFind, toastTimer, winTimer, comboTimer, marked
const cam = camera($('main'), $('#scene'), tap)
document.querySelectorAll('[data-icon]').forEach((el) => (el.innerHTML = icon(el.dataset.icon)))
function toast(msg, ms = 1800) {
  clearTimeout(toastTimer)
  $('#toast').textContent = msg
  $('#toast').classList.add('show')
  toastTimer = setTimeout(() => $('#toast').classList.remove('show'), ms)
}
function sound() {
  mute(state.muted)
  $('#sound').innerHTML = icon(state.muted ? 'muted' : 'sound')
  $('#sound').setAttribute('aria-pressed', String(!state.muted))
}
$('#sound').onclick = () => {
  unlock()
  state.muted = !state.muted
  sound()
  if (!state.muted) bell(880)
  save()
}
function renderScore() {
  const n = progress.found.length
  $('#count').textContent = n
  $('#meter div').style.width = n * 5 + '%'
}
function play(level) {
  clearTimeout(winTimer)
  $('#streak').replaceChildren()
  enchant(level)
  clearMark()
  $('#toast').classList.remove('show')
  $('#combo').hidden = true
  state.world = level
  progress = state.progress[level] ??= { found: [], hints: 0, best: 0, stars: 0 }
  combo = lastFind = 0
  const [title, data] = worlds[level]
  $('#level').textContent = 'Mundo ' + String(level + 1).padStart(2, '0')
  $('h1').textContent = title
  $('#art').src = 'art/' + (level + 1) + '.webp'
  document.body.style.setProperty('--scene', 'url("' + $('#art').src + '")')
  $('#cats').replaceChildren()
  kitties = data.map(([x, y, w, pose, r = 0, clip = 0], i) => {
    const el = document.createElement('div')
    el.className = 'kitty'
    el.style.cssText = `left:${x}px;top:${y}px;width:${w}px;transform:translate(-50%,${(clip - 1) * 100}%) rotate(${r}deg);clip-path:inset(0 0 ${clip * 100}% 0)`
    el.innerHTML = `<img alt="" src="${pic(pose)}">`
    el.hidden = progress.found.includes(i)
    $('#cats').append(el)
    return { x, y, w, pose, el, i }
  })
  $('#portrait img').src = pic(kitties[progress.found.at(-1)]?.pose ?? 0)
  cam.reset()
  hintState()
  renderScore()
  save()
}
function fly(kitty, x, y) {
  const rect = $('#portrait').getBoundingClientRect()
  const p = new Image()
  p.src = pic(kitty.pose)
  p.style.cssText = `pointer-events:none;position:fixed;z-index:4;left:${x - 28}px;top:${y - 28}px;width:56px;height:56px;object-fit:contain`
  document.body.append(p)
  p.animate(
    [
      { transform: 'scale(.4)' },
      { transform: 'translateY(-34px) scale(1.35) rotate(-12deg)', offset: 0.35 },
      {
        transform: `translate(${rect.left + rect.width / 2 - x}px,${rect.top + rect.height / 2 - y}px)`,
      },
    ],
    { duration: 640, easing: 'ease-in-out' },
  ).onfinish = () => {
    p.remove()
    if (!kitties.includes(kitty)) return
    $('#portrait img').src = p.src
    $('#portrait').animate([{ transform: 'scale(1.3)' }, { transform: 'scale(1)' }], 300)
  }
}
function sparkle(x, y, n = 15, r = 75, parent = document.body) {
  for (let i = 0; i < n; i++) {
    const s = document.createElement('span'),
      a = (i / n) * 6.28,
      d = (0.5 + Math.random()) * r
    s.textContent = i % 2 ? '✦' : '★'
    s.style.cssText = `position:fixed;z-index:6;pointer-events:none;left:${x - 9}px;top:${y - 9}px;color:${['#fff', '#ffcc47', '#ff99c4'][i % 3]};text-shadow:0 0 5px #ff7626;font-size:20px`
    parent.append(s)
    s.animate(
      [
        { transform: 'scale(.5)' },
        { opacity: 1, offset: 0.5 },
        {
          transform: `translate(${Math.sin(a) * d}px,${Math.cos(a) * d}px) rotate(105deg) scale(.1)`,
          opacity: 0,
        },
      ],
      { duration: 450 + Math.random() * 400, easing: 'ease-out' },
    ).onfinish = () => s.remove()
  }
}
function tap(x, y, z, cx, cy) {
  let kitten,
    nearest = Infinity
  for (const k of kitties) {
    if (k.el.hidden) continue
    const dist = Math.hypot(x - k.x, y - k.y + k.w * 0.43)
    if (dist < nearest && dist <= Math.max(18 / z, k.w * 0.62)) {
      kitten = k
      nearest = dist
    }
  }
  if (!kitten) {
    if (x >= 0 && x <= 800 && y >= 0 && y <= 1200) ripple(cx, cy)
    return false
  }
  const now = Date.now()
  combo = now - lastFind < 6500 ? combo + 1 : 1
  lastFind = now
  progress.best = Math.max(combo, progress.best)
  if (!state.muted) meow(combo)
  if (combo === 3)
    $('#meter').animate([{ boxShadow: '0 0 18px 6px #ffce59' }, { boxShadow: 'none' }], 650)
  if (marked === kitten) clearMark()
  kitten.el.hidden = true
  progress.found.push(kitten.i)
  save()
  renderScore()
  sparkle(cx, cy)
  fly(kitten, cx, cy)
  announce(kitten)
  if (progress.found.length === 20) complete()
  return true
}
const dialog = $('dialog')
const panel = $('#panel')
const mod = (i) => (i + worlds.length) % worlds.length
const collected = (i) => (state.progress[i]?.stars ? 20 : state.progress[i]?.found.length || 0)
const total = () => worlds.reduce((sum, _, i) => sum + collected(i), 0)
const label = (i) => 'Mundo ' + String(i + 1).padStart(2, '0')
function title(top, text) {
  return `<div class="eyebrow"><i></i>${top}<i></i></div><h2 id="modalTitle">${text}</h2>`
}
function stars(n) {
  return `<span class="stars" aria-label="${n} de 3 estrelas">${[1, 2, 3].map((i) => `<span class="${i <= n ? 'lit' : ''}">★</span>`).join('')}</span>`
}
function open(content) {
  panel.innerHTML = content
  if (!dialog.open) dialog.showModal()
  panel.scrollTop = 0
}
$('#close').onclick = () => dialog.close()
dialog.onclick = (e) => {
  if (e.target === dialog) dialog.close()
}
function enter(i) {
  dialog.close()
  play(i)
  if (progress.found.length === 20) report(true)
}
function map() {
  const score = Object.values(state.progress).reduce((sum, p) => sum + p.stars, 0)
  open(
    title('Miaulua', 'Mundos') +
      `
    <div class="line">${total()} / 240 gatinhos <b>★ ${score} / 36</b></div>
    <div class="worlds">${worlds
      .map(
        ([name], i) => `
      <button class="world ${i === state.world ? 'current' : ''}" data-world="${i}">
        <img src="thumb/${i + 1}.webp" alt="">
        <span class="number">${i + 1}</span>
        <strong>${name}</strong>
        <span class="line">${stars(state.progress[i]?.stars || 0)} ${state.progress[i]?.found.length || 0}/20</span>
      </button>`,
      )
      .join('')}</div>
    <p>Toque no contador de gatinhos para ver como ganhar estrelas.</p>`,
  )
  for (const btn of panel.querySelectorAll('.world')) btn.onclick = () => enter(+btn.dataset.world)
  const current = $('.current')
  if (current.offsetTop + current.offsetHeight > panel.clientHeight)
    panel.scrollTop = current.offsetTop - 80
}
$('#map').onclick = map
function album(page) {
  const [name, data] = worlds[page]
  open(
    title('Álbum', 'Meus gatinhos') +
      `
    <div class="line">${total()} / 240 gatinhos <b>${collected(page)} / 20 aqui</b></div>
    <div class="switch"><button class="round" aria-label="Anterior">‹</button>
      <div><small>${label(page)}</small><h3>${name}</h3></div>
      <button class="round" aria-label="Seguinte">›</button>
    </div>
    <div class="grid">${data
      .map(([, , , pose], i) => {
        const found = state.progress[page]?.stars || state.progress[page]?.found.includes(i)
        return found
          ? `<button data-cat="${i}" style="--hue:${(pose * 67 + page * 21) % 360}"><img src="${pic(pose)}" alt="">${names[page][i]}</button>`
          : '<div class="secret"><span>?</span>···</div>'
      })
      .join('')}</div>
    <button class="primary" id="go">${collected(page) === 20 ? 'Ver mundo' : 'Procurar aqui'}</button>`,
  )
  $('.switch button:first-child').onclick = () => album(mod(page - 1))
  $('.switch button:last-child').onclick = () => album(mod(page + 1))
  $('#go').onclick = () => enter(page)
  for (const b of panel.querySelectorAll('[data-cat]'))
    b.onclick = () => {
      if (!state.muted) meow(1)
      b.querySelector('img').animate(
        [
          { transform: 'scale(1.3) rotate(-9deg)' },
          { transform: 'rotate(8deg)' },
          { transform: 'none' },
        ],
        400,
      )
    }
}
$('#album').onclick = () => album(state.world)
function announce(kitten) {
  clearTimeout(comboTimer)
  const bar = $('#combo')
  const rect = $('#scene').getBoundingClientRect()
  const nearTop = rect.top + (kitten.y * rect.width) / 800 < $('main').getBoundingClientRect().top + 90
  bar.classList.toggle('low', nearTop)
  bar.innerHTML = `<img alt="" src="${pic(kitten.pose)}">${nameOf(kitten.i)}${combo > 1 ? ` <b>Combo ×${combo}</b>` : ''}`
  bar.hidden = false
  bar.animate([{ opacity: 0, scale: '.75' }, { opacity: 1, scale: '1.1' }, { scale: 1 }], 270)
  $('#streak').innerHTML = '<i></i>'
  comboTimer = setTimeout(() => {
    bar.hidden = true
  }, 1800)
}
function complete() {
  $('#streak').replaceChildren()
  progress.earned = 1 + Number(progress.hints <= 3) + Number(progress.best >= 3)
  progress.stars = Math.max(progress.stars, progress.earned)
  save()
  hintState()
  winTimer = setTimeout(() => {
    $('#combo').hidden = true
    if (!state.muted)
      [523, 659, 784, 1046, 1318, 1568, 2093].forEach((hz, i) => bell(hz, i * 0.095, 0.65))
    report(true)
    for (let i = 0; i < 4; i++)
      setTimeout(() => {
        if (dialog.open)
          sparkle(
            innerWidth * (0.25 + Math.random() * 0.5),
            innerHeight * (0.22 + Math.random() * 0.47),
            18,
            130,
            dialog,
          )
      }, i * 220)
  }, 780)
}
function report(done) {
  const next = Array.from({ length: worlds.length - 1 }, (_, i) => mod(state.world + 1 + i)).find(
    (i) => collected(i) < 20,
  )
  const all = done && total() === 240
  const score = done ? progress.earned : 0
  const proof = (yes, text) => `<li class="${yes ? 'won' : ''}">${text}</li>`
  open(`<div class="report ${done ? 'win' : ''}">
    ${title(label(state.world), all ? '240 em casa!' : done ? 'Todos em casa!' : 'Como jogar')}
    ${
      done
        ? `<div class="parade">${progress.found
            .slice(-5)
            .map((i) => `<img alt="" src="${pic(kitties[i].pose)}">`)
            .join('')}</div>
      ${stars(score)}
      <p>${all ? 'Você encontrou todos os gatinhos de Miaulua!' : 'Você encontrou os 20 gatinhos!'}</p>`
        : '<p>Arraste para explorar. Use dois dedos ou toque duas vezes para ampliar. Toque nos gatinhos para levá-los ao álbum.</p>'
    }
    <ul>
      ${proof(done, 'Encontre os 20 gatinhos')}
      ${proof(done && progress.hints <= 3, 'Termine com até 3 dicas')}
      ${proof(progress.best >= 3, 'Faça um combo de 3 ou mais')}
    </ul>
    <div class="line">Dicas usadas · ${progress.hints} <b>Melhor combo ×${progress.best}</b></div>
    ${done ? '' : '<p>Para manter o combo, encontre outro gatinho antes que a barra dourada acabe.</p>'}
    <button class="primary" id="continue">${done ? (all ? 'Ver álbum' : 'Próximo mundo') : 'Continuar'}</button>
    <button class="secondary" id="atlas">Mundos</button>
    ${done ? '<button class="secondary" id="again">Jogar de novo</button>' : ''}
  </div>`)
  $('#continue').onclick = () => (done ? (all ? album(state.world) : enter(next)) : dialog.close())
  $('#atlas').onclick = map
  if (done)
    $('#again').onclick = () => {
      Object.assign(progress, { found: [], best: 0, hints: 0 })
      enter(state.world)
    }
}
$('#tray').onclick = () => report(progress.found.length === 20)
function clearMark() {
  $('.halo')?.remove()
  marked = null
}
let cooldown
function hintState() {
  clearTimeout(cooldown)
  const left = Math.ceil(((progress.ready || 0) - Date.now()) / 1000)
  const finished = progress.found.length === 20
  $('#hint span').innerHTML = finished ? '★' : left > 0 ? left + 's' : icon('hint')
  $('#hint').lastChild.textContent = finished ? 'Final' : 'Dica'
  $('#hint').disabled = !finished && left > 0
  if (!finished && left > 0) cooldown = setTimeout(hintState, 500)
}
$('#hint').onclick = () => {
  if (progress.found.length === 20) return report(true)
  const targets = kitties.filter((k) => !k.el.hidden)
  clearMark()
  marked = targets[Math.floor(Math.random() * targets.length)]
  const { x, y, w } = marked
  cam.focus(x, y - w * 0.43)
  const halo = document.createElement('div')
  halo.className = 'halo'
  halo.style.cssText = `left:${x}px;top:${y - w * 0.43}px`
  $('#scene').append(halo)
  setTimeout(() => halo.remove(), 6500)
  progress.hints++
  progress.ready = Date.now() + 25000
  hintState()
  save()
  if (!state.muted) {
    unlock()
    bell(740)
    bell(989, 0.08)
  }
}
sound()
play(state.world)
if (progress.found.length === 20) report(true)
else if (!state.intro) {
  state.intro = true
  save()
  toast('Encontre os gatinhos! Use dois dedos para ampliar.', 4500)
  $('main').addEventListener('pointerdown', () => $('#toast').classList.remove('show'), { once: true })
}

if ('serviceWorker' in navigator && !location.search.includes('dev')) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(console.warn))
}

function ripple(x, y) {
  const ring = document.createElement('div')
  ring.className = 'ripple'
  ring.style.left = x + 'px'
  ring.style.top = y + 'px'
  document.body.append(ring)
  ring.animate(
    [
      { opacity: 0.9, scale: 0.35 },
      { opacity: 0, scale: 1.2 },
    ],
    330,
  ).onfinish = () => ring.remove()
}

// Sparing, slow seasonal effects in front of the illustration.
function enchant(level) {
  const layer = $('#magic')
  layer.replaceChildren()
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  layer.className = [
    'petal',
    'glow',
    'glint',
    'glint',
    'snow',
    'bubble',
    'glint',
    'glow',
    'glint',
    'glint',
    'glow',
    'confetti',
  ][level]
  for (let i = 0; i < 12; i++) {
    const mote = document.createElement('i')
    mote.style.cssText = `left:${(i * 59 + 13) % 100}%;top:${(i * 27 + 5) % 100}%;animation-delay:-${i * 2.7}s;animation-duration:${5 + (i % 6)}s;--drift:${i % 2 ? 30 : -30}px`
    layer.append(mote)
  }
}
