import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { worlds } from '../site/worlds.js'
import { mkdirSync } from 'node:fs'
mkdirSync('shots', { recursive: true })
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium' })
try {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 2,
  })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (['warning', 'error'].includes(m.type())) console.log(m.text())
  })
  page.setDefaultTimeout(15000)
  await page.addInitScript(() => {
    // Observe real audio graph output and the pitch sweep of every cat.
    window.notes = []
    window.peak = 0
    const link = AudioNode.prototype.connect
    AudioNode.prototype.connect = function (...args) {
      if (args[0] === this.context.destination) {
        const meter = this.context.createAnalyser()
        const buf = new Float32Array(meter.fftSize)
        link.call(this, meter)
        setInterval(() => {
          meter.getFloatTimeDomainData(buf)
          window.peak = Math.max(window.peak, ...buf)
        }, 15)
      }
      return link.apply(this, args)
    }
    const start = OscillatorNode.prototype.start
    OscillatorNode.prototype.start = function (...args) {
      if (this.type === 'sawtooth') window.notes.push(this.context.state)
      return start.apply(this, args)
    }
  })
  const url = process.env.URL || 'http://127.0.0.1:4832/'
  const client = await page.context().newCDPSession(page)
  const touch = (type, coords = []) =>
    client.send('Input.dispatchTouchEvent', {
      type: 'touch' + type,
      touchPoints: coords.map(([x, y], id) => ({ x, y, id })),
    })
  async function drag(dx, dy) {
    const x = 195 - dx / 2,
      y = 407 - dy / 2
    await touch('Start', [[x, y]])
    for (let step = 1; step <= 10; step++) {
      await touch('Move', [[x + (dx * step) / 10, y + (dy * step) / 10]])
      await page.waitForTimeout(20)
    }
    await page.waitForTimeout(140)
    await touch('End')
  }
  const box = (sel) => page.locator(sel).boundingBox()
  const wait = (ms) => page.waitForTimeout(ms)
  const screen = (name) => page.screenshot({ path: 'shots/' + name + '.jpg', quality: 95 })
  const score = async () => parseInt(await page.locator('#number').textContent())
  const key = 'miaulua-paisagens-1'
  const read = () => page.evaluate((key) => JSON.parse(localStorage.getItem(key)), key)
  const ready = async () => {
    await page.waitForSelector('#hint:enabled')
    await page.evaluate(() => document.fonts.ready)
    await wait(400)
  }
  await page.goto(url)
  await ready()
  await page.evaluate(() =>
    localStorage.setItem(
      'miaulua-1',
      JSON.stringify({ muted: true, progress: { 0: { found: [1, 2] }, 2: { stars: 2, found: [] } } }),
    ),
  )
  await page.evaluate((k) => localStorage.removeItem(k), key)
  await page.reload()
  await ready()
  assert.equal((await read()).sound, false)
  const initial = await box('#scene')
  assert(initial.width > 390 * 1.45 && initial.height > (await box('main')).height * 1.45)
  const visited = (await read()).seen[0].length
  assert(visited > 0 && visited < 18 * 32)
  await drag(80, 110)
  await wait(480)
  const panned = await box('#scene')
  assert(Math.abs(panned.x - initial.x - 80) < 1 && Math.abs(panned.y - initial.y - 110) < 1)
  assert((await read()).seen[0].length > visited)
  await page.tap('#overview')
  const chart = await box('#chart')
  await screen('overview')
  await page.touchscreen.tap(chart.x + chart.width - 10, chart.y + chart.height - 10)
  await wait(640)
  const afterMap = await box('#scene')
  assert(afterMap.x < initial.x && afterMap.y < initial.y)
  for (let i = 0; i < 20; i++) {
    await page.tap('#hint')
    if (await page.isVisible('#direction')) break
  }
  await wait(600)
  assert(await page.isVisible('#direction'))
  assert.deepEqual(await box('#scene'), afterMap)
  await screen('direction')
  await page.tap('#overview')
  await page.tap('#fit')
  await wait(640)
  assert(await page.isVisible('#ring'))
  assert(!(await page.isVisible('#direction')))
  const coverage = (await read()).seen[0].length
  await page.reload()
  await ready()
  assert((await read()).seen[0].length >= coverage)
  await page.tap('#hint')
  await wait(680)
  assert.deepEqual(await box('#scene'), initial)
  const halo = await box('.halo')
  assert(halo.width >= 47)
  await screen('hint')
  await page.touchscreen.tap(halo.x + halo.width / 2, halo.y + halo.height / 2)
  assert.equal(await score(), 1)
  assert(await page.isHidden('#ring'))
  assert(await page.isVisible('.flight'))
  await page.waitForSelector('.flight', { state: 'detached' })
  assert.equal(await page.evaluate(() => window.notes.length), 0)
  await page.reload()
  await ready()
  assert.equal(await score(), 1)
  await page.tap('#album')
  await page.tap('#change')
  assert.equal(await page.locator('.past').count(), 2)
  await page.tap('#forward')
  await page.tap('#forward')
  assert.equal(await page.locator('.past').count(), 20)
  await page.tap('#close')
  await page.tap('#sound')
  assert.equal(await page.locator('#bed').getAttribute('aria-pressed'), 'false')
  await page.tap('#bed')
  await wait(900)
  assert(await page.evaluate(() => window.peak > 0.0001))
  await page.tap('#close')
  await page.tap('#map')
  await page.tap('[data-i="11"]')
  await ready()
  await page.tap('#sound')
  await page.tap('#bed')
  await page.tap('#close')
  const base = await box('#scene')
  await touch('Start', [
    [150, 400],
    [240, 400],
  ])
  for (let r = 55; r <= 145; r += 10)
    await touch('Move', [
      [195 - r, 400],
      [195 + r, 400],
    ])
  await touch('End')
  const zoomed = await box('#scene')
  assert(zoomed.width > base.width * 3)
  await drag(130, 200)
  const moved = await box('#scene')
  assert(Math.abs(moved.x - zoomed.x - 130) < 1 && Math.abs(moved.y - zoomed.y - 200) < 1)
  await screen('zoom')
  console.log('Archive, save, hint, mute, ambience, pinch and drag passed')
  await page.evaluate((k) => {
    localStorage.removeItem(k)
    localStorage.removeItem('miaulua-1')
  }, key)
  await page.reload()
  for (const [n, { title, spots }] of worlds.entries()) {
    if (n) {
      await page.tap('#next')
      await page.tap('[data-i="' + n + '"]')
    }
    await ready()
    assert.equal(await page.locator('h1').textContent(), title)
    await screen('start' + (n + 1))
    await page.tap('#overview')
    await page.tap('#fit')
    await wait(640)
    await screen('world' + (n + 1))
    const scene = await box('#scene')
    const main = await box('main')
    for (const [i, [x, y]] of spots.entries()) {
      const cx = scene.x + (scene.width * x) / 720,
        cy = scene.y + (scene.height * y) / 1280
      assert(cx > 0 && cx < 390 && cy > main.y && cy < main.y + main.height)
      await page.touchscreen.tap(cx, cy)
      assert.equal(await score(), i + 1)
      assert.equal((await read()).found[n].at(-1), i)
      if (n === 0 && i === 0) {
        await wait(600)
        assert(await page.evaluate(() => window.peak > 0.01))
        assert(await page.isVisible('.flight'))
        await screen('found')
        await page.waitForSelector('.flight', { state: 'detached' })
      }
      if (n === 0 && i === 1) {
        const frame = await page.evaluate(() => {
          const flight = document.querySelector('.flight')
          const a = flight.getAnimations()[0]
          a.pause()
          a.currentTime = 1140
          return [flight, document.querySelector('#bag')].map((el) => {
            const r = el.getBoundingClientRect()
            return [r.left + r.width / 2, r.top + r.height / 2]
          })
        })
        assert(Math.hypot(frame[0][0] - frame[1][0], frame[0][1] - frame[1][1]) < 5)
        await page.evaluate(() => document.querySelector('.flight').getAnimations()[0].play())
      }
    }
    await page.waitForSelector('#collection')
    assert((await read()).complete[n])
    console.log(title, await score(), 'meows', await page.evaluate(() => window.notes.length))
  }
  assert.equal(await page.evaluate(() => window.notes.length), 240)
  await screen('complete')
  await page.tap('#collection')
  assert.equal(await page.locator('.gallery canvas').count(), 20)
  await screen('album')
  await page.tap('#prev')
  await page.tap('[data-id="3"]')
  await ready()
  await wait(650)
  assert.equal((await read()).page, 10)
  assert((await box('#scene')).width > 1000)
  await page.tap('#count')
  await page.tap('#again')
  await ready()
  assert.equal(await score(), 0)
  await page.tap('#album')
  assert.equal(await page.locator('.gallery canvas').count(), 20)
  await page.tap('#close')
  await page.evaluate(async () => await navigator.serviceWorker.ready)
  await page.context().setOffline(true)
  await page.reload()
  await ready()
  await page.tap('#map')
  await page.tap('[data-i="7"]')
  await ready()
  assert.equal(await score(), 20)
  assert.deepEqual(errors, [])
  console.log('All 240 kittens, collection, replay and offline play passed')
} finally {
  await browser.close()
}
