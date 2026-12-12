// Original synth voices. Sweep the harmonics through nasal, open and rounded vowels.
let ctx,
  last = -1,
  master
export function unlock() {
  if (!window.AudioContext) return
  if (!ctx) {
    ctx = new AudioContext()
    master = ctx.createGain()
    master.gain.value = 0.18
    master.connect(ctx.destination)
  }
  if (ctx.state === 'suspended') ctx.resume()
}
export function mute(off) {
  if (ctx) master.gain.value = off ? 0 : 0.18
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
export function meow() {
  unlock()
  if (!ctx) return
  const v = (last + 1 + Math.floor(Math.random() * 5)) % 6
  last = v
  const peak = [680, 810, 610, 780, 850, 700][v],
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
  bell(880, d * 0.8, 1.3, 0.09)
}
let bed
export function ambience(world, enabled) {
  if (!enabled && !bed) return
  unlock()
  if (!ctx) return
  const t = ctx.currentTime
  if (bed) {
    bed.gain.gain.cancelScheduledValues(t)
    bed.gain.gain.setTargetAtTime(0, t, 0.22)
    bed.nodes.forEach((n) => n.stop(t + 1.3))
    bed = null
  }
  if (!enabled) return
  const gain = ctx.createGain(),
    nodes = []
  gain.gain.value = 0
  gain.gain.setTargetAtTime(0.13, t, 0.6)
  gain.connect(ctx.destination)
  const noise = ctx.createBuffer(1, ctx.sampleRate * 12, ctx.sampleRate)
  const data = noise.getChannelData(0)
  let pink = 0
  for (let i = 0; i < data.length; i++) {
    pink = 0.97 * pink + 0.03 * (Math.random() * 2 - 1)
    data[i] = pink * 2.3
  }
  for (let i = 0; i < 3; i++) {
    const source = ctx.createBufferSource(),
      filter = ctx.createBiquadFilter()
    source.buffer = noise
    source.loop = true
    filter.type = 'bandpass'
    filter.frequency.value = [
      [220, 520, 1100],
      [170, 340, 650],
      [470, 1450, 3700],
      [620, 1750, 3300],
      [240, 680, 1550],
      [150, 490, 1850],
      [145, 260, 440],
      [190, 410, 790],
      [100, 230, 490],
      [340, 710, 1390],
      [185, 515, 940],
      [120, 310, 730],
    ][world][i]
    filter.Q.value = [1, 6, 7, 8].includes(world) ? 0.92 : 0.55
    const wave = ctx.createOscillator(),
      depth = ctx.createGain(),
      volume = ctx.createGain()
    volume.gain.value = [0.51, 0.45, 0.85, 0.8, 0.34, 0.69, 0.27, 0.35, 0.38, 0.55, 0.32, 0.21][world]
    depth.gain.value = [0.38, 0.25, 0.08, 0.12, 0.21, 0.6, 0.13, 0.24, 0.22, 0.24, 0.18, 0.07][world]
    wave.frequency.value =
      [0.12, 0.065, 0.19, 0.16, 0.088, 0.093, 0.035, 0.061, 0.08, 0.24, 0.067, 0.048][world] + 0.017 * i
    wave.connect(depth).connect(volume.gain)
    source.connect(filter).connect(volume).connect(gain)
    source.start(t, i * 2.75)
    wave.start(t)
    nodes.push(source, wave)
  }
  bed = { gain, nodes }
}
