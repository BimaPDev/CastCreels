// CastCreel seabed props: drawn to sit beside the 64x32 species sprites at the same pixel scale.
// Anims are 8 frames (the site steps any sheet in 8 equal frames).
pal({
  k: "#14201f", // outline, deep-water black
  // kelp
  K: "#2f5a3a", L: "#4f7f45", l: "#7ea457", y: "#a8c068",
  // seagrass
  G: "#356b52", g: "#5c946a", h: "#8cbf86",
  // coral (brand terracotta to sun)
  C: "#a6401f", c: "#e0602f", o: "#f19a54", O: "#f6cf8c",
  // sea fan
  F: "#8a3a52", f: "#c25c74", p: "#e48d9c",
  // anemone
  A: "#7c3346", a: "#d6707e", n: "#f2b0b6",
  // rock
  R: "#26393a", r: "#3b5552", s: "#5a7871", S: "#7f9a90",
  // sand
  D: "#5e5a45", d: "#857c5d", e: "#a89a72", E: "#c7b78c", w: "#ddd0a8",
  // starfish
  t: "#c4502c", T: "#ef8a4c",
})
ramps("KLly", "Gggh", "Ccoo", "Ffp", "Aan", "Rrs", "Ddew")

const TAU = Math.PI * 2

// Tall kelp: a 2px stalk that sways more toward the top, long drooping blades, gas floats.
anim("kelp", { w: 26, h: 70, frames: 8, fps: 5, outline: "k" }, (c) => {
  const H = 68
  const at = (y) => 12 + Math.round(Math.sin(c.phase * TAU + y * 0.08) * 4 * Math.pow(y / H, 1.25))
  for (let y = 0; y < H; y++) {
    const x = at(y), py = 69 - y
    c.px(x - 1, py, "L"); c.px(x, py, "K")
  }
  for (let y = 8; y < H - 4; y += 9) {
    const side = (y / 9) % 2 < 1 ? -1 : 1
    const x = at(y), py = 69 - y
    const lag = Math.round(Math.sin(c.phase * TAU + y * 0.08 - 0.6) * 1.5)
    // blade: a leaf 8px long, 2px thick at the root, drooping and trailing the sway
    for (let i = 1; i <= 8; i++) {
      const bx = x + side * i + (i > 4 ? lag : 0)
      const by = py - 1 + Math.round(i * i * 0.06)
      c.px(bx, by, i < 6 ? "l" : "L")
      if (i < 6) c.px(bx, by + 1, "L")
    }
    c.px(x + side, py - 1, "y") // float bulb at the blade root
  }
  const tx = at(H - 1)
  c.px(tx - 1, 1, "y"); c.px(tx, 0, "l"); c.px(tx + 1, 1, "l")
})

// A clump of seagrass blades, each on its own beat.
anim("seagrass", { w: 26, h: 22, frames: 8, fps: 5, outline: "k" }, (c) => {
  const blades = [[3, 15, 0], [7, 19, 1.3], [11, 14, 2.4], [14, 20, 0.7], [18, 16, 3.1], [22, 12, 1.9]]
  for (const [bx, len, off] of blades) {
    for (let y = 0; y < len; y++) {
      const x = bx + Math.round(Math.sin(c.phase * TAU + off + y * 0.18) * 1.6 * (y / len))
      c.px(x, 21 - y, y > len - 4 ? "h" : y > len / 2 ? "g" : "G")
    }
  }
})

// Branching coral, terracotta to sun, lit from the top-left: thick tubes with rounded tips.
sprite("coral_branch", { w: 40, h: 32, outline: "k" }, (c) => {
  const tube = (x0, y0, x1, y1, r) => {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2
    for (let i = 0; i <= n; i++) c.circ(Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n), r, "c")
  }
  tube(20, 31, 20, 20, 2)
  tube(20, 22, 11, 13, 2); tube(11, 14, 6, 5, 1); tube(11, 14, 14, 6, 1); tube(8, 9, 3, 7, 1)
  tube(20, 22, 29, 12, 2); tube(29, 13, 26, 4, 1); tube(29, 13, 35, 6, 1); tube(33, 9, 37, 11, 1)
  tube(20, 19, 21, 7, 1)
  const tips = [[6, 4], [14, 5], [3, 6], [26, 3], [35, 5], [37, 10], [21, 6]]
  for (const [x, y] of tips) c.circ(x, y, 1, "o")
  c.light([0, 0, 20, 32], 1, 0.6)
  c.recolor({ c: "C" }, [21, 15, 19, 17], 0.55)
  for (const [x, y] of tips) c.px(x - 1, y - 1, "O")
})

sprite("coral_fan", { w: 36, h: 30, outline: "k" }, (c) => {
  // A half-moon gorgonian: solid fan, lighter veins radiating from the stem, small holes between.
  const cx = 18, cy = 25, rx = 16, ry = 23
  const inside = (x, y) => y <= cy && ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1
  for (let y = 0; y <= cy; y++) for (let x = 0; x < 36; x++) if (inside(x, y)) c.px(x, y, "F")
  for (let i = -6; i <= 6; i++) c.line(cx, cy, cx + i * 2.7, 0, "f")
  c.recolor({ f: "F" }, (x, y) => !inside(x, y))
  c.recolor({ F: "_" }, (x, y) => !inside(x, y))
  c.recolor({ F: "_" }, (x, y) => inside(x, y) && y < cy - 3 && (x * 3 + y * 5) % 7 === 0)
  c.light([0, 0, 17, 13], 1, 0.6)
  c.rect(cx - 1, cy, 3, 5, "F")
})

// Anemone: a base with tentacles that wave.
anim("anemone", { w: 22, h: 18, frames: 8, fps: 5, outline: "k" }, (c) => {
  c.ellipse(11, 15, 7, 3, "A")
  c.rect(5, 13, 13, 4, "A")
  for (let i = 0; i < 9; i++) {
    const bx = 4 + i * 1.75
    for (let y = 0; y < 9; y++) {
      const x = Math.round(bx + Math.sin(c.phase * TAU + i * 0.8 + y * 0.35) * (y / 9) * 2.2)
      c.px(x, 12 - y, y > 6 ? "n" : "a")
    }
  }
})

// Rock mound with barnacles.
sprite("rock", { w: 30, h: 16, outline: "k" }, (c) => {
  c.poly([0, 16, 3, 7, 9, 3, 17, 2, 24, 5, 29, 10, 30, 16], "r")
  c.poly([0, 16, 3, 12, 30, 12, 30, 16], "R")
  c.light([0, 0, 14, 9], 1, 0.7)
  for (const [x, y] of [[8, 6], [19, 5], [24, 9]]) { c.px(x, y, "S"); c.px(x + 1, y, "s") }
})
sprite("rock_small", { w: 16, h: 9, outline: "k" }, (c) => {
  c.ellipse(8, 8, 8, 6, "r")
  c.rect(0, 7, 16, 2, "R")
  c.light([0, 0, 8, 5], 1, 0.7)
})

// Starfish.
sprite("starfish", { w: 13, h: 12, outline: "k" }, (c) => {
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i * TAU) / 5
    c.line(6, 6, 6 + Math.cos(a) * 6, 6 + Math.sin(a) * 6, "t", 2)
  }
  c.circ(6, 6, 2, "t")
  c.px(5, 5, "T"); c.px(6, 4, "T"); c.px(4, 6, "T")
})

// Sand: one 96px tile with dunes along the top edge; granular, so sparse grains are earned.
sprite("sand", { w: 96, h: 28 }, (c) => {
  for (let x = 0; x < 96; x++) {
    const top = Math.round(6 + Math.sin((x / 96) * TAU) * 3 + Math.sin((x / 96) * TAU * 3 + 1) * 1.4)
    c.vline(x, top, 28 - top, "d")
    c.px(x, top, "E")
    if (top + 1 < 28) c.px(x, top + 1, "e")
  }
  c.grad(0, 18, 96, 10, "dD", "v", 0.6)
  // ripples follow the dune: short pale dashes
  for (let row = 0; row < 3; row++) {
    for (let x = row * 7; x < 96; x += 16) {
      const top = Math.round(6 + Math.sin((x / 96) * TAU) * 3 + Math.sin((x / 96) * TAU * 3 + 1) * 1.4)
      c.hline(x, top + 4 + row * 4, 5, "e")
    }
  }
  c.noise(0, 8, 96, 20, "eD", 0.05, 7, "dD")
})
