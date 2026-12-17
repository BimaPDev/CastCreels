// 8-bit water for the sailfish leap: a splash burst and a falling droplet trail. 8 frames each.
pal({
  k: "#163a3b", // outline: deep sea
  W: "#f6f2e6", // foam
  w: "#cfe6dd", // spray
  b: "#8fc2b6", // water
  B: "#5e9c93", // shadowed water
})

const TAU = Math.PI * 2

// Splash: a jagged crown of water shoots up leaning outward, then breaks into droplets that arc high and wide.
anim("splash", { w: 68, h: 62, frames: 8, fps: 12, outline: "k" }, (c) => {
  const t = c.frame / 7
  const base = 61, cx = 34
  const rise = Math.sin(Math.min(1, t * 1.9) * Math.PI) // 0 -> 1 -> 0 by t≈0.53
  const cols = [-14, -10, -6, -2, 2, 6, 10, 14]
  const ks = [0.45, 0.8, 0.62, 1, 0.9, 0.7, 0.85, 0.42]
  cols.forEach((dx, i) => {
    const h = Math.round(rise * ks[i] * 34)
    if (h < 2) return
    const lean = dx / 14 // outer columns lean out as they climb
    for (let y = 0; y < h; y++) {
      const x = Math.round(cx + dx + lean * y * 0.35)
      c.rect(x, base - y, 3, 1, y > h - 3 ? "W" : y > h * 0.55 ? "w" : "b")
      c.px(x, base - y, y > h - 3 ? "W" : "w")
    }
  })
  // the pool spreading at the waterline
  const spread = Math.round(8 + t * 22)
  c.rect(cx - spread, base - 1, spread * 2, 2, "B")
  c.rect(cx - spread + 3, base - 2, spread * 2 - 6, 1, "b")
  if (t > 0.3) c.rect(cx - spread + 5, base - 3, spread * 2 - 10, 1, "w")
  // droplets thrown from the crown, ballistic
  const drops = [[-3.1, 5.4], [3.0, 5.6], [-2.0, 6.6], [2.1, 6.4], [-4.2, 4.2], [4.1, 4.4], [-1, 7.2], [1.1, 7], [-5, 3], [5.2, 3.2]]
  drops.forEach(([vx, vy], i) => {
    const s = t * 10 - 0.6
    if (s <= 0) return
    const x = Math.round(cx + vx * s)
    const y = Math.round(base - 14 - vy * s + 0.62 * s * s)
    if (y >= base - 2 || x < 1 || x > 66 || y < 1) return
    const big = i < 4
    c.rect(x, y, big ? 3 : 2, big ? 3 : 2, t < 0.55 ? "W" : "w")
  })
})

// Droplet trail: water shed from the fish while it flies, falling and stretching.
anim("spray", { w: 40, h: 36, frames: 8, fps: 12, outline: "k" }, (c) => {
  const seeds = [[6, 0], [14, 0.3], [22, 0.6], [10, 0.15], [30, 0.45], [18, 0.8], [26, 0.95], [34, 0.7]]
  for (const [x, off] of seeds) {
    const t = (c.phase + off) % 1
    const y = Math.round(2 + t * t * 30)
    const len = t > 0.5 ? 3 : 2
    c.rect(x + Math.round(Math.sin(off * TAU) * 2), y, 2, len, t < 0.4 ? "W" : "w")
  }
})
