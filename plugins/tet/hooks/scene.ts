// Every color of the drawing, as [light mode, dark mode].
const PALETTE = {
  skyTop: ['#ffeebb', '#061a15'],
  skyLow: ['#fdf8e8', '#15392f'],
  dawn: ['#ffb27d', '#2c6352'],
  mistFar: ['#dcebc9', '#1a4438'],
  mistMid: ['#c3dfc4', '#153a30'],
  mistNear: ['#a9d2c0', '#103027'],
  water: ['#94c6b8', '#0b241d'],
  ripple: ['#ffffff', '#8fc4ae'],
  rain: ['#6fa39a', '#a9d3c2'],
  swallow: ['#2f4a4c', '#7fae9b'],
  bark: ['#4b332a', '#5a4238'],
  barkLight: ['#8f6a52', '#8a6a58'],
  petal: ['#ffd21c', '#ffcf2b'],
  petalDeep: ['#f7ae00', '#eda310'],
  stamen: ['#d9541e', '#c94f1c'],
  bud: ['#7fae35', '#6c9c3b'],
  budLight: ['#c2dc74', '#a9cd6c'],
  leaf: ['#9cc348', '#6f9a3c'],
  leafVein: ['#6f9a2c', '#4b7428'],
  veil: ['#fdf6e3', '#0f241d'],
} satisfies Record<string, readonly [light: string, dark: string]>

type Ink = keyof typeof PALETTE
type Point = readonly [x: number, y: number]

const inks = (mode: 0 | 1) =>
  Object.entries(PALETTE)
    .map(([ink, colors]) => `.${ink}{fill:${colors[mode]}}.${ink}-l{stroke:${colors[mode]}}.${ink}-g{stop-color:${colors[mode]}}`)
    .join('')

const round = (n: number) => +n.toFixed(1)
const range = (n: number) => [...Array(n).keys()]
const shape = (ink: Ink, d: string) => `<path class="${ink}" d="${d}"/>`
const line = (ink: Ink, width: number, d: string) => `<path class="l ${ink}-l" stroke-width="${width}" d="${d}"/>`
const oval = (ink: Ink, x: number, y: number, rx: number, ry = rx) => `<ellipse class="${ink}" cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"/>`

// ---- the flower, its side view, the bud and the new leaf ----

const PETAL = 'M0 0C-12 -4 -20 -18 -11 -26C-7 -29 -3 -29 0 -27C3 -29 7 -29 11 -26C20 -18 12 -4 0 0Z'

const ART = {
  blossom:
    range(5).map(i => `<g transform="rotate(${i * 72})"><path class="face" d="${PETAL}"/><path class="l petalDeep-l" stroke-width=".8" opacity=".6" d="M0 -13V-20M-5 -13L-8 -18M5 -13L8 -18"/></g>`).join('') +
    range(12).map(i => {
      const reach = i % 2 ? 9 : 12
      const x = round(Math.sin((i * Math.PI) / 6) * reach)
      const y = round(-Math.cos((i * Math.PI) / 6) * reach)
      return line('stamen', 0.9, `M0 0L${x} ${y}`) + oval('stamen', x, y, 1.5)
    }).join('') +
    oval('budLight', 0, 0, 2.6),
  side:
    [-58, 58, -28, 28, 0].map(turn => `<path class="face" transform="rotate(${turn})" d="${PETAL}"/>`).join('') +
    line('stamen', 1, 'M0 -8L-7 -26M0 -8L-2 -29M0 -8L4 -28M0 -8L9 -24') +
    shape('bud', 'M-7 -3C-6 4 6 4 7 -3C3 -6 -3 -6 -7 -3Z'),
  bud: line('bud', 2, 'M0 0V-7') + oval('bud', 0, -15, 6, 9) + oval('budLight', -2, -17, 2, 4.5),
  leaf: shape('leaf', 'M0 0C-9 -10 -8 -26 0 -38C8 -26 9 -10 0 0Z') + line('leafVein', 1, 'M0 -2V-31'),
}

// ---- branches, drawn as brush strokes that thin toward the tip ----

type Stroke = { points: Point[]; from: number; to: number }

/** The point at `t`, 0 to 1, along a smooth curve through the stroke's points, and the direction there. */
const along = ({ points }: Stroke, t: number) => {
  const last = points.length - 1
  const i = Math.min(last - 1, Math.floor(t * last))
  const u = t * last - i
  const p = (k: number) => points[Math.max(0, Math.min(last, k))]!
  const axis = (n: 0 | 1) => {
    const [a, b, c, d] = [p(i - 1)[n], p(i)[n], p(i + 1)[n], p(i + 2)[n]]
    return {
      at: 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u * u * u),
      slope: 0.5 * (c - a + 2 * (2 * a - 5 * b + 4 * c - d) * u + 3 * (3 * b - a - 3 * c + d) * u * u),
    }
  }
  const [x, y] = [axis(0), axis(1)]
  const size = Math.hypot(x.slope, y.slope)
  return { x: x.at, y: y.at, dx: x.slope / size, dy: y.slope / size }
}

/** The outline of a stroke. `edge` slides it sideways and `scale` thins it, for the light along the bark. */
const brush = (ink: Ink, stroke: Stroke, scale = 1, edge = 0) => {
  const steps = stroke.points.length * 5
  const sides = range(steps + 1).map(k => {
    const t = k / steps
    const { x, y, dx, dy } = along(stroke, t)
    const width = stroke.from + (stroke.to - stroke.from) * t ** 0.8
    const half = (width / 2) * scale * (1 + 0.16 * Math.sin(k * 2.3))
    const mid = width * edge
    return [`${round(x - dy * (mid + half))} ${round(y + dx * (mid + half))}`, `${round(x - dy * (mid - half))} ${round(y + dx * (mid - half))}`] as const
  })
  return shape(ink, `M${sides.map(s => s[0]).join('L')}L${sides.map(s => s[1]).reverse().join('L')}Z`)
}

/** What grows on a stroke: where along it, how far to its side, its size and turn. `opens` picks a flower's turn to unfold. */
type Growth = readonly [art: keyof typeof ART, t: number, side: number, size: number, turn: number, opens?: number]

const grow = (stroke: Stroke, growths: readonly Growth[]) =>
  growths.map(([art, t, side, size, turn, opens]) => {
    const { x, y, dx, dy } = along(stroke, t)
    const use = `<use href="#${art}"/>`
    return `<g transform="translate(${round(x - dy * side)} ${round(y + dx * side)}) rotate(${turn}) scale(${size})">${opens === undefined ? use : `<use href="#bud"/><g class="open o${opens}">${use}</g>`}</g>`
  }).join('')

const BRANCHES: { stroke: Stroke; growths: Growth[] }[] = [
  {
    stroke: { points: [[1446, 396], [1502, 306], [1478, 206], [1506, 90]], from: 13, to: 2.5 },
    growths: [['leaf', 0.98, 0, 0.8, 30], ['bud', 1, 0, 1.1, -10], ['bud', 0.86, 0, 1, 70], ['side', 0.72, -6, 1.1, -50], ['blossom', 0.6, 12, 1.25, 20], ['blossom', 0.36, -14, 1.4, 50, 0], ['bud', 0.5, 0, 1, 80]],
  },
  {
    stroke: { points: [[1350, 312], [1322, 210], [1262, 140], [1250, 62]], from: 10, to: 2 },
    growths: [['bud', 1, 0, 1.1, 0], ['bud', 0.9, 0, 0.9, -70], ['blossom', 0.74, -8, 1.15, 10], ['side', 0.62, 6, 1, 70], ['leaf', 0.5, 0, 0.8, -70], ['blossom', 0.4, 6, 1.35, 40, 1]],
  },
  {
    stroke: { points: [[1165, 227], [1112, 290], [1044, 318], [1004, 386]], from: 8, to: 2 },
    growths: [['bud', 1, 0, 1.1, 200], ['bud', 0.88, 0, 1, 120], ['side', 0.76, 4, 1.05, 215], ['blossom', 0.52, -8, 1.2, 30, 2], ['bud', 0.36, 0, 0.9, 130]],
  },
  {
    stroke: { points: [[1006, 192], [952, 126], [880, 98]], from: 7, to: 2 },
    growths: [['bud', 1, 0, 1.1, -70], ['leaf', 0.92, 0, 0.7, -20], ['bud', 0.76, 0, 1, 10], ['blossom', 0.5, 8, 1.05, 60]],
  },
  {
    stroke: { points: [[1452, 402], [1376, 424], [1326, 498]], from: 8, to: 2 },
    growths: [['bud', 1, 0, 1.15, 200], ['bud', 0.84, 0, 1, 130], ['leaf', 0.7, 0, 0.8, 210], ['blossom', 0.5, 6, 1.25, 5, 3]],
  },
  {
    stroke: { points: [[1548, 740], [1606, 640], [1566, 540], [1604, 420]], from: 14, to: 3 },
    growths: [['bud', 1, 0, 1.2, 10], ['bud', 0.92, 0, 1, -60], ['blossom', 0.8, -8, 1.2, 0], ['side', 0.68, -4, 1.1, -80], ['blossom', 0.5, 12, 1.45, 40, 4], ['bud', 0.36, 0, 1, 90]],
  },
  {
    stroke: { points: [[1538, 660], [1452, 612], [1388, 636], [1342, 712]], from: 9, to: 2 },
    growths: [['bud', 1, 0, 1.2, 205], ['bud', 0.9, 0, 1, 130], ['blossom', 0.72, -4, 1.2, 25], ['leaf', 0.56, 0, 0.8, -30], ['side', 0.46, -4, 1.05, -20], ['bud', 0.3, 0, 1, 170]],
  },
  {
    stroke: { points: [[1700, 1090], [1566, 868], [1536, 650], [1480, 452], [1352, 312], [1162, 226], [962, 188], [822, 222]], from: 40, to: 3 },
    growths: [
      ['bud', 1, 0, 1.2, 240], ['bud', 0.975, 0, 1, -40], ['side', 0.95, -5, 1.05, 190], ['blossom', 0.91, -6, 1.15, 30, 5], ['leaf', 0.88, 0, 0.8, 200], ['blossom', 0.8, 10, 1.3, 8],
      ['blossom', 0.755, -12, 1.05, 50], ['bud', 0.7, 4, 1, 190], ['blossom', 0.64, 8, 1.45, 20], ['blossom', 0.59, -18, 1.15, 60], ['side', 0.52, -14, 1.1, 40], ['blossom', 0.44, 4, 1.5, 12], ['blossom', 0.31, 22, 1.2, 44], ['bud', 0.25, 12, 1.2, -60], ['leaf', 0.22, -14, 1, 60],
    ],
  },
]

const BRANCH = BRANCHES.map(({ stroke }) => brush('bark', stroke) + brush('barkLight', stroke, 0.22, 0.2)).join('') + BRANCHES.map(({ stroke, growths }) => grow(stroke, growths)).join('')

// ---- mist, water and rain ----

const mist = (ink: Ink, slow: number, crest: string) => `<g class="mist m${slow}"><path class="${ink}" fill-opacity=".6" d="${crest}V1300H-200Z"/></g>`

const MIST =
  mist('mistFar', 0, 'M-200 700C-40 610 150 600 330 668C500 730 640 716 820 640C1010 562 1160 640 1320 676C1500 716 1650 640 1800 600') +
  mist('mistMid', 1, 'M-200 740C60 780 210 700 400 716C640 736 760 800 980 768C1200 736 1330 690 1520 730C1640 754 1720 770 1800 760') +
  mist('mistNear', 0, 'M-200 830C-20 800 180 846 420 834C700 818 860 786 1100 822C1330 856 1540 836 1800 806')
const WATER = '<rect x="-200" y="800" width="2000" height="500" fill="url(#water)"/>'

const DROPS: Point[] = [[330, 884], [560, 938], [740, 866], [980, 924], [1190, 878], [450, 832]]
const RIPPLES = DROPS.map(([x, y], i) => [0, 1].map(ring => `<ellipse class="l ripple-l ring r${i} n${ring}" cx="${x}" cy="${y}" rx="${70 - ring * 32}" ry="${15 - ring * 7}" stroke-width="1.6"/>`).join('')).join('')

const FLOATING = ([[372, 890, 80], [600, 930, 200], [520, 950, 20], [1010, 918, 130], [250, 930, 300], [820, 900, 250]] as [number, number, number][])
  .map(([x, y, turn]) => `<g transform="translate(${x} ${y}) scale(1 .45) rotate(${turn}) scale(.75)"><path class="face" d="${PETAL}"/></g>`).join('')

// Rain and petals are each drawn twice, a screen apart, so the fall has no seam.
const RAIN = [70, 46, 30].map((drops, layer) => {
  const streaks = range(drops).map(i => {
    const x = Math.round((i * 1973 + layer * 611) % 1900) - 50
    const y = Math.round((i * 677 + layer * 389) % 1000)
    const length = 16 + layer * 9
    return [[x, y], [x + 100, y - 1000]].map(([sx, sy]) => `M${sx} ${sy}l${-length / 10} ${length}`).join('')
  }).join('')
  return `<g class="rain w${layer}">${line('rain', 0.8 + layer * 0.3, streaks)}</g>`
}).join('')

const PETALS = ([
  [[610, 90, 70], [880, 640, 120], [1240, 520, 10]],
  [[430, 480, 160], [1030, 340, 100], [740, 760, 15]],
  [[560, 240, 30], [1160, 700, 50], [300, 620, 80]],
] as [number, number, number][][]).map((petals, i) => `<g class="drift p${i}"><g class="fall f${i}">${petals.flatMap(([x, y, turn]) => [y, y - 1000].map(top => `<path class="face" transform="translate(${x} ${top}) rotate(${turn}) scale(${0.5 + i * 0.12})" d="${PETAL}"/>`)).join('')}</g></g>`).join('')

// Swallows, the birds that bring spring.
const SWALLOW = 'M44 -6C34 -10 26 -8 18 -4C10 -26 -14 -46 -46 -52C-28 -38 -16 -20 -10 0C-26 4 -44 6 -66 2L-40 11L-62 22C-42 20 -24 16 -8 9C-10 24 -20 38 -34 50C-8 42 12 24 20 6C28 4 36 0 44 -6Z'
const SWALLOWS = ([[560, 250, 0.95, -14], [700, 176, 0.62, -6], [396, 376, 0.5, -20]] as [number, number, number, number][])
  .map(([x, y, size, turn], i) => `<g class="glide g${i}"><path class="swallow" transform="translate(${x} ${y}) rotate(${turn}) scale(${size})" d="${SWALLOW}"/></g>`).join('')

// The app crops the sides of the drawing in a narrow window and its top and foot in a wide one,
// so these pull each part back into view.
const NARROW = [[155, 75], [145, 150], [130, 225], [115, 300], [100, 425], [75, 520], [60, 570]]
  .map(([aspect, by]) => `@media (max-aspect-ratio:${aspect}/100){.right{transform:translateX(-${by}px)}}`)
  .join('')
const WIDE = [[170, 50], [190, 105], [220, 160]]
  .map(([aspect, by]) => `@media (min-aspect-ratio:${aspect}/100){.low{transform:translateY(-${by}px)}.high{transform:translateY(${by}px)}}`)
  .join('')

const STYLE = `
${inks(0)}
.l{fill:none;stroke-linecap:round;stroke-linejoin:round}
.face{fill:url(#petal);stroke:#e79a00;stroke-width:.7}
.rain{opacity:.4;animation:rain 11s linear infinite}
.w1{animation-duration:8.5s}
.w2{animation-duration:6.5s}
.mist{animation:mist 38s ease-in-out infinite alternate}
.m1{animation-duration:52s;animation-direction:alternate-reverse}
.ring{opacity:.5;transform-box:fill-box;transform-origin:50% 50%;animation:ring 9s ease-out infinite}
.r1{animation-delay:-3.2s}.r2{animation-delay:-5.7s}.r3{animation-delay:-1.6s}.r4{animation-delay:-7.1s}.r5{animation-delay:-4.4s}
.open{animation:open 48s ease-in-out infinite}
.o1{animation-delay:-8s}.o2{animation-delay:-16s}.o3{animation-delay:-24s}.o4{animation-delay:-32s}.o5{animation-delay:-40s}
.sway{transform-box:fill-box;transform-origin:100% 100%;animation:sway 12s ease-in-out infinite alternate}
.glide{animation:glide 17s ease-in-out infinite alternate}
.g1{animation-duration:23s}
.g2{animation-duration:20s;animation-direction:alternate-reverse}
.drift{animation:drift 13s ease-in-out infinite alternate}
.p1{animation-delay:-4s}.p2{animation-delay:-8s}
.fall{animation:fall 70s linear infinite}
.f1{animation-duration:54s}
.f2{animation-duration:42s}
@keyframes rain{from{transform:translate(0,0)}to{transform:translate(-100px,1000px)}}
@keyframes mist{from{transform:translateX(-45px)}to{transform:translateX(45px)}}
@keyframes ring{0%{opacity:0;transform:scale(.1)}15%{opacity:.7}100%{opacity:0;transform:scale(1.25)}}
@keyframes open{0%{opacity:0;transform:scale(.15)}6%{opacity:1}38%,94%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(1)}}
@keyframes sway{from{transform:rotate(-.5deg)}to{transform:rotate(.6deg)}}
@keyframes glide{from{transform:translate(-50px,16px)}to{transform:translate(60px,-14px)}}
@keyframes drift{from{transform:translateX(-26px)}to{transform:translateX(26px)}}
@keyframes fall{from{transform:translateY(0)}to{transform:translateY(1000px)}}
${NARROW}@media (max-aspect-ratio:13/10){.birds{transform:translate(-120px,250px)}}@media (max-aspect-ratio:1/1){.birds{transform:translate(20px,420px)}}${WIDE}
@media (prefers-color-scheme:dark){${inks(1)}.face{stroke:#b87a10}.rain{opacity:.22}}
`

const DEFS =
  '<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop class="skyTop-g" offset="0"/><stop class="skyLow-g" offset="0.75"/></linearGradient>' +
  '<linearGradient id="water" x1="0" y1="0" x2="0" y2="1"><stop class="water-g" offset="0" stop-opacity="0"/><stop class="water-g" offset="0.4"/></linearGradient>' +
  '<radialGradient id="dawn"><stop class="dawn-g" offset="0" stop-opacity="0.6"/><stop class="dawn-g" offset="0.45" stop-opacity="0.28"/><stop class="dawn-g" offset="1" stop-opacity="0"/></radialGradient>' +
  '<radialGradient id="petal" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="29"><stop class="petalDeep-g" offset="0.1"/><stop class="petal-g" offset="0.6"/></radialGradient>' +
  // The app gives replies no backing of their own in every view, so the drawing itself fades where the words sit.
  '<linearGradient id="veil"><stop class="veil-g" offset="0" stop-opacity="0.55"/><stop class="veil-g" offset="0.25" stop-opacity="0.76"/><stop class="veil-g" offset="0.83" stop-opacity="0.76"/><stop class="veil-g" offset="0.97" stop-opacity="0.15"/></linearGradient>' +
  Object.entries(ART).map(([id, art]) => `<g id="${id}">${art}</g>`).join('')

export const SCENE =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">' +
  `<style>${STYLE}</style><defs>${DEFS}</defs>` +
  '<rect width="1600" height="1000" fill="url(#sky)"/><ellipse cx="560" cy="640" rx="760" ry="420" fill="url(#dawn)"/>' +
  `<g class="low">${MIST}${WATER}${RIPPLES}${FLOATING}</g>` +
  `<g class="birds">${SWALLOWS}</g>` + PETALS +
  `<g class="high"><g class="right"><g class="sway">${BRANCH}</g></g></g>` +
  RAIN +
  '<rect width="1600" height="1000" fill="url(#veil)"/>' +
  '</svg>'
