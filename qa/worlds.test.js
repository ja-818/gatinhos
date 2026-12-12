import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { worlds } from '../site/worlds.js'
import { names } from '../site/names.js'

test('12 worlds with 240 individually named kittens', () => {
  assert.equal(worlds.length, 12)
  assert.equal(names.length, worlds.length)
  assert.equal(new Set(names.flat()).size, 240)
})
worlds.forEach(([title, data], i) => {
  test(title, () => {
    for (const dir of ['art', 'thumb']) assert.ok(existsSync('site/' + dir + '/' + (i + 1) + '.webp'))
    assert.equal(data.length, 20)
    assert.equal(names[i].length, 20)
    assert.equal(new Set(data.map((k) => k[3])).size, 20)
    for (const [j, [x, y, w, pose, angle = 0, cut = 0]] of data.entries()) {
      assert.ok(existsSync('site/cats/' + pose + '.webp'))
      assert.ok(w >= 15 && w <= 40)
      assert.ok(x >= w / 2 && x <= 800 - w / 2 && y >= w * 1.2 && y <= 1200)
      assert.ok(cut >= 0 && cut <= 0.25 && Math.abs(angle) <= 35)
      for (const [a, b, size] of data.slice(0, j)) {
        assert.ok(Math.hypot(x - a, y - b) > (w + size) * 0.6)
      }
    }
  })
})
