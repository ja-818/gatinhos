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
  const url = process.env.URL || 'http://127.0.0.1:4831/'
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
    await touch('Move', [[x + dx, y + dy]])
    await touch('End')
  }
  const box = (sel) => page.locator(sel).boundingBox()
  const wait = (ms) => page.waitForTimeout(ms)
  const screen = (name) => page.screenshot({ path: 'shots/' + name + '.jpg', quality: 95 })
  const score = async () => Number(await page.locator('#count').textContent())
  const read = () => page.evaluate(() => JSON.parse(localStorage.getItem('miaulua-1')))
  const ready = () =>
    page.evaluate(async () => {
      await document.fonts.ready
      await Promise.all(Array.from(document.images, (i) => i.decode()))
    })
  await page.goto(url, { waitUntil: 'domcontentloaded' })
  await ready()
  await screen('intro')
  await page.tap('#sound')
  await page.tap('#hint')
  await wait(670)
  assert.ok(await page.isDisabled('#hint'))
  const first = await box('.halo')
  await page.touchscreen.tap(first.x + first.width / 2, first.y + first.height / 2)
  assert.equal(await score(), 1)
  assert.equal(await page.evaluate(() => window.notes.length), 0)
  await page.reload()
  await ready()
  assert.equal(await score(), 1)
  assert.equal(await page.locator('#sound').getAttribute('aria-pressed'), 'false')
  await page.tap('#sound')
  await page.tap('#map')
  await page.tap('[data-world="0"]')
  await ready()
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
  assert.ok(zoomed.width > base.width * 3)
  await drag(130, 200)
  const moved = await box('#scene')
  assert.ok(Math.abs(moved.x - zoomed.x - 130) < 1 && Math.abs(moved.y - zoomed.y - 200) < 1)
  console.log('Mute, hint, reload, zoom, pan OK', base.width, zoomed.width)
  await screen('zoom')
  await page.evaluate(() => localStorage.removeItem('miaulua-1'))
  await page.reload()
  for (const [w, [name, data]] of worlds.entries()) {
    await ready()
    assert.equal(await page.locator('h1').textContent(), name)
    await screen('world' + (w + 1))
    for (let i = 0; i < data.length; i++) {
      const kitten = page.locator('.kitty').nth(i)
      assert.ok(await kitten.isVisible())
      let x, y
      for (let tries = 0; tries < 4; tries++) {
        const b = await kitten.boundingBox()
        assert.ok(b.width > 5 && b.height > 4)
        x = b.x + b.width / 2
        y = b.y + b.height * 0.45
        if (x > 4 && x < 386 && y > 70 && y < 752) break
        await drag(x < 195 ? 200 : -200, 0)
      }
      assert.ok(x > 0 && x < 390 && y > 66 && y < 757, [w, i, x, y].join(','))
      const before = await score()
      await page.touchscreen.tap(x, y)
      assert.equal(await score(), before + 1, 'miss ' + [w, i, x, y])
      assert.ok(await kitten.isHidden())
      if (w === 0 && before === 0) {
        await wait(800)
        assert.ok(await page.evaluate(() => window.peak > 0.01))
        assert.ok(
          (await page.locator('#portrait img').getAttribute('src')).endsWith(
            'cats/' + data[i][3] + '.webp',
          ),
        )
        await screen('found')
      }
    }
    await page.waitForSelector('.win')
    const state = await read()
    assert.equal(state.progress[w].stars, 3)
    console.log(name, await score(), 'audio events', await page.evaluate(() => window.notes.length))
    if (!w || w === 11) {
      await wait(1000)
      await screen('won' + w)
    }
    await page.tap('#continue')
  }
  assert.equal(await page.evaluate(() => window.notes.length), 240)
  await wait(400)
  await screen('album')
  assert.equal(await page.locator('[data-cat]').count(), 20)
  await page.tap('#go')
  await page.tap('#again')
  assert.equal(await score(), 0)
  await page.tap('#album')
  assert.equal(await page.locator('[data-cat]').count(), 20)
  await page.tap('#close')
  await page.evaluate(async () => await navigator.serviceWorker.ready)
  console.log(
    'Precached',
    await page.evaluate(
      async () =>
        (await (await caches.open((await caches.keys()).find((k) => k.startsWith('miaulua-')))).keys())
          .length,
    ),
  )
  await page.context().setOffline(true)
  await page.reload()
  await ready()
  await page.tap('#map')
  await page.tap('[data-world="4"]')
  await ready()
  assert.equal(await score(), 20)
  assert.deepEqual(errors, [])
  console.log('Replay, collection and offline OK')
} finally {
  await browser.close()
}
