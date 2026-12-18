type Point = { x: number; y: number }
type Pose = { card: Point; left: Point; right: Point; scan: number; grip: number; belt: number; tilt: number }

const parkedLeft = { x: 261, y: 141 }
const parkedRight = { x: 485, y: 142 }
const dock = { x: 352, y: 219 }
const pickup = { x: 240, y: 258 }
const wrist = (p: Point): Point => ({ x: p.x, y: p.y - 52 })
const ease = (n: number) => n * n * (3 - 2 * n)
const clamp = (n: number) => Math.max(0, Math.min(1, n))
const mix = (a: Point, b: Point, t: number): Point => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t })
export const cycleDuration = 6800

export function workcellPose(ms: number): Pose {
  const phase = (from: number, to: number) => ease(clamp((ms - from) / (to - from)))
  const feed = phase(0, 580)
  const carry = phase(750, 1770)
  const settled = phase(1770, 2260)
  const inspection = phase(1840, 2330) - phase(2900, 3410)
  const scan = (ms - 2300) / 650
  const card = ms >= 5500 ? mix(dock, { x: 820, y: 219 }, phase(5500, 6650)) : ms < 750 ? mix({ x: -120, y: 258 }, pickup, feed) : {
    ...mix(pickup, dock, carry),
    y: mix(pickup, dock, carry).y - Math.sin(Math.PI * carry) * 69,
  }
  const left = ms < 750 ? mix(parkedLeft, wrist(pickup), phase(90, 750)) :
    mix(wrist(card), parkedLeft, settled)
  const right = mix(parkedRight, { x: 410, y: 155 }, inspection)
  return { card, left, right, scan, grip: phase(630, 750) - phase(1770, 1870), belt: feed, tilt: -Math.sin(Math.PI * carry) * 4 }
}

const stroke = (c: CanvasRenderingContext2D, a: Point, b: Point, color: string | CanvasGradient, width = 1) => {
  c.beginPath()
  c.moveTo(a.x, a.y)
  c.lineTo(b.x, b.y)
  c.strokeStyle = color
  c.lineWidth = width
  c.stroke()
}

function ellipse(c: CanvasRenderingContext2D, p: Point, rx: number, ry: number, color: string, edge?: string) {
  c.beginPath()
  c.ellipse(p.x, p.y, rx, ry, 0, 0, Math.PI * 2)
  c.fillStyle = color
  c.fill()
  if (edge) {
    c.lineWidth = 1
    c.strokeStyle = edge
    c.stroke()
  }
}

function polygon(c: CanvasRenderingContext2D, vertices: Point[], fill: string, edge: string) {
  c.beginPath()
  vertices.forEach(({ x, y }, i) => i ? c.lineTo(x, y) : c.moveTo(x, y))
  c.closePath()
  c.fillStyle = fill
  c.fill()
  c.strokeStyle = edge
  c.lineWidth = 1
  c.stroke()
}

function pedestal(c: CanvasRenderingContext2D, base: Point) {
  ellipse(c, { x: base.x + 6, y: base.y + 26 }, 70, 17, '#080c12bb')
  c.fillStyle = '#191f29'
  c.fillRect(base.x - 51, base.y + 8, 102, 13)
  ellipse(c, { x: base.x, y: base.y + 21 }, 51, 12, '#171e28', '#465262')
  ellipse(c, { x: base.x, y: base.y + 9 }, 51, 13, '#3a4654', '#697889')
  c.fillStyle = '#232c38'
  c.fillRect(base.x - 33, base.y - 5, 66, 13)
  ellipse(c, { x: base.x, y: base.y + 7 }, 33, 9, '#23303b', '#71808d')
  ellipse(c, { x: base.x, y: base.y - 6 }, 33, 10, '#4b5865', '#71808d')
  ellipse(c, { x: base.x + 42, y: base.y + 9 }, 2, 2, '#ff9c69')
}

function arm(c: CanvasRenderingContext2D, base: Point, end: Point, mirror: number, warm: boolean, grip: number) {
  const shoulder = { x: base.x, y: base.y - 27 }
  const first = warm ? 129 : 112
  const second = warm ? 126 : 118
  const dx = end.x - shoulder.x
  const dy = end.y - shoulder.y
  const distance = Math.hypot(dx, dy)
  const offset = Math.acos(Math.max(-1, Math.min(1, (first ** 2 + distance ** 2 - second ** 2) / (2 * first * distance))))
  const angle = Math.atan2(dy, dx) + mirror * offset
  const elbow = { x: shoulder.x + first * Math.cos(angle), y: shoulder.y + first * Math.sin(angle) }
  const bright = warm ? '#ffbb89' : '#e1e8ed'
  const body = warm ? '#dc774f' : '#889aac'
  const shadow = warm ? '#7f3b2b' : '#485c70'

  for (const [from, to, width] of [[shoulder, elbow, 34], [elbow, end, 26]] as const) {
    const direction = Math.atan2(to.y - from.y, to.x - from.x)
    c.save()
    c.translate(from.x, from.y)
    c.rotate(direction)
    const length = Math.hypot(to.x - from.x, to.y - from.y)
    const casing = c.createLinearGradient(0, -width / 2, 0, width / 2)
    casing.addColorStop(0, bright)
    casing.addColorStop(.24, body)
    casing.addColorStop(.72, body)
    casing.addColorStop(1, shadow)
    c.beginPath()
    c.roundRect(-5, -width / 2 + 4, length + 13, width, 7)
    c.fillStyle = '#0b111b'
    c.fill()
    c.beginPath()
    c.roundRect(-5, -width / 2, length + 10, width, 7)
    c.fillStyle = casing
    c.fill()
    c.strokeStyle = shadow
    c.lineWidth = 1.5
    c.stroke()
    stroke(c, { x: 14, y: -width / 2 + 5 }, { x: length - 11, y: -width / 2 + 5 }, bright)
    stroke(c, { x: 17, y: 5 }, { x: length - 8, y: 5 }, shadow, 3)
    for (const x of [28, 35, 42]) stroke(c, { x, y: -4 }, { x: x - 3, y: 3 }, shadow, 2)
    c.restore()
  }

  for (const [joint, radius] of [[shoulder, 22], [elbow, 18], [end, 12]] as const) {
    ellipse(c, { x: joint.x + 2, y: joint.y + 4 }, radius, radius, '#121924', '#4f5f6e')
    ellipse(c, joint, radius, radius, shadow, bright)
    ellipse(c, joint, radius - 4, radius - 4, body, '#151f2b')
    ellipse(c, joint, radius - 8, radius - 8, '#283544', bright)
    ellipse(c, joint, 3, 3, bright)
    for (let i = 0; i < 4; i++) {
      const theta = i * Math.PI / 2 + Math.PI / 4
      ellipse(c, { x: joint.x + Math.cos(theta) * (radius - 5), y: joint.y + Math.sin(theta) * (radius - 5) }, 1.5, 1.5, '#172231')
    }
  }

  const toolWidth = warm ? 27 : 34
  c.fillStyle = '#121b27'
  c.fillRect(end.x - toolWidth / 2, end.y + 9, toolWidth, 13)
  stroke(c, { x: end.x - toolWidth / 2, y: end.y + 11 }, { x: end.x + toolWidth / 2, y: end.y + 11 }, '#8896a6', 2)
  if (warm) {
    const opening = 17 - grip * 5
    for (const side of [-1, 1]) {
      const hinge = { x: end.x + side * 11, y: end.y + 21 }
      const jaw = { x: end.x + side * opening, y: end.y + 29 }
      stroke(c, hinge, jaw, '#b6c2cc', 4)
      stroke(c, jaw, { x: jaw.x - side * 5, y: end.y + 33 }, '#b6c2cc', 4)
    }
  } else {
    stroke(c, { x: end.x - 9, y: end.y + 20 }, { x: end.x + 9, y: end.y + 20 }, '#82e8d3', 3)
  }
}

export function paintWorkcell(c: CanvasRenderingContext2D, { left, right, card, scan, grip, belt }: Pose) {
  c.clearRect(0, 0, 700, 360)
  const flood = c.createRadialGradient(355, 175, 20, 350, 180, 360)
  flood.addColorStop(0, '#28394d')
  flood.addColorStop(1, '#111a27')
  c.fillStyle = flood
  c.fillRect(0, 0, 700, 360)
  for (let x = 21; x < 700; x += 22) {
    for (let y = 18; y < 231; y += 22) {
      c.fillStyle = '#687b912f'
      c.fillRect(x, y, 1, 1)
    }
  }
  c.fillStyle = '#151f2c'
  c.fillRect(0, 235, 700, 125)
  for (const y of [235, 247, 263, 284, 313, 351]) stroke(c, { x: 0, y }, { x: 700, y }, '#43556a77')
  for (let x = -360; x <= 1060; x += 63) stroke(c, { x: 350 + (x - 350) * .52, y: 235 }, { x, y: 360 }, '#43556a77')

  // The base coordinate frame shares the floor grid perspective.
  const origin = { x: 48, y: 327 }
  for (const [label, dx, dy, color] of [
    ['X', 30, 0, '#d39077'], ['Y', 17, -10, '#91c8b5'], ['Z', 0, -29, '#9fb6ce']
  ] as const) {
    const tip = { x: origin.x + dx, y: origin.y + dy }
    stroke(c, origin, tip, color, 1.5)
    c.font = '9px monospace'
    c.fillStyle = color
    c.fillText(label, tip.x + 3, tip.y - 2)
  }

  const station = [{ x: 219, y: 270 }, { x: 455, y: 270 }, { x: 491, y: 318 }, { x: 188, y: 318 }]
  polygon(c, [...station.slice(2), { x: 188, y: 331 }, { x: 491, y: 331 }], '#101722', '#4d6072')
  polygon(c, station, '#273441', '#66798c')
  for (let x = 206, i = 0; x < 470; x += 15, i++) {
    const shift = (belt * 27) % 15
    stroke(c, { x: 230 + i * 11.5 + shift, y: 274 }, { x: x + shift, y: 313 }, '#516477', 3)
  }
  stroke(c, { x: 188, y: 318 }, { x: 491, y: 318 }, '#9eacb8', 1)
  for (let x = 205; x < 480; x += 9) {
    stroke(c, { x, y: 328 }, { x: x + 3, y: 322 }, '#b4865970', 2)
  }

  const leftBase = { x: 143, y: 287 }
  const rightBase = { x: 558, y: 289 }
  pedestal(c, leftBase)
  pedestal(c, rightBase)

  // Sample the same pose function that drives the handling wrist.
  c.save()
  c.setLineDash([2, 5])
  c.beginPath()
  for (let t = 750; t <= 1770; t += 30) {
    const point = workcellPose(t).left
    if (t === 750) c.moveTo(point.x, point.y)
    else c.lineTo(point.x, point.y)
  }
  c.strokeStyle = '#e7ab888a'
  c.lineWidth = 1.3
  c.stroke()
  c.restore()

  if (scan >= 0 && scan <= 1) {
    for (const sx of [-1, 1]) {
      for (const sy of [-1, 1]) {
        const corner = { x: card.x + sx * 94, y: card.y + sy * 32 }
        stroke(c, corner, { x: corner.x - sx * 10, y: corner.y }, '#8ed8c6', 2)
        stroke(c, corner, { x: corner.x, y: corner.y - sy * 9 }, '#8ed8c6', 2)
      }
    }
    const y = card.y - 19 + scan * 38
    polygon(c, [{ x: right.x, y: right.y + 21 }, { x: card.x - 77, y }, { x: card.x + 77, y }], '#82e8d330', '#82e8d380')
  }

  c.save()
  c.setLineDash([4, 6])
  stroke(c, { x: dock.x, y: 246 }, { x: dock.x, y: 282 }, '#82e8d3a0')
  c.restore()
  ellipse(c, { x: dock.x, y: 287 }, 15, 4, '#82e8d322', '#82e8d3aa')
  // The inspection rail supports the card after the gripper opens.
  stroke(c, { x: 266, y: 249 }, { x: 700, y: 249 }, '#151e29', 7)
  stroke(c, { x: 266, y: 246 }, { x: 700, y: 246 }, '#86949d', 2)
  for (const x of [304, 414, 666]) {
    stroke(c, { x, y: 251 }, { x: x + 12, y: 276 }, '#4e5f6c', 4)
  }
  arm(c, leftBase, left, -1, true, grip)
  arm(c, rightBase, right, 1, false, 0)
}
