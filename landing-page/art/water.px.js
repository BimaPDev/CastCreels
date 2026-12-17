// 8-bit water tiles for the swells and the HookBook surface. Each tile is one wave period (40 art px),
// drawn on screen at 4x (160px), repeated, and drifted one tile per loop in 4px steps.
pal({
  // sea tokens (tailwind.config.ts): shallow, light, sea
  S: "#5e9c93", s: "#8fc2b6", // shallow body, foam
  L: "#3e7f7a", l: "#6fa9a0", // light body, foam
  D: "#1e4b4c", d: "#3e7f7a", // sea body, crest
  g: "#cfe6dd", // glint
  // page surfaces above the water
  P: "#eae4d7", N: "#2b2b28",
  f: "#bfddd3", // foam line under the surface
})

const TAU = Math.PI * 2
// Crest height in art px at column x: a sine stepped to whole pixels, with a short flat top.
const crest = (x, amp = 2, base = 3) => Math.round(base + amp * Math.sin((x / 40) * TAU - Math.PI / 2))

// A swell tile: transparent above the crest, a foam cap thickest at the peak with a curling lip,
// the body below, and glints riding the back of the wave.
function swell(name, body, foam) {
  sprite(name, { w: 40, h: 10 }, (c) => {
    const top = (x) => crest(x, 3, 4)
    for (let x = 0; x < 40; x++) {
      const t = top(x)
      c.vline(x, t, 10 - t, body)
      c.px(x, t, foam)
      if (t <= 2) c.px(x, t + 1, foam) // thicker foam near the peak
    }
    // the lip: foam spilling forward off the peak
    const peak = 0 // the sine's high point sits at the tile edge
    c.px(peak + 3, top(peak + 3) - 1, foam)
    c.px(peak + 4, top(peak + 4) - 1, foam)
    // glints in the water, on the back of the wave
    c.hline(2, top(2) + 3, 3, foam)
    c.hline(24, top(24) + 2, 3, foam)
    c.px(31, top(31) + 3, "g")
  })
}
swell("swell_shallow", "S", "s")
swell("swell_light", "L", "l")
swell("swell_sea", "D", "d")

// The page meeting the HookBook water: page colour above a stepped wave edge.
function surface(name, page) {
  sprite(name, { w: 40, h: 6 }, (c) => {
    for (let x = 0; x < 40; x++) c.vline(x, 0, crest(x, 1.5, 2.5) + 1, page)
  })
}
surface("surface_light", "P")
surface("surface_dark", "N")

// The foam line just under the surface, out of phase with the edge.
sprite("surface_foam", { w: 40, h: 6 }, (c) => {
  for (let x = 0; x < 40; x++) c.vline(x, 0, crest(x + 20, 1.5, 3.5) + 1, "f")
})
