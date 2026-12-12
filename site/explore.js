// A compact map of the areas examined at hunting scale. The thumbnail and
// expanded navigator share the same grid, independent of the phone's size.
export function navigatorMap(mini, save) {
  const cols = 18,
    rows = 32
  const thumb = document.createElement('canvas')
  thumb.width = mini.width
  thumb.height = mini.height
  let frame,
    visited,
    found,
    spots,
    timer,
    target,
    painting,
    drawPending = false
  const arrow = document.querySelector('#direction')
  const halo = document.querySelector('#ring')
  // Rebuild the shaded thumbnail only after a pause, not on every drag frame.
  function backdrop(canvas, large = false) {
    const c = canvas.getContext('2d')
    const s = canvas.width / 720
    c.setTransform(s, 0, 0, s, 0, 0)
    c.drawImage(painting, 0, 0, 720, 1280)
    c.fillStyle = large ? '#152723aa' : '#15272394'
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < cols; i++) {
        if (!visited.has(j * cols + i)) c.fillRect(i * 40, j * 40, 40, 40)
      }
  }
  function draw(canvas, large = false) {
    const { x, y, z, w, h } = frame
    const c = canvas.getContext('2d')
    const s = canvas.width / 720
    c.setTransform(s, 0, 0, s, 0, 0)
    if (large) {
      backdrop(canvas, true)
      for (const i of found) {
        const [u, v] = spots[i]
        c.beginPath()
        c.arc(u, v, 8, 0, Math.PI * 2)
        c.fillStyle = '#f3cb80'
        c.fill()
        c.lineWidth = 3
        c.strokeStyle = '#503920'
        c.stroke()
      }
    } else c.drawImage(thumb, 0, 0, 720, 1280)
    const left = Math.max(-x / z, 0),
      top = Math.max(-y / z, 0)
    const width = Math.min((w - x) / z, 720) - left,
      height = Math.min((h - y) / z, 1280) - top
    for (const [color, line] of [
      ['#213631', large ? 9 : 45],
      ['#fff9df', large ? 5 : 28],
    ]) {
      c.lineWidth = line
      c.strokeStyle = color
      const m = large ? 3 : 14
      c.strokeRect(left + m, top + m, width - m * 2, height - m * 2)
    }
  }
  function remember() {
    const { x, y, z, w, h, startZoom } = frame
    if (z < startZoom * 0.8) return
    const count = visited.size
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < cols; i++) {
        const u = x + (i + 0.5) * 40 * z,
          v = y + (j + 0.5) * 40 * z
        if (u >= 0 && u < w && v >= 0 && v < h) visited.add(j * cols + i)
      }
    if (visited.size !== count) {
      save([...visited])
      backdrop(thumb)
      draw(mini)
    }
  }
  function position() {
    if (!target) {
      arrow.hidden = halo.hidden = true
      return
    }
    const { x, y, z, w, h } = frame
    const [u, v, size] = target
    const a = x + u * z,
      b = y + v * z
    const visible = a >= 0 && a < w && b >= 0 && b < h
    arrow.hidden = visible
    halo.hidden = !visible
    if (visible) {
      const d = Math.max(48, size * z * 1.45)
      Object.assign(halo.style, { left: a + 'px', top: b + 'px', width: d + 'px', height: d + 'px' })
    } else {
      const dx = a - w / 2,
        dy = b - h / 2
      const t = Math.min((w / 2 - 25) / Math.abs(dx), (h / 2 - 25) / Math.abs(dy))
      Object.assign(arrow.style, {
        left: w / 2 + t * dx + 'px',
        top: h / 2 + t * dy + 'px',
        rotate: Math.atan2(dy, dx) + 'rad',
      })
    }
  }
  function move(next) {
    frame = next
    if (!spots) return
    if (!drawPending) {
      drawPending = true
      requestAnimationFrame(() => {
        drawPending = false
        draw(mini)
        position()
      })
    }
    clearTimeout(timer)
    timer = setTimeout(remember, 320)
  }
  function load(image, points, ids, seen) {
    clearTimeout(timer)
    painting = image
    visited = new Set(seen)
    backdrop(thumb)
    spots = points
    found = ids
    point(null)
  }
  function point(spot) {
    target = spot
    position()
  }
  function visible([u, v]) {
    const { x, y, z, w, h } = frame
    return x + u * z > 12 && x + u * z < w - 12 && y + v * z > 12 && y + v * z < h - 12
  }
  return { move, load, point, visible, draw }
}
