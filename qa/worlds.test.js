import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { worlds } from '../site/worlds.js'
import { names } from '../site/names.js'

test('12 worlds with 240 individually named kittens', () => {
  assert.equal(worlds.length, 12)
  assert.equal(new Set(worlds.map((w) => w.style)).size, 12)
  assert.equal(new Set(worlds.map((w) => w.sound)).size, 12)
  assert.equal(names.length, worlds.length)
  assert.equal(new Set(names.flat()).size, 240)
})
worlds.forEach(({ title, spots: data }, i) => {
  test(title, () => {
    assert.ok(existsSync('site/art/' + (i + 1) + '.webp'))
    assert.equal(data.length, 20)
    assert.equal(data.filter((spot) => spot[4] === 'fur').length, 8)
    assert.equal(names[i].length, 20)
    for (const [j, [x, y, w, pose, medium, color, opacity]] of data.entries()) {
      assert.match(color, /^#[0-9a-f]{6}$/)
      if (medium === 'fur') {
        assert.ok(Number.isInteger(pose) && existsSync('site/fur/' + pose + '.webp'))
      } else assert.equal(typeof pose, 'string')
      assert.ok(w >= 14 && w <= 115)
      assert.ok(x >= w / 2 && x <= 720 - w / 2 && y >= w / 2 && y <= 1280 - w / 2)
      assert.ok(opacity >= 0.25 && opacity <= 1)
      for (const [a, b, size] of data.slice(0, j)) {
        assert.ok(Math.hypot(x - a, y - b) > (w + size) * 0.55, [x, y, a, b].join(','))
      }
    }
  })
})
