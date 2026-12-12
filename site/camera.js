// Keep the point under the fingers fixed as the distance between them changes.
export function camera(view, scene, onTap, onMove) {
  let x, y, z, min, startZoom, w, h, last, drag, start, tween
  const points = new Map()
  const clamp = (a, b, c) => Math.max(b, Math.min(a, c))
  const limit = (v, size) => (size > 0 ? size / 2 : clamp(v, size, 0))
  function draw(left, top, scale) {
    z = scale
    x = limit(left, w - 720 * z)
    y = limit(top, h - 1280 * z)
    scene.style.transform = `translate3d(${x}px,${y}px,0) scale(${z})`
    onMove({ x, y, z, w, h, startZoom })
  }
  let center = [360, 640]
  function reset(origin = center) {
    center = origin
    cancelAnimationFrame(tween)
    w = view.clientWidth
    h = view.clientHeight
    min = Math.min(w / 720, h / 1280)
    startZoom = Math.min(Math.max(w / 720, h / 1280) * 1.6, min * 5)
    draw(w / 2 - center[0] * startZoom, h / 2 - center[1] * startZoom, startZoom)
  }
  new ResizeObserver(() => reset()).observe(view)
  const local = (e) => {
    const rect = view.getBoundingClientRect()
    return [e.clientX - rect.left, e.clientY - rect.top]
  }
  function gesture() {
    const [a, b = a] = points.values()
    return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.hypot(a[0] - b[0], a[1] - b[1]) || 1]
  }
  function move(a, b, scale, u = a, v = b) {
    const next = clamp(scale, min, Math.max(min * 7, startZoom * 2.5))
    draw(a - ((u - x) * next) / z, b - ((v - y) * next) / z, next)
  }
  view.onpointerdown = (e) => {
    if (e.button !== 0) return
    cancelAnimationFrame(tween)
    view.setPointerCapture(e.pointerId)
    points.set(e.pointerId, local(e))
    last = gesture()
    drag = points.size > 1
    start = last
  }
  view.onpointermove = (e) => {
    if (!points.has(e.pointerId)) return
    points.set(e.pointerId, local(e))
    const [a, b, d] = gesture()
    if (!drag && Math.hypot(a - start[0], b - start[1]) < 7) return
    drag = true
    move(a, b, (z * d) / last[2], last[0], last[1])
    last = [a, b, d]
  }
  view.onpointerup = view.onpointercancel = (e) => {
    if (!points.delete(e.pointerId)) return
    if (points.size) last = gesture()
    else if (!drag && e.type === 'pointerup') {
      const [a, b] = local(e)
      if (!onTap((a - x) / z, (b - y) / z, z)) {
        const now = performance.now()
        if (previous && now - previous.time < 320 && Math.hypot(previous.a - a, previous.b - b) < 28) {
          move(a, b, z > min * 2 ? min : z * 2.5)
          previous = null
        } else previous = { a, b, time: now }
      }
    }
  }
  let previous
  view.onwheel = (e) => {
    e.preventDefault()
    cancelAnimationFrame(tween)
    const [a, b] = local(e)
    move(a, b, z * Math.exp(-e.deltaY * 0.002))
  }
  function focus(a, b, end = min * 3.6) {
    cancelAnimationFrame(tween)
    const tx = x,
      ty = y,
      tz = z,
      then = performance.now()
    function frame(now) {
      const t = 1 - Math.pow(1 - clamp((now - then) / 500, 0, 1), 3)
      draw(tx + (w / 2 - a * end - tx) * t, ty + (h / 2 - b * end - ty) * t, tz + (end - tz) * t)
      if (t < 1) tween = requestAnimationFrame(frame)
    }
    tween = requestAnimationFrame(frame)
  }
  return {
    reset,
    focus,
    stop: () => cancelAnimationFrame(tween),
    visit: (a, b) => focus(a, b, Math.max(z, startZoom)),
    fit: () => focus(360, 640, min),
  }
}
