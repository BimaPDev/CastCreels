// 8-bit UI for the landing page: 9-slice panel frames (slice 4, drawn at 3x), the download
// button frame, a map pin, the 500 m fuzz ring, and the lake map for "Your spots stay yours".
pal({
  // light panel
  O: "#3c2f2f", P: "#f5f1e8", H: "#fffdf7", S: "#d9d4c7",
  // dark panel
  o: "#151513", p: "#35352f", h: "#4c4c44", s: "#25251f",
  // amber button
  A: "#e85d33", a: "#f6a37c", B: "#b8431f", Q: "#3c2f2f",
  // map
  w: "#2f6f6b", W: "#3e8a83", v: "#5ea59a", f: "#bfddd3", // deep, water, shallows, foam
  d: "#c9b07a", D: "#a68d5c", // sand
  g: "#6f9a4f", G: "#4f7a3c", t: "#2f5a35", T: "#24452b", // grass, pines
  b: "#7a5634", e: "#5a3c22", // dock planks
  l: "#5e9a4a", L: "#8cc06a", // lily pads
  r: "#e85d33", R: "#a03d20", c: "#f5f1e8", k: "#1b1a17", // pin
})

// A 12x12 frame: 1px outline with notched corners, a 1px bevel (light top-left, dark bottom-right), fill.
function frame(name, outline, fill, hi, lo) {
  sprite(name, { w: 12, h: 12 }, (c) => {
    c.rect(1, 0, 10, 1, outline); c.rect(1, 11, 10, 1, outline)
    c.rect(0, 1, 1, 10, outline); c.rect(11, 1, 1, 10, outline)
    c.rect(1, 1, 10, 10, fill)
    c.rect(1, 1, 10, 1, hi); c.rect(1, 1, 1, 10, hi)
    c.rect(1, 10, 10, 1, lo); c.rect(10, 1, 1, 10, lo)
    c.px(1, 10, fill); c.px(10, 1, fill) // bevel corners meet cleanly
  })
}
frame("frame_light", "O", "P", "H", "S")
frame("frame_dark", "o", "p", "h", "s")
frame("frame_amber", "Q", "A", "a", "B")

// Map pin, 12x16.
sprite("pin", { w: 12, h: 16, outline: "k" }, (c) => {
  c.circ(5, 5, 5, "r")
  c.poly([1, 7, 10, 7, 6, 15, 5, 15], "r")
  c.circ(5, 5, 2, "c")
  c.rect(7, 2, 2, 2, "c") // glint
  c.recolor({ r: "R" }, [6, 6, 6, 10], 0.6)
})

// The 500 m fuzz ring: a dashed pixel circle, 40x40.
sprite("fuzz", { w: 40, h: 40 }, (c) => {
  for (let i = 0; i < 64; i++) {
    if (i % 4 > 1) continue
    const a = (i / 64) * Math.PI * 2
    c.rect(Math.round(19.5 + Math.cos(a) * 18) - 0, Math.round(19.5 + Math.sin(a) * 18), 2, 2, "r")
  }
})

// The lake map, 120x68: open water with shallows and foam, a sandy shore, grass, pines, a dock, lily pads.
sprite("lake", { w: 120, h: 68 }, (c) => {
  c.rect(0, 0, 120, 68, "g")
  // the lake: a lumpy blob, shallows ringing the deep water
  const inLake = (x, y, grow = 0) => {
    const dx = (x - 62) / (46 + grow), dy = (y - 40) / (24 + grow)
    const wobble = 0.07 * Math.sin(x * 0.23) + 0.06 * Math.cos(y * 0.31)
    return dx * dx + dy * dy < 1 + wobble
  }
  for (let y = 0; y < 68; y++) for (let x = 0; x < 120; x++) {
    if (inLake(x, y, 4)) c.px(x, y, "d")
    if (inLake(x, y, 2)) c.px(x, y, "D")
    if (inLake(x, y, 0)) c.px(x, y, "v")
    if (inLake(x, y, -4)) c.px(x, y, "W")
    if (inLake(x, y, -10)) c.px(x, y, "w")
  }
  // foam glints on the water
  for (const [x, y] of [[40, 34], [70, 30], [86, 44], [56, 50], [96, 36]]) c.rect(x, y, 3, 1, "f")
  // grass tufts on the banks
  for (const [x, y] of [[8, 8], [22, 4], [104, 6], [112, 20], [6, 52], [14, 62], [108, 60]]) { c.px(x, y, "G"); c.px(x + 2, y - 1, "G") }
  // pines along the top bank
  const pine = (x, y) => {
    c.poly([x, y + 10, x + 4, y, x + 8, y + 10], "t")
    c.poly([x + 1, y + 7, x + 4, y + 2, x + 7, y + 7], "T")
    c.rect(x + 3, y + 10, 2, 2, "b")
  }
  for (const [x, y] of [[12, 12], [26, 2], [92, 2], [104, 10], [4, 30]]) pine(x, y)
  // dock reaching into the water from the left shore
  c.rect(14, 41, 18, 4, "b")
  for (let x = 15; x < 32; x += 3) c.vline(x, 41, 4, "e")
  c.rect(15, 45, 1, 2, "e"); c.rect(30, 45, 1, 2, "e")
  // lily pads
  for (const [x, y] of [[88, 52], [93, 55], [44, 24]]) { c.circ(x, y, 2, "l"); c.px(x - 1, y - 1, "L") }
})
