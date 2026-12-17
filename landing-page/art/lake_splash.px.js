// A splash on the Spots lake map (public/ui/lake.png), drawn at the map's own pixel size.
// Seen from above: a white burst, droplets thrown out and falling back, and two ripple rings
// spreading across the surface. 8 frames, played once per click.
pal({
  W: "#f6f2e6", // foam
  w: "#cfe6dd", // spray
  b: "#8fc2b6", // light water
  B: "#5ea59a", // the map's shallow-water teal, for the last faint ring
})

const W_ = 31, H_ = 19, cx = 15, cy = 10
const TAU = Math.PI * 2

function ring(c, rx, col) {
  if (rx < 1) return
  const ry = rx * 0.5
  const steps = Math.max(12, Math.round(rx * 7))
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * TAU
    const x = Math.round(cx + Math.cos(a) * rx)
    const y = Math.round(cy + Math.sin(a) * ry)
    if (x >= 0 && x < W_ && y >= 0 && y < H_) c.px(x, y, col)
  }
}

anim("lake_splash", { w: W_, h: H_, frames: 8, fps: 14 }, (c) => {
  const f = c.frame
  const t = f / 7

  // The burst at the centre: a plus that blooms, then shrinks away.
  const burst = [2, 3, 2, 1, 0, 0, 0, 0][f]
  if (burst > 0) {
    c.rect(cx - burst, cy, burst * 2 + 1, 1, "W")
    c.rect(cx, cy - burst, 1, burst * 2 + 1, "W")
    if (burst > 1) c.rect(cx - 1, cy - 1, 3, 3, "W")
  }

  // Droplets thrown out on a ballistic arc (drawn with a little height, so they lift then land).
  const drops = [[-1, -0.35], [1, -0.4], [-0.6, 0.45], [0.7, 0.4], [0, -0.55], [-1, 0.1], [1, 0.15]]
  if (f >= 1 && f <= 6) {
    const s = (f - 0.5) / 6
    const lift = Math.sin(s * Math.PI) * 4
    for (const [dx, dy] of drops) {
      const x = Math.round(cx + dx * s * 13)
      const y = Math.round(cy + dy * s * 13 - lift)
      if (x >= 0 && x < W_ && y >= 0 && y < H_) c.px(x, y, f < 4 ? "W" : "w")
    }
  }

  // Ripples: the first ring leads, the second follows two frames behind, both fading.
  const r1 = 2 + t * 12
  ring(c, r1, t < 0.4 ? "W" : t < 0.75 ? "w" : "b")
  if (f >= 2) {
    const t2 = (f - 2) / 5
    ring(c, 1.5 + t2 * 8, t2 < 0.5 ? "w" : "b")
  }
  if (f >= 6) ring(c, r1 + 1.5, "B")
})
