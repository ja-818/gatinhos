// Original synth voices. Sweep the harmonics through nasal, open and rounded vowels.
let ctx,
  last = -1,
  master
export function unlock() {
  if (!window.AudioContext) return
  if (!ctx) {
    ctx = new AudioContext()
    master = ctx.createGain()
    master.gain.value = 0.45
    master.connect(ctx.destination)
  }
  if (ctx.state === 'suspended') ctx.resume()
}
export function mute(off) {
  if (ctx) master.gain.value = off ? 0 : 0.45
}
export function bell(freq, delay = 0, length = 0.25, volume = 0.2) {
  if (!ctx) return
  const t = ctx.currentTime + delay,
    o = ctx.createOscillator(),
    g = ctx.createGain()
  o.frequency.value = freq
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(volume, t + 0.009)
  g.gain.exponentialRampToValueAtTime(0.0001, t + length)
  o.connect(g).connect(master)
  o.start(t)
  o.stop(t + length)
}
export function meow(combo) {
  unlock()
  if (!ctx) return
  const v = (last + 1 + Math.floor(Math.random() * 5)) % 6
  last = v
  const peak = [760, 930, 650, 830, 990, 715][v],
    d = [0.53, 0.37, 0.59, 0.46, 0.32, 0.4][v],
    t = ctx.currentTime
  const o = ctx.createOscillator(),
    g = ctx.createGain()
  o.type = 'sawtooth'
  const vibrato = ctx.createOscillator(),
    depth = ctx.createGain()
  vibrato.frequency.value = 14 + v
  depth.gain.value = 10 + v * 2
  vibrato.connect(depth).connect(o.detune)
  vibrato.start(t)
  vibrato.stop(t + d)
  function curve(param, values) {
    param.setValueAtTime(values[0][1], t)
    for (const [f, n] of values.slice(1)) param.exponentialRampToValueAtTime(n, t + d * f)
  }
  curve(
    o.frequency,
    v === 3
      ? [
          [0, 530],
          [0.17, 800],
          [0.47, 590],
          [0.63, 755],
          [1, 415],
        ]
      : v === 5
        ? [
            [0, 485],
            [0.24, 680],
            [0.58, 570],
            [0.88, 785],
            [1, 726],
          ]
        : [
            [0, peak * 0.56],
            [0.14, peak * 0.89],
            [0.28, peak],
            [0.45, peak * 0.98],
            [0.72, peak * (v % 2 ? 0.85 : 0.69)],
            [1, peak * (v % 2 ? 0.55 : 0.5)],
          ],
  )
  curve(g.gain, [
    [0, 0.001],
    [0.08, 0.24],
    [0.28, 0.35],
    [0.6, 0.3],
    [0.83, 0.17],
    [1, 0.001],
  ])
  for (const [f, q, amp] of [
    [[700, 2650, 1150, 620], 1.6, 1],
    [[470, 980, 850, 460], 2, 0.83],
  ]) {
    const filter = ctx.createBiquadFilter(),
      gain = ctx.createGain()
    filter.type = 'bandpass'
    filter.Q.value = q
    gain.gain.value = amp
    curve(filter.frequency, [
      [0, f[0]],
      [0.2, f[1]],
      [0.56, f[2]],
      [1, f[3]],
    ])
    o.connect(filter).connect(gain).connect(g)
  }
  g.connect(master)
  o.start(t)
  o.stop(t + d)
  bell(340, 0, 0.09, 0.35)
  bell(1046 + combo * 55, d * 0.65, 0.27)
  bell(1568 + combo * 55, d * 0.65 + 0.09, 0.36, 0.14)
}
