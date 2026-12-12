// Ink contours in local coordinates. The game renders them in the material of the
// hiding place, down to horizontal breaks in reflections and grain in the washes.
const contours = {
  curl: [
    'M16 67C3 52 9 22 29 20L29 3 46 16 52 16 66 6 66 22C96 23 97 61 81 74C60 93 27 87 16 67Z',
    'M16 66C38 92 87 74 76 41C71 27 61 33 63 45C69 63 33 65 34 42 M34 30L39 40Q62 53 65 35M39 30l5 4M52 34l6-2 M46 37l2 1',
    'M14 27L22 33 16 23 29 33 22 18Z M53 82L55 74 61 81 63 70 70 76 70 82Z',
  ],
  watch: [
    'M22 8Q22 6 39 19L53 19 69 7 70 30Q76 43 60 51Q62 61 72 69Q87 90 68 95L20 95Q12 94 18 87C24 80 21 66 33 50Q18 41 22 27Z M62 92Q83 91 89 74Q97 43 76 41C64 36 80 27 91 44Q109 75 76 94Z',
    'M24 29L31 32M68 26L60 30M35 52Q50 58 60 51 M40 70Q35 83 42 92',
    'M29 53L41 62 27 61 41 72 26 70Z M54 55L59 65 53 75 70 68 65 53Z',
  ],
  reach: [
    'M17 89L29 83Q13 65 37 45L40 33 30 13 43 18 56 14 66 2 69 23 79 6Q86 1 85 14L70 44 63 59 69 82 78 88Q82 94 61 94L46 70 44 88 37 95 14 94C3 94 0 69 10 65Q18 65 12 71Q8 84 17 89Z',
    'M42 34Q53 42 65 28 M56 26l4-3 M43 68Q31 65 27 76 M61 55L67 42',
    'M38 44L48 49 36 51 43 58 28 55Z',
  ],
  wash: [
    'M12 78Q4 45 36 36L41 12 54 26 64 27 78 19 75 37 69 51 80 42 85 27C89 20 94 28 89 42L74 67 78 81 84 88 58 88Q32 100 15 86Q0 77 8 59Z',
    'M36 35Q39 55 59 57L72 48 M52 47l4 4 M46 40l5 3 M61 44l6-2M19 79C20 60 40 57 48 77L60 85 M16 82Q24 87 56 82',
    'M11 58L22 58 14 51 28 54 20 45 38 51 30 36Q14 43 11 58Z',
  ],
  sit: [
    'M25 5 Q27 2 40 14 Q49 11 59 14 L72 3 Q75 2 73 24 Q81 40 65 49 Q66 56 76 68 Q85 82 72 91 C84 93 92 84 89 75 C87 69 94 70 95 79 Q98 98 70 98 L27 97 Q19 96 27 92 Q19 83 26 68 Q34 56 33 49 Q15 39 25 24 Z',
    'M35 32q4 4 8 0m12 0q4 4 8 0M48 38l2 1 2-1M36 58Q42 76 39 91M57 68Q54 86 57 91M27 92Q50 87 71 92',
    'M28 22L28 10 37 17M62 17L70 10 70 21M27 82Q23 73 38 52L33 73Z',
  ],
  side: [
    'M24 4L39 15 52 16 63 8 64 24 72 35 62 41Q53 43 54 50 C65 67 56 84 69 91 Q74 96 55 96 L24 95 Q7 97 9 80 Q11 64 30 51 L32 44 Q17 35 24 19Z M25 90 C60 87 97 98 90 68 Q90 62 95 66 Q109 98 56 98 L22 96Z',
    'M54 29l6-1M45 63L50 90M20 83Q30 72 40 81L44 91M25 90Q35 88 55 91',
    'M28 13L36 20 28 23M34 50Q47 60 43 68Q41 53 24 65Z',
  ],
  peek: [
    'M13 74 Q8 63 14 47 L14 17 Q15 13 36 30 Q48 26 61 30 L83 14 83 45 Q91 59 84 74 Q79 86 68 85 L24 85 Q14 84 13 74Z',
    'M28 55q5 6 12 0m16 0q6 6 12-1M44 63l5 3 5-3M49 66q-3 6-8 3m8-3q2 6 8 3M9 57l14 4M8 66l15 0M75 61l15-4M75 66l16 0',
    'M18 39L18 24 30 33M68 33L79 23 79 40M34 31L41 45 41 30 48 45 52 30 55 44 63 31Z',
  ],
  sleep: [
    'M8 51L6 33 22 40 32 39 Q55 13 83 33 Q107 51 88 69 Q79 81 37 77 L21 76 Q0 72 8 51Z',
    'M9 49L22 41M32 40L45 32 44 49 Q53 70 32 71 Q24 75 11 68 M16 55q3 4 7 1M32 54q4 4 7 0M25 61l3 1M94 51Q87 69 57 67 Q28 64 35 76',
    'M10 41L17 45 12 48 M35 45L42 39 41 47 M51 30L54 48 61 26 63 41 71 28 73 42 81 32 Q70 21 51 30',
  ],
  stroll: [
    'M10 50Q2 40 5 24L13 30 23 23 23 39Q32 45 48 42Q61 39 70 45C92 54 75 17 91 14 Q99 12 98 19 C80 14 99 62 74 52 L73 61 87 80 79 81 63 65 54 83 46 83 55 61 Q47 56 32 59L32 80 23 81 25 76 23 62 8 72 6 77 1 76 2 68 18 54Z',
    'M9 38l3 1 M21 46Q19 51 13 51M55 61Q60 59 59 53',
    'M28 45L34 53 39 43 45 49 50 43Z',
  ],
  stretch: [
    'M5 73L15 68 18 46 29 52 39 44 40 56 C55 56 53 27 71 29 Q84 28 87 47 C94 64 100 20 86 11 Q82 5 89 7 C106 14 102 75 86 56 L88 76 76 76 73 71 77 70 71 50Q63 62 36 71L15 77 6 77Z',
    'M20 61l4 1M30 60q3 2 5-1M19 68Q27 72 34 66M64 47L70 50',
    'M47 56Q53 51 59 41L56 54Z',
  ],
  leap: [
    'M1 63L16 52 20 45 18 24 29 31 38 25 39 36 Q50 39 62 43L83 58Q90 61 84 65L64 58 78 71Q79 77 69 72 Q56 57 43 57 L36 52 16 72 12 68 24 54 4 67Z M57 43 Q70 52 74 32 C80 5 103 23 94 29 Q84 18 79 34 Q76 58 61 50Z',
    'M23 40l3 1 7-2M34 49Q26 53 21 47',
    'M44 39L46 49 51 42 55 54 58 43Z',
  ],
}
const stars = [
  [9, 83],
  [20, 66],
  [31, 54],
  [23, 38],
  [24, 16],
  [41, 27],
  [55, 27],
  [71, 16],
  [68, 39],
  [56, 51],
  [58, 76],
  [67, 86],
  [37, 86],
  [9, 83],
  [31, 92],
  [78, 91],
  [93, 77],
  [89, 63],
]
function constellation(ctx, color, strength) {
  ctx.fillStyle = ctx.strokeStyle = color
  ctx.lineWidth = 1.1
  ctx.globalAlpha = strength * 0.48
  ctx.beginPath()
  for (const [x, y] of stars) ctx.lineTo(x, y)
  ctx.stroke()
  ctx.globalAlpha = strength
  for (const [i, [x, y]] of stars.entries()) {
    let r = [1.2, 1.6, 2, 1.5, 2.5][i % 5]
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fill()
    if (r > 2) {
      ctx.fillRect(x - 0.4, y - 6, 0.8, 12)
      ctx.fillRect(x - 5, y - 0.4, 10, 0.8)
    }
  }
}
function trace(spot, seed) {
  const [, , w, form, medium, color, opacity, angle = 0, flip = false] = spot
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 384
  const c = canvas.getContext('2d', { willReadFrequently: true })
  let rng = seed + 100
  function random() {
    rng = (1664525 * rng + 1013904223) >>> 0
    return rng / 4294967296
  }
  const cloud = medium === 'mist'
  const water = medium === 'water'
  const thread = medium === 'thread',
    etch = medium === 'etch',
    gold = medium === 'gold',
    foam = medium === 'foam'
  const grain = thread || etch || medium === 'ink' || medium === 'stone'
  const line = gold || medium === 'line'
  const light = medium === 'light'
  const shadow = medium === 'shade'
  const [shape, lines, stripes] = contours[form]
  c.translate(192, 192)
  c.scale(flip ? -2.8 : 2.8, water ? -2.35 : 2.8)
  c.rotate((angle * Math.PI) / 180)
  c.translate(-50, -50)
  if (medium === 'stars') {
    constellation(c, color, opacity)
    return canvas
  }
  c.lineJoin = c.lineCap = 'round'
  const path = new Path2D(shape)
  const g = c.createLinearGradient(36, 4, 61, 92)
  g.addColorStop(0, color)
  g.addColorStop(0.55, color + (cloud ? 'c6' : 'ee'))
  g.addColorStop(1, color + (cloud ? '16' : 'bf'))
  c.fillStyle = c.strokeStyle = g
  if (line) {
    c.lineWidth = 2.5
    c.stroke(path)
  } else {
    c.fill(path)
    if (cloud || light) {
      // Broken, dry edge with a lighter veil building up just along the crest.
      for (let i = 0; i < 70; i++) {
        c.globalAlpha = cloud ? 0.018 : 0.012
        c.save()
        c.translate(random() * (cloud ? 14 : 6) - (cloud ? 7 : 3), random() * (cloud ? 17 : 8) - 4)
        c.fill(path)
        c.restore()
      }
    }
  }
  if (cloud) {
    c.globalAlpha = 0.08
    for (let i = 0; i < 11; i++) {
      c.beginPath()
      c.ellipse(
        random() * 90 + 5,
        57 + random() * 20,
        random() * 19 + 10,
        random() * 18 + 6,
        0,
        0,
        Math.PI * 2,
      )
      c.fill()
    }
  }
  if (foam) {
    c.save()
    c.globalCompositeOperation = 'destination-out'
    c.globalAlpha = 0.72
    for (let i = 0; i < 125; i++) {
      c.beginPath()
      c.arc(random() * 100, random() * 100, 1 + random() * 3, 0, Math.PI * 2)
      c.fill()
    }
    c.restore()
  }
  if (thread || etch) {
    c.save()
    c.clip(path)
    c.globalCompositeOperation = 'destination-out'
    c.lineWidth = thread ? 1.9 : 1.1
    c.globalAlpha = 0.63
    if (thread) c.setLineDash([7, 2])
    for (let j = -100; j < 200; j += thread ? 4 : 3) {
      c.beginPath()
      c.moveTo(j, 0)
      c.lineTo(j - 50, 100)
      c.stroke()
    }
    c.restore()
  }
  if (gold) {
    c.save()
    c.clip(path)
    c.globalAlpha = 0.46
    c.lineWidth = 1.5
    for (let y = 0; y < 100; y += 7) {
      c.beginPath()
      c.moveTo(0, y)
      c.quadraticCurveTo(50, y + 14, 100, y)
      c.stroke()
    }
    c.restore()
  }
  if (!line) {
    c.save()
    c.clip(path)
    c.globalCompositeOperation = 'destination-out'
    c.globalAlpha = cloud || shadow ? 0.12 : 0.38
    c.fill(new Path2D(stripes))
    c.restore()
  }
  c.globalCompositeOperation = line ? 'source-over' : 'destination-out'
  c.globalAlpha = line ? 0.85 : shadow ? 0.23 : cloud ? 0.78 : 0.75
  c.lineWidth = line ? 2.1 : 2.55
  c.stroke(new Path2D(lines))
  if (cloud) {
    c.globalCompositeOperation = 'destination-in'
    c.globalAlpha = 1
    const fade = c.createLinearGradient(0, 20, 0, 94)
    fade.addColorStop(0, '#000')
    fade.addColorStop(0.58, '#000e')
    fade.addColorStop(1, '#0000')
    c.fillStyle = fade
    c.fillRect(-100, -100, 300, 300)
  }
  const pix = c.getImageData(0, 0, 384, 384),
    out = c.createImageData(384, 384)
  for (let y = 0; y < 384; y++) {
    let ripples = water ? Math.sin(y * 0.23) * 4 + Math.sin(y * 0.09) * 2 + random() * 6 : 0
    let wash = water ? (y % 14 < 3 ? 0.12 : random() * 0.65 + 0.35) : 1
    for (let x = 0; x < 384; x++) {
      const tooth = grain ? 3 : cloud ? 7 : water ? 3 : 1
      const wave = cloud ? Math.sin(x * 0.08 + y * 0.12) * 2 + Math.sin(y * 0.16 - x * 0.11) * 2 : 0
      const u = Math.round(x + ripples + wave + (random() - 0.5) * tooth)
      const v = Math.round(y + wave + (random() - 0.5) * tooth)
      if (u < 0 || u >= 384 || v < 0 || v >= 384) continue
      const idx = (y * 384 + x) * 4,
        src = (v * 384 + u) * 4
      out.data[idx] = pix.data[src]
      out.data[idx + 1] = pix.data[src + 1]
      out.data[idx + 2] = pix.data[src + 2]
      out.data[idx + 3] =
        pix.data[src + 3] * opacity * wash * (grain ? 0.6 + random() * 0.58 : 0.9 + random() * 0.2)
    }
  }
  c.putImageData(out, 0, 0)
  return canvas
}
export const kittens = Array.from({ length: 16 }, (_, i) => {
  const img = new Image()
  img.src = 'fur/' + i + '.webp'
  return img
})
// Glaze the fur with local colour. Fade the base into soft surfaces or
// cut fine channels for blades of grass in front of the kitten.
function animal(ctx, [x, y, size, id, , pigment, opacity, angle = 0, flip, mask]) {
  const source = kittens[id]
  const fur = document.createElement('canvas')
  fur.width = source.naturalWidth
  fur.height = source.naturalHeight
  const brush = fur.getContext('2d')
  brush.drawImage(source, 0, 0)
  brush.globalCompositeOperation = 'source-atop'
  const light = brush.createLinearGradient(0, 0, 0, fur.height)
  light.addColorStop(0, pigment + '21')
  light.addColorStop(0.58, pigment + '37')
  light.addColorStop(1, pigment + '78')
  brush.fillStyle = light
  brush.fillRect(0, 0, fur.width, fur.height)
  if (mask === 'cloud' || mask === 'grass') {
    brush.globalCompositeOperation = 'destination-out'
    const fade = brush.createLinearGradient(0, fur.height * (mask === 'cloud' ? 0.45 : 0.68), 0, fur.height)
    fade.addColorStop(0, '#0000')
    fade.addColorStop(1, '#000')
    brush.fillStyle = fade
    brush.fillRect(0, 0, fur.width, fur.height)
    if (mask === 'grass') {
      brush.fillStyle = '#000c'
      for (let i = 0; i < 21; i++) {
        const t = (fur.width * i) / 20
        brush.beginPath()
        brush.moveTo(t, fur.height)
        brush.lineTo(t + 24 * Math.cos(i * 12), fur.height * (0.65 + 0.11 * Math.sin(i * 2)))
        brush.lineTo(t + 10, fur.height)
        brush.fill()
      }
    }
  }
  const scale = size / Math.max(fur.width, fur.height)
  const w = fur.width * scale,
    h = fur.height * scale
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate((angle * Math.PI) / 180)
  ctx.scale(flip ? -1 : 1, 1)
  ctx.globalAlpha = opacity
  if (!mask) {
    ctx.save()
    ctx.translate(0, h * 0.455)
    ctx.scale(w * 0.66, h * 0.105)
    const shade = ctx.createRadialGradient(0, 0, 0, 0, 0, 1)
    shade.addColorStop(0, '#29191398')
    shade.addColorStop(1, '#29191300')
    ctx.fillStyle = shade
    ctx.fillRect(-1, -1, 2, 2)
    ctx.restore()
  }
  ctx.drawImage(fur, -w / 2, -h / 2, w, h)
  if (mask === 'bubble') {
    const r = size * 0.61
    const water = ctx.createRadialGradient(0, 0, 0, 0, 0, r)
    water.addColorStop(0, '#08bda305')
    water.addColorStop(0.86, '#77dccc35')
    water.addColorStop(0.97, '#138d9077')
    water.addColorStop(1, '#d6fffbd9')
    ctx.fillStyle = water
    ctx.beginPath()
    ctx.arc(0, 0, r, 0, Math.PI * 2)
    ctx.fill()
    ctx.beginPath()
    ctx.arc(0, 0, r * 0.89, 3.88, 4.54)
    ctx.lineWidth = size * 0.045
    ctx.lineCap = 'round'
    ctx.strokeStyle = '#ffffdda9'
    ctx.stroke()
  }
  ctx.restore()
}
export function paint(art, image, spots) {
  const scale = 2
  art.width = 720 * scale
  art.height = 1280 * scale
  const ctx = art.getContext('2d')
  ctx.scale(scale, scale)
  ctx.drawImage(image, 0, 0, 720, 1280)
  spots.forEach((spot, i) => {
    const [x, y, size, , medium] = spot
    if (medium === 'fur') return animal(ctx, spot)
    const d = (size * 384) / 280
    ctx.save()
    const blur = { mist: 0.009, light: 0.009, shade: 0.009, stone: 0.005 }[medium]
    if (blur) ctx.filter = 'blur(' + Math.max(0.45, blur * size * scale) + 'px)'
    ctx.drawImage(trace(spot, i), x - d / 2, y - d / 2, d, d)
    ctx.restore()
  })
}
