import { worlds } from './worlds.js'
import { archive } from './archive.js'
import { names } from './names.js'
import { camera } from './camera.js'
import { paint } from './paint.js'
import { ambience, meow, bell, unlock } from './audio.js'

const $ = (s) => document.querySelector(s)
const art = $('#art'),
  scene = $('#scene'),
  box = $('dialog'),
  content = $('#content')
const key = 'miaulua-paisagens-1'
let state, originalSave
try {
  originalSave = JSON.parse(localStorage.getItem('miaulua-1'))
  state = JSON.parse(localStorage.getItem(key))
} catch {}
state ??= {
  page: 0,
  sound: !originalSave?.muted,
  found: worlds.map(() => []),
  complete: worlds.map(() => false),
}
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(state))
  } catch {}
}
let world,
  found,
  ready = false,
  bed = false,
  marked = -1,
  finish
const cam = camera($('main'), scene, tap)
const mutedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches
const soundIcon = () => {
  $('#sound').innerHTML =
    `<svg viewBox="0 0 24 24"><path d="M3 9H7L12 4V20L7 15H3Z"/><path d="${state.sound || bed ? 'M16 8Q20 12 16 16M19 5Q26 12 19 19' : 'M16 9L22 15M16 15L22 9'}"/></svg>`
}
function score() {
  $('#number').innerHTML = found.length + ' <span>/ 20</span>'
  $('#hint').disabled = !ready
  $('#album').disabled = !ready
  $('#hint').lastChild.nodeValue = found.length === 20 ? 'Fim' : 'Dica'
}
function circle(cls, x, y, w) {
  const d = document.createElement('div')
  d.className = cls
  d.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${w}px`
  $('#marks').appendChild(d)
  return d
}
function mark(i) {
  const [x, y, w] = world.spots[i]
  circle('mark', x, Math.min(1273, y + w * 0.53), 8)
}
async function play(page) {
  clearTimeout(finish)
  box.close()
  ready = false
  state.page = page
  save()
  world = worlds[page]
  found = state.found[page]
  score()
  $('#message')
    .getAnimations()
    .forEach((a) => a.cancel())
  $('#marks').replaceChildren()
  marked = -1
  scene.style.opacity = '0'
  $('h1').textContent = world.title
  $('#num').textContent = String(page + 1).padStart(2, '0')
  if (bed) ambience(page, bed)
  const image = new Image()
  image.src = 'art/' + (page + 1) + '.webp'
  try {
    await image.decode()
  } catch {
    if (state.page !== page) return
    open(
      'A paisagem não carregou',
      '<p>Confira a conexão e tente novamente.</p><button class="primary" id="retry">Tentar novamente</button>',
    )
    $('#retry').onclick = () => play(page)
    return
  }
  if (state.page !== page) return
  paint(art, image, world.spots)
  found.forEach(mark)
  cam.reset()
  scene.style.opacity = '1'
  scene.animate([{ opacity: 0 }, { opacity: 1 }], mutedMotion ? 0 : 360)
  ready = true
  score()
}
function tap(x, y, scale) {
  if (!ready) return false
  let index = -1,
    nearest = Infinity
  world.spots.forEach(([u, v, w], i) => {
    const d = Math.hypot(x - u, y - v)
    if (d < nearest && d < Math.max(16 / scale, w * 0.55) && !found.includes(i)) {
      nearest = d
      index = i
    }
  })
  if (index === -1) return false
  if (marked === index) clearHint()
  found.push(index)
  if (found.length === 20) state.complete[state.page] = true
  save()
  score()
  if (state.sound) meow()
  const [u, v, w] = world.spots[index]
  mark(index)
  const bloom = circle('bloom', u, v, Math.max(w, 34 / scale))
  bloom.animate(
    [
      { opacity: 0.95, scale: '.75' },
      { opacity: 0, scale: '1.85' },
    ],
    { duration: mutedMotion ? 0 : 1400, easing: 'ease-out' },
  ).onfinish = () => bloom.remove()
  const label = $('#message')
  label.getAnimations().forEach((a) => a.cancel())
  label.textContent = names[state.page][index]
  label.animate(
    [{ opacity: 0 }, { opacity: 0.98, offset: 0.2 }, { opacity: 0.98, offset: 0.72 }, { opacity: 0 }],
    2300,
  )
  if (found.length === 20)
    finish = setTimeout(() => {
      if (!box.open) report()
    }, 1800)
  return true
}
function clearHint() {
  $('.halo')?.remove()
  marked = -1
}
$('#hint').onclick = () => {
  if (!ready) return
  if (found.length === 20) return report()
  const remaining = world.spots.map((_, i) => i).filter((i) => !found.includes(i))
  const next = remaining[(remaining.indexOf(marked) + 1) % remaining.length]
  clearHint()
  marked = next
  const [x, y, w] = world.spots[next]
  cam.focus(x, y)
  circle('halo', x, y, Math.max(w * 1.45, 61))
  if (state.sound) {
    unlock()
    bell(660, 0, 1, 0.12)
  }
}
function open(title, body) {
  content.innerHTML = `<div class="label">Miaulua</div><h2 id="heading">${title}</h2>${body}`
  if (!box.open) box.showModal()
  content.scrollTop = 0
}
$('#close').onclick = () => box.close()
box.onclick = (e) => {
  if (e.target === box) box.close()
}
$('#map').onclick = () => {
  open(
    'Paisagens',
    '<p>' +
      total() +
      ' de 240 gatos no álbum</p>' +
      worlds
        .map(
          ({ title, style }, i) =>
            `<button class="choice" data-i="${i}"><img src="art/${i + 1}.webp" alt=""><div><small>${style}</small><h3>${title}</h3><small>${state.found[i].length} / 20</small></div></button>`,
        )
        .join(''),
  )
  for (const b of content.querySelectorAll('.choice')) b.onclick = () => play(+b.dataset.i)
}
function sound() {
  const option = (id, name, on) =>
    `<button id="${id}" class="option" aria-pressed="${on}">${name}<span></span></button>`
  open('Sons', option('voice', 'Miados e notas', state.sound) + option('bed', world.sound, bed))
  $('#voice').onclick = () => {
    state.sound = !state.sound
    if (state.sound) meow()
    save()
    soundIcon()
    sound()
  }
  $('#bed').onclick = () => {
    bed = !bed
    ambience(state.page, bed)
    soundIcon()
    sound()
  }
}
$('#sound').onclick = sound
const collected = (page) => (state.complete[page] ? 20 : state.found[page].length)
const total = () => worlds.reduce((n, _, i) => n + collected(i), 0)
function portrait(canvas, i, page, source) {
  const [x, y, w] = worlds[page].spots[i]
  const d = Math.max(w * 1.6, 42) * 2
  canvas.width = canvas.height = 200
  canvas
    .getContext('2d')
    .drawImage(
      source,
      Math.max(0, Math.min(x * 2 - d / 2, source.width - d)),
      Math.max(0, Math.min(y * 2 - d / 2, source.height - d)),
      d,
      d,
      0,
      0,
      200,
      200,
    )
}
function controls(page, original) {
  const count = original ? oldFinds(page).length : collected(page)
  const title = original ? archive[page][0] : worlds[page].title
  return `<div id="pages"><button aria-label="Anterior" id="prev">‹</button><div>${title}<br><small>${count} / 20</small></div><button aria-label="Seguinte" id="forward">›</button></div>`
}
function oldFinds(page) {
  const p = originalSave?.progress?.[page]
  return p?.stars ? Array.from({ length: 20 }, (_, i) => i) : p?.found || []
}
const hasArchive = archive.some((_, page) => oldFinds(page).length)
async function album(page = state.page, original = false) {
  const items = worlds[page].spots
    .map((_, i) => {
      if (original && oldFinds(page).includes(i))
        return `<button class="past"><img alt="" src="cats/${archive[page][1][i]}.webp">${names[page][i]}</button>`
      if (!original && (state.found[page].includes(i) || state.complete[page]))
        return `<button data-id="${i}"><canvas></canvas>${names[page][i]}</button>`
      return '<div><div class="empty"></div>·</div>'
    })
    .join('')
  open(
    original ? 'Primeiro álbum' : 'Álbum',
    controls(page, original) +
      `<div class="gallery">${items}</div>` +
      (hasArchive
        ? `<button class="center" id="change">${original ? 'Voltar ao álbum de paisagens' : 'Ver meu primeiro álbum'}</button>`
        : ''),
  )
  $('#prev').onclick = () => album((page + 11) % 12, original)
  $('#forward').onclick = () => album((page + 1) % 12, original)
  if (hasArchive)
    $('#change').onclick = () =>
      album(original ? state.page : archive.findIndex((_, i) => oldFinds(i).length), !original)
  const grid = $('.gallery')
  if (original) {
    for (const b of grid.querySelectorAll('button'))
      b.onclick = () => {
        if (state.sound) meow()
      }
    return
  }
  if (collected(page) === 0) return
  let source = art
  if (page !== state.page || !ready) {
    const img = new Image()
    img.src = 'art/' + (page + 1) + '.webp'
    await img.decode()
    if (!box.open || !grid.isConnected) return
    source = document.createElement('canvas')
    paint(source, img, worlds[page].spots)
  }
  for (const b of grid.querySelectorAll('[data-id]')) {
    const i = +b.dataset.id
    portrait(b.querySelector('canvas'), i, page, source)
    b.onclick = async () => {
      if (state.sound) meow()
      box.close()
      if (page !== state.page || !ready) await play(page)
      if (page === state.page && ready) cam.focus(...world.spots[i])
    }
  }
}
$('#album').onclick = () => album()

function report() {
  if (found.length < 20) {
    open(
      world.title,
      `<p>Alguns gatos se escondem na luz. Outros, nas sombras e nos desenhos da paisagem.</p><p>Use dois dedos para ampliar e arraste para explorar. Toque em cada gato para guardá-lo no álbum.</p><button class="primary" id="resume">Continuar</button>`,
    )
    $('#resume').onclick = () => box.close()
    return
  }
  open(
    total() === 240 ? 'Todos os 240 gatos' : 'Todos por aqui',
    `<p>Você encontrou os vinte gatos desta paisagem.</p><button class="primary" id="collection">Folhear o álbum</button><button class="center" id="next">Outras paisagens</button><button class="center" id="again">Procurar de novo</button>`,
  )
  $('#collection').onclick = () => album()
  $('#next').onclick = $('#map').onclick
  $('#again').onclick = () => {
    found.length = 0
    play(state.page)
  }
}
$('#count').onclick = report
soundIcon()
const requested = Number(location.search.slice(1))
play(worlds[requested - 1] ? requested - 1 : state.page)

if ('serviceWorker' in navigator && !location.search.includes('dev')) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(console.warn))
}
document.addEventListener('visibilitychange', () => {
  if (bed) ambience(state.page, !document.hidden)
})
