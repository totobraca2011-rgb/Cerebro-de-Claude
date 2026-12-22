// El bichito: flota sobre el chat, se para donde no hay texto y salta.
// La app solo le pasa el mouse sobre lo pintado: el resto del chat sigue igual.
// Está dibujado en una grilla de 12 x 8 píxeles; U y V son un píxel en celdas.
const U = 0.75
const V = 0.308
const W = 12 * U
const H = 8 * V
const TICK = 40
const LID = 20 // cuadros que tarda en sacar o guardar la compu
const LAND = 12 // cuadros que dura el aterrizaje
const SKIN = '#D87756'
const SHADE = '#BE694C'
const EYE = '#0B0705'
const GREY = '#8E9095'
const HELLO = '¡Hola Tomy!'

const clamp = (v, max, min = 0) => Math.max(min, Math.min(v, max))
const pick = list => list[Math.floor(Math.random() * list.length)]
const between = (a, b) => Math.round((a + Math.random() * (b - a)) / TICK)

const hits = (x, y, w, h, b) =>
  x < b.x + b.columns && x + w > b.x && y < b.y + b.rows - 0.05 && y + h > b.y + 0.05

const isFree = (surface, x, y, w = W, h = H) =>
  x >= 0 && y >= 0 && x + w <= surface.columns + 0.01 && y + h <= surface.rows + 0.01 &&
  !surface.beneath.some(b => hits(x, y, w, h, b))

/** Lugares donde entra sin tapar nada. `brick`: necesita su propio ladrillito. */
const spots = surface => {
  const found = []
  const add = (x, y, brick) => {
    if (isFree(surface, x, y, W, brick ? H + 0.4 : H)) found.push({ x, y, brick })
  }
  const floor = surface.rows - H
  for (let x = 1; x + W < surface.columns; x += 4) add(x, floor, false)
  for (const b of surface.beneath) {
    for (let x = b.x; x + W <= b.x + b.columns; x += 4) add(x, b.y - H, false)
  }
  const gap = Math.max(4, surface.rows / 6)
  for (let y = 2; y < floor - 3; y += gap) {
    for (let x = 1; x + W < surface.columns; x += 9) add(x, y, true)
  }
  return found
}

/** Primer apoyo cayendo desde `from` hasta `to`: un renglón donde entra parado, o el piso. */
const support = (surface, x, from, to) => {
  const floor = surface.rows - H
  const mid = x + W / 2
  const tops = surface.beneath
    .filter(b => mid >= b.x && mid <= b.x + b.columns)
    .map(b => b.y - H)
    .filter(y => y >= from - 0.05 && y <= to && isFree(surface, x, y))
  if (to >= floor) tops.push(floor)
  return tops.length > 0 ? Math.min(...tops) : undefined
}

const jumpTo = (s, to) => {
  const far = Math.hypot(to.x - s.x, (to.y - s.y) * 2)
  Object.assign(s, { from: { x: s.x, y: s.y }, to, t: 0, frames: Math.min(30, 12 + Math.round(far / 5)), brick: false, wave: 0 })
}

const drop = (s, vx = 0) => Object.assign(s, { isFalling: true, vx, vy: 0, brick: false, to: null })

// Lo que cambia de un cuadro a otro estando quieto; si es igual, no se redibuja.
const pose = s => [
  s.look, s.isBlinking, s.land, s.lid, s.isHidden,
  s.wave > 0 && s.n % 12 < 6, s.wave > 0, s.lid === LID && s.n % 8 < 4,
].join()

const swing = (s, surface) => {
  const d = s.drag
  // Se acomoda hasta quedar colgando del puntero por arriba de la cabeza.
  d.dx += (W / 2 - d.dx) * 0.3
  d.dy += (V * 0.5 - d.dy) * 0.3
  const x = clamp(d.x - d.dx, surface.columns - W)
  const speed = x - s.x
  s.x = x
  s.y = clamp(d.y - d.dy, surface.rows - H)
  // Péndulo: el tirón del mouse lo inclina para atrás y después se hamaca solo.
  s.leanV = (s.leanV - (speed - d.speed) * 0.16 - speed * 0.012 - s.lean * 0.11) * 0.9
  s.lean = surface.isMotionReduced ? 0 : clamp(s.lean + s.leanV, 0.55, -0.55)
  d.speed = speed
  s.throwX = s.throwX * 0.6 + speed * 0.4
}

const fall = (s, surface) => {
  s.vy = Math.min(s.vy + 0.07, 1.6)
  s.vx *= 0.97
  s.lean *= 0.85
  const x = s.x + s.vx
  s.x = clamp(x, surface.columns - W)
  if (s.x !== x) s.vx *= -0.5
  const y = support(surface, s.x, s.y, s.y + s.vy)
  if (y === undefined) {
    s.y += s.vy
    return
  }
  const isHard = s.vy > 0.5
  Object.assign(s, { y, isFalling: false, lean: 0, leanV: 0, land: isHard ? LAND : 4, isDusty: isHard })
}

const step = (s, surface) => {
  if (surface.columns < W + 2 || surface.rows < H + 1) return false
  s.n += 1

  if (!s.isPlaced) {
    const at = spots(surface)
    if (at.length === 0) return false
    const start = at.filter(p => p.y >= surface.rows - H - 0.1).pop() ?? pick(at)
    Object.assign(s, start, { isPlaced: true, wait: between(6000, 8000) })
    return true
  }

  if (s.drag?.isMoved) {
    swing(s, surface)
    return true
  }
  if (s.drag) return false
  if (s.isFalling) {
    fall(s, surface)
    return true
  }

  if (s.to) {
    s.t += 1
    const k = s.t / s.frames
    const lift = 2.5 + Math.abs(s.to.x - s.from.x) / 14
    s.x = s.from.x + (s.to.x - s.from.x) * k
    s.y = Math.max(0, s.from.y + (s.to.y - s.from.y) * k - lift * 4 * k * (1 - k))
    if (s.t >= s.frames) {
      Object.assign(s, s.to, { to: null, land: 4, isDusty: false, wait: s.isWorking ? between(25000, 40000) : between(9000, 18000) })
    }
    return true
  }

  const before = pose(s)
  if (s.isHelloDue && !s.isGreeting && s.n > 15) {
    Object.assign(s, { isGreeting: true, wave: between(4000, 4000), wait: Math.max(s.wait, between(5000, 6000)) })
    surface.post('greeted')
  }
  if (!s.isHelloDue) s.isGreeting = false
  if (s.land > 0) s.land -= 1
  if (s.wave > 0) s.wave -= 1
  s.lid = clamp(s.lid + (s.isWorking ? 1 : -1), LID)
  s.isBlinking = s.n % 95 < 4
  if (s.n % 45 === 0) s.look = pick([-1, 0, 0, 1])

  // Donde lo dejó Tomy se queda. Si el renglón se mueve o aparece texto, cae.
  if (s.isPinned) {
    const x = clamp(s.x, surface.columns - W)
    const floor = surface.rows - H
    const isMoved = x !== s.x || s.y > floor
    Object.assign(s, { x, y: Math.min(s.y, floor) })
    const isHeldUp = s.y >= floor - 0.05 || support(surface, s.x, s.y - 0.1, s.y + 0.1) !== undefined
    if (s.n % 8 === 0 && !isHeldUp) drop(s)
    return isMoved || s.isFalling || before !== pose(s)
  }

  s.wait -= 1
  const isCovered = s.n % 8 === 0 && !isFree(surface, s.x, s.y)
  if (s.isHidden && s.n % 8 === 0 && !isCovered) {
    s.isHidden = false
    return true
  }
  if ((s.wait <= 0 || isCovered) && !surface.isMotionReduced) {
    const at = spots(surface).filter(p => Math.abs(p.x - s.x) + Math.abs(p.y - s.y) > 3)
    s.isHidden = isCovered && at.length === 0
    const ledges = at.filter(p => !p.brick)
    if (at.length > 0) jumpTo(s, pick(ledges.length > 0 && Math.random() < 0.7 ? ledges : at))
    else s.wait = between(3000, 5000)
    return true
  }
  return before !== pose(s)
}

const listen = (s, surface) => event => {
  const x = event.fine?.x ?? event.x + 0.5
  const y = event.fine?.y ?? event.y + 0.5

  if (event.type === 'down' && event.button === 'left') {
    s.drag = { dx: x - s.x, dy: y - s.y, x, y, fromX: x, fromY: y, speed: 0, isMoved: false }
    Object.assign(s, { to: null, isFalling: false, lean: 0, leanV: 0, throwX: 0 })
  } else if (s.drag && event.type === 'move') {
    // El movimiento en sí lo hace `swing`, un cuadro a la vez.
    Object.assign(s.drag, { x, y })
    if (Math.abs(x - s.drag.fromX) + Math.abs(y - s.drag.fromY) > 0.8) s.drag.isMoved = true
  } else if (s.drag && event.type === 'up') {
    const { isMoved } = s.drag
    s.drag = null
    s.isPinned = isMoved
    // Un toque sin arrastrar: vuelve a pasear, empezando con un salto.
    if (isMoved) drop(s, clamp(s.throwX, 1.5, -1.5))
    else s.wait = 0
    surface.setState({ s })
  }
}

/** Los rectángulos [x, y, ancho, alto, color] del cuadro, en píxeles de la grilla. */
const sprite = s => {
  const legs = (top, tall, shift = () => 0) => [2, 4, 7, 9].map((x, i) => [x + shift(i), top, 1, tall, SKIN])
  const eyes = (x, y) => {
    const h = s.isBlinking ? 0.25 : 1
    return [[x + 1, y + (1 - h) / 2, 1, h, EYE], [x + 6, y + (1 - h) / 2, 1, h, EYE]]
  }

  if (s.drag?.isMoved || s.isFalling) {
    // Colgando o cayendo: fila por fila, cada una más corrida que la de arriba.
    const at = row => s.lean * row
    const flap = s.isFalling ? (s.n % 4 < 2 ? 0 : 1.2) : s.n % 16 < 8 ? 0 : 0.4
    const kick = i => at(7) + ((i + Math.floor(s.n / (s.isFalling ? 2 : 6))) % 2 === 0 ? 0.5 : -0.5)
    return [
      ...[0, 1, 2, 3, 4, 5].map(row => [2 + at(row), row, 8, 1.05, SKIN]),
      [0.2 + at(0), -0.8 + flap, 2, 2, SKIN],
      [9.8 + at(0), -0.8 + (s.isFalling ? 1.2 - flap : flap), 2, 2, SKIN],
      ...legs(6, s.isFalling ? 1.6 : 2.2, kick),
      ...eyes(2 + at(1), 1),
    ]
  }

  if (s.to) {
    return [[2, 0, 8, 6, SKIN], [0, 0.5, 2, 2, SKIN], [10, 0.5, 2, 2, SKIN], ...legs(6, 1), ...eyes(2, 1)]
  }

  if (s.lid === LID) {
    // Tecleando, de costado, con la compu en el piso.
    const tap = s.n % 8 < 4 ? 0 : 0.5
    return [
      [0, 0, 2.2, 6, SHADE], [2.2, 0, 6.6, 6, SKIN], [8.8, 2.7, 1.6, 2.1, SKIN],
      ...[[0.5, SHADE], [2.7, SKIN], [5.4, SKIN], [7.3, SKIN]].flatMap(([x, c]) => [[x, 6, 1, 1, c], [x - 0.5, 7, 1, 1, c]]),
      ...[3.3, 7.6].map(x => [x, s.isBlinking ? 2 : 1.6, 1, s.isBlinking ? 0.25 : 1, EYE]),
      [9.3, 7.5, 3, 0.5, GREY],
      ...[0, 1, 2, 3, 4].map(i => [12.1 + i * 0.5, 6.9 - i * 0.6, 0.6, 0.65, GREY]),
      [8.8, 5.3 + tap, 2.1, 1.5, SHADE],
    ]
  }

  if (s.lid > 0) {
    // Sacando la compu: la levanta con la mano, como mostrándola.
    const open = 3 * Math.min(1, s.lid / (LID * 0.6))
    return [
      [2, 0, 8, 6, SKIN], [0, 2.5, 2, 2, SKIN], [10, -0.4, 2, 2, SKIN], ...legs(6, 2), ...eyes(2, 1),
      [10.5, -0.9, 2.9, 0.5, GREY], [12.9, -0.9 - open, 0.5, open + 0.1, GREY],
    ]
  }

  // Aplastado al aterrizar: se achata, rebota apenas y se acomoda.
  const squash = s.land === 0 ? 0 : s.isDusty ? [0, 0.4, 0.2, -0.3, -0.6, -0.4, 0.4, 1.2, 2, 2.4, 2.4, 2][s.land - 1] : 0.7
  const fat = Math.max(0, squash * 0.4)
  const isUp = s.wave > 0 && s.n % 12 < 6
  const look = s.look * 0.5
  const parts = [
    [2 - fat, squash, 8 + fat * 2, 6, SKIN],
    [0 - fat, 2 + squash, 2, 2, SKIN],
    [10 + fat, isUp ? 0 : 2 + squash, 2, 2, SKIN],
    ...legs(6 + Math.max(0, squash), 2 - Math.max(0, squash)).filter(p => p[3] > 0),
    ...eyes(2 + look, 1 + squash),
  ]
  if (s.land > 0 && s.isDusty) {
    const k = 1 - s.land / LAND
    for (const [side, far, up] of [[-1, 3, 1], [-1, 1.8, 2], [1, 3, 1], [1, 1.8, 2]]) {
      const size = 0.9 * (1 - k)
      parts.push([6 + side * (5 + far * k), 7.5 - up * k * 1.6, size, size, '#9A958C'])
    }
  }
  return parts
}

const Pet = (props, surface) => {
  const { Box, Text } = surface.elements
  let s = surface.state?.s
  if (s === undefined) {
    s = { n: 0, x: 0, y: 0, look: 0, land: 0, wave: 0, wait: 0, lid: 0, lean: 0, leanV: 0, throwX: 0, to: null, drag: null, wasFocused: true }
    surface.setState({ s })
    surface.onPointer(listen(s, surface))
    surface.every(TICK, () => {
      if (surface.isWindowFocused && !s.wasFocused) surface.post('back')
      s.wasFocused = surface.isWindowFocused
      if (surface.isWindowFocused && step(s, surface)) surface.setState({ s })
    })
  }
  if (!surface.isWindowFocused) s.wasFocused = false
  s.isWorking = props?.isWorking === true
  s.isHelloDue = props?.isHelloDue === true
  if (!s.isPlaced || s.isHidden) return Box({ width: '100%', height: '100%' })

  const parts = sprite(s).map(([x, y, w, h, backgroundColor]) =>
    Box({ position: 'absolute', left: s.x + x * U, top: s.y + y * V, width: w * U, height: h * V, backgroundColor }))

  const isStill = s.to === null && !s.isFalling && !s.drag?.isMoved
  if (s.brick && isStill) {
    for (const [x, y, w, h, backgroundColor] of [[0.5, H, W - 1, 0.2, '#8A5A3C'], [1, H + 0.2, W - 2, 0.15, '#5E3A26']]) {
      parts.push(Box({ position: 'absolute', left: s.x + x, top: s.y + y, width: w, height: h, backgroundColor }))
    }
  }
  if (s.wave > 0 && isStill) {
    const w = HELLO.length + 2
    const side = [s.x + W + 0.5, s.x - w - 0.5].find(x => isFree(surface, x, s.y, w, 1))
    if (side !== undefined) {
      parts.push(Box({ position: 'absolute', left: side, top: s.y, width: w, height: 1, backgroundColor: '#FFF4E6', justifyContent: 'center',
        children: Text({ color: '#3B2417', bold: true, wrap: 'clip', children: HELLO }) }))
    }
  }
  return Box({ width: '100%', height: '100%', children: parts })
}

export default Pet
