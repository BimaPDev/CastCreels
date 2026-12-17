// The sunset easter egg: an angler in a rowboat (drawn at 4x on the page, like the swells).
// She faces left, the way she rows: straw bucket hat, long dark hair, round gold glasses,
// white tee with a little red mushroom, olive cargo pants. Four poses, each its own strip:
// row (4), fish (2, bobber on the water), reel (2, rod bent, line taut), cheer (2, catch held out).
// Plus the catches, drawn at the same scale: four fish and a blue crab.
pal({
  k: "#2a201c", // outline
  H: "#e2c27e", h: "#b8975a", // straw hat, band
  D: "#3b2a22", d: "#5a4033", // hair, highlight
  S: "#f0c2a2", s: "#d39b7c", // skin, shade
  g: "#d4aa4a", // glasses
  W: "#f6f2e6", w: "#d9d3c4", // tee, shade
  R: "#d2453a", // mushroom print
  O: "#7b7d55", o: "#5e6042", // cargo pants
  C: "#efe6d2", c: "#cfc3a6", // hull
  T: "#3e7f7a", t: "#2b5d59", // hull stripe
  B: "#9a6a3e", b: "#6e4626", // oar wood, blade
  r: "#2b2b2b", // rod
  L: "#f6f2e6", // line
  F: "#cfe6dd", // foam
  Y: "#e85d33", // bobber
})

const W = 50, H = 40

// Outline only the given keys (body and hull), so the rod, line and oars stay one pixel thin.
function outline(c, keys) {
  const add = []
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      if (!c.is(x, y, ".")) continue
      const n = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => {
        const nx = x + dx, ny = y + dy
        return nx >= 0 && ny >= 0 && nx < W && ny < H && c.is(nx, ny, keys)
      })
      if (n) add.push([x, y])
    }
  for (const [x, y] of add) c.px(x, y, "k")
}

function hull(c, f) {
  // Bow at the left, rising; transom at the right.
  for (let y = 26; y <= 32; y++) {
    const l = 5 + Math.round((y - 26) * 1.5)
    const r = 45 - Math.round((y - 26) * 0.5)
    const col = y === 26 ? "c" : y <= 28 ? "T" : y === 32 ? "c" : "C"
    c.rect(l, y, r - l + 1, 1, col)
  }
  c.rect(4, 25, 3, 1, "c") // the bow's rise
  c.px(6, 29, "t")
  // The waterline: foam at bow and stern, moving with the frame.
  const o = f % 2
  c.rect(12 + o, 34, 3, 1, "F")
  c.rect(40 - o, 34, 3, 1, "F")
}

function body(c, { mouth = "s" } = {}) {
  // Long hair down her back.
  c.rect(26, 8, 4, 13, "D")
  c.px(28, 10, "d"); c.px(28, 14, "d"); c.px(27, 17, "d")
  // Head and face (she looks left): face 5 px wide, hair framing the back.
  c.rect(20, 8, 7, 6, "S")
  c.rect(25, 8, 2, 6, "D")
  c.px(20, 8, "D") // a strand of fringe under the brim
  c.px(19, 11, "S") // nose
  c.px(21, 12, mouth)
  c.px(23, 12, "s") // cheek
  // Round gold glasses around the eye, arm back to the ear.
  c.px(21, 10, "k")
  c.px(20, 10, "g"); c.px(22, 10, "g"); c.px(21, 9, "g"); c.px(21, 11, "g")
  c.hline(23, 10, 2, "g")
  // Straw bucket hat: crown, band, a wide brim that droops at the ends.
  c.rect(21, 3, 7, 3, "H")
  c.rect(22, 2, 5, 1, "H")
  c.px(26, 3, "h")
  c.rect(21, 6, 7, 1, "h")
  c.rect(18, 7, 13, 1, "H")
  c.px(18, 8, "h"); c.px(30, 8, "h")
  // Neck, then the white tee with a little red mushroom on it.
  c.rect(22, 14, 2, 1, "S")
  c.rect(21, 15, 7, 7, "W")
  c.rect(27, 15, 1, 7, "w")
  c.rect(22, 17, 3, 1, "R"); c.px(23, 17, "W"); c.px(23, 18, "w")
  // Hair falls over the back of the shoulders.
  c.rect(26, 15, 3, 5, "D"); c.px(27, 16, "d")
  // Olive cargo pants, seated: hips on the thwart, thighs up to the knees, shins down into the boat.
  c.rect(21, 22, 7, 4, "O")
  c.rect(15, 21, 7, 3, "O")
  c.rect(13, 21, 3, 2, "O") // knee
  c.rect(13, 23, 3, 3, "o") // shin, in the boat's shadow
  c.px(18, 22, "o"); c.px(19, 22, "o") // cargo pocket
  c.hline(21, 25, 7, "o")
}

function arm(c, x0, y0, x1, y1) {
  c.px(x0, y0, "W") // sleeve
  c.line(x0, y0 + 1, x1, y1, "S")
  c.px(x1, y1, "s")
}

const ROW_HANDS = [[15, 18], [18, 19], [21, 19], [18, 17]]
const ROW_BLADES = [[44, 35], [40, 36], [35, 35], [39, 29]]

anim("angler_row", { w: W, h: H, frames: 4, fps: 6 }, (c) => {
  const f = c.frame
  hull(c, f)
  body(c)
  const [hx, hy] = ROW_HANDS[f]
  arm(c, 22, 15, hx, hy)
  arm(c, 23, 16, hx + 1, hy + 1)
  outline(c, "HhDdSsgWwROoCcTt")
  // The oar: through the oarlock to the blade.
  const [bx, by] = ROW_BLADES[f]
  c.line(hx, hy, bx, by, "B")
  c.rect(bx - 1, by - 1, 3, 2, "b")
  if (f <= 2) c.rect(bx - 2, 34, 5, 1, "F") // the blade's splash
})

anim("angler_fish", { w: W, h: H, frames: 2, fps: 2 }, (c) => {
  const f = c.frame
  hull(c, 0)
  body(c)
  arm(c, 22, 15, 19, 19)
  arm(c, 23, 16, 21, 20)
  outline(c, "HhDdSsgWwROoCcTt")
  // Rod out over the bow, tip nodding; line down to a bobber riding the swell.
  c.line(23, 21, 3, 4 + f, "r")
  c.rect(22, 20, 2, 2, "h") // cork grip
  c.line(3, 5 + f, 3, 31 + f, "L")
  c.px(3, 32 + f, "W"); c.px(3, 33 + f, "Y")
})

anim("angler_reel", { w: W, h: H, frames: 2, fps: 6 }, (c) => {
  const f = c.frame
  hull(c, f)
  body(c, { mouth: "k" })
  arm(c, 22, 15, 18, 18)
  arm(c, 23, 16, 21 + f, 20 - f)
  outline(c, "HhDdSsgWwROoCcTt")
  // Rod bent hard, line taut and straight down to the catch.
  c.line(22, 20, 15, 8, "r")
  c.line(15, 8, 9, 2 + f, "r")
  c.rect(21, 19, 2, 2, "h")
  c.line(9, 3 + f, 9, 39, "L")
})

anim("angler_cheer", { w: W, h: H, frames: 2, fps: 4 }, (c) => {
  const f = c.frame
  hull(c, f)
  body(c, { mouth: "k" })
  // Arms out in front, holding the catch up to show it off (the catch is drawn on the page).
  arm(c, 22, 15, 16, 13 + f)
  arm(c, 23, 16, 17, 14 + f)
  outline(c, "HhDdSsgWwROoCcTt")
  // Rod stowed along the gunwale.
  c.line(42, 24, 10, 24, "r")
})

// ── Catches, 14x7 fish facing left (and a crab), outlined. ──
function fish(top, belly, mark, pattern) {
  return (c) => {
    c.ellipse(6, 3, 5, 2, top)
    c.rect(2, 4, 9, 1, belly)
    c.rect(3, 5, 6, 1, belly)
    // Tail.
    c.px(11, 3, top); c.px(12, 2, top); c.px(12, 4, top); c.px(13, 1, top); c.px(13, 5, top); c.px(12, 3, top)
    c.px(6, 0, top); c.px(7, 0, top) // dorsal fin
    if (pattern === "bars") for (const x of [4, 6, 8]) c.vline(x, 1, 3, mark)
    if (pattern === "line") c.hline(2, 3, 9, mark)
    if (pattern === "spots") for (const [x, y] of [[4, 2], [7, 1], [9, 3], [6, 3], [10, 2]]) c.px(x, y, mark)
    if (pattern === "gill") c.px(3, 3, mark), c.px(3, 2, mark)
    c.px(2, 2, "k") // eye
  }
}
pal({ y: "#d9b43a", Q: "#e8dfb0", G: "#6f8a3a", n: "#3f5a25", q: "#d9d3a0", P: "#5f7a4a", A: "#e07b3a", U: "#5f7fa8", V: "#e39a4a", Z: "#2f4f7a", X: "#4f7fb8", x: "#2f5a8a" })
sprite("catch_perch", { w: 14, h: 7, outline: "k" }, fish("y", "Q", "n", "bars"))
sprite("catch_bass", { w: 14, h: 7, outline: "k" }, fish("G", "q", "n", "line"))
sprite("catch_trout", { w: 14, h: 7, outline: "k" }, fish("P", "A", "y", "spots"))
sprite("catch_bluegill", { w: 14, h: 7, outline: "k" }, fish("U", "V", "Z", "gill"))
sprite("catch_crab", { w: 14, h: 8, outline: "k" }, (c) => {
  c.ellipse(7, 4, 4, 2, "X")
  c.rect(4, 5, 7, 1, "x")
  // Legs and claws, red-tipped like a blue crab's.
  for (const [x, y] of [[2, 6], [12, 6], [1, 5], [13, 5]]) c.px(x, y, "x")
  c.px(2, 2, "X"); c.px(1, 1, "R"); c.px(2, 1, "R")
  c.px(12, 2, "X"); c.px(13, 1, "R"); c.px(12, 1, "R")
  c.px(5, 3, "k"); c.px(9, 3, "k")
})
