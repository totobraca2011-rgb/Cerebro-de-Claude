import { expect, mock, test } from 'claude-code/testing'

const PROPS = { maxColumns: 6, floatRows: 30, floatColumns: 90, isWorking: false, view: {} }
const CELL = { plugin: 'bichito', component: 'BesidePrompt', requestId: 'beside-prompt', surface: 'desktop', props: PROPS } as const
const H = 8 * 0.308
const TEXT = [
  { x: 10, y: 4, columns: 60, rows: 1, kind: 'conversation' },
  { x: 10, y: 5, columns: 25, rows: 1, kind: 'conversation' },
  { x: 10, y: 14, columns: 50, rows: 6, kind: 'conversation' },
] as const

const START = { cwd: '/', surface: 'desktop', isInteractive: true } as const
const beneath = (on: any) => {
  on('session.start', (_: any, e: any) => ({ cwd: e.cwd }))
  on('prompt.submit', (_: any, e: any) => ({ text: e.text }))
  return mock.clock(on, { now: 1_800_000_000_000 } as any)
}
const open = async ($: any, shapes: any = TEXT) => {
  const ui = await $.ui.mount(CELL)
  await ui.resize({ columns: 90, rows: 30 })
  await ui.setBeneath(shapes)
  await ui.advance(80)
  return ui
}
const boxes = async (ui: any) => (await ui.findAll({ type: 'Box', in: 'pet' })).map((b: any) => b.props)
const GREY = '#8E9095'
// Los ojos: siempre dos, el más a la izquierda ubica al bichito.
const eye = async (ui: any) => (await boxes(ui)).filter((p: any) => p.backgroundColor === '#0B0705').sort((a: any, b: any) => a.left - b.left)[0]
const says = async (ui: any) => (await ui.find({ type: 'Text', text: /Hola Tomy/, in: 'pet' })) !== undefined

const drag = async (ui: any, x: number, y: number) => {
  const e = await eye(ui)
  await ui.pointer({ type: 'down', x: e.left + 1, y: e.top + 0.5, button: 'left' })
  for (let i = 1; i <= 10; i += 1) {
    await ui.pointer({ type: 'move', x: e.left + ((x - e.left) * i) / 10, y: e.top + ((y - e.top) * i) / 10, button: 'left' })
    await ui.advance(40)
  }
}

test('saluda al iniciar, y no de nuevo salvo tras un rato de ausencia', async ($, on) => {
  const clock = beneath(on)
  await $.session.start(START)
  const ui = await open($)
  await ui.advance(1500)
  expect(await says(ui)).toBe(true)

  let again = 0
  for (let i = 0; i < 100; i += 1) {
    await ui.advance(3000)
    if (i > 2 && (await says(ui))) again += 1
  }
  expect(again).toBe(0)

  // Dos minutos: no cuenta como ausencia.
  await ui.setWindowFocused(false)
  await clock.advance(2 * 60_000)
  await ui.setWindowFocused(true)
  let soon = 0
  for (let i = 0; i < 20; i += 1) { await ui.advance(500); if (await says(ui)) soon += 1 }
  expect(soon).toBe(0)

  // Veinte minutos: saluda al volver.
  await ui.setWindowFocused(false)
  await clock.advance(20 * 60_000)
  await ui.setWindowFocused(true)
  let back = 0
  for (let i = 0; i < 40; i += 1) { await ui.advance(500); if (await says(ui)) back += 1 }
  expect(back > 0).toBe(true)
  await ui.unmount()
})

test('paseando, nunca descansa sobre el texto', async ($, on) => {
  beneath(on)
  const ui = await open($)
  const places = new Set<string>()
  let previous = ''
  for (let i = 0; i < 500; i += 1) {
    await ui.advance(280)
    const all = await boxes(ui)
    const body = all.find((p: any) => Math.abs(p.width - 6) < 0.01 && p.backgroundColor === '#D87756')
    if (!body) continue
    const now = `${body.left.toFixed(2)},${body.top.toFixed(2)}`
    if (now === previous) {
      places.add(now)
      const x = body.left - 1.5
      const y = body.top
      expect(TEXT.some(b => x < b.x + b.columns - 0.1 && x + 9 > b.x + 0.1 && y < b.y + b.rows - 0.1 && y + H > b.y + 0.1)).toBe(false)
    }
    previous = now
  }
  expect(places.size > 4).toBe(true)
  await ui.unmount()
})

test('cuelga del mouse, se balancea, cae sobre el renglón y se queda', async ($, on) => {
  beneath(on)
  const ui = await open($)
  await drag(ui, 40, 8)
  const lean = async () => {
    const rows = (await boxes(ui)).filter((p: any) => Math.abs(p.width - 6) < 0.01).sort((a: any, b: any) => a.top - b.top)
    expect(rows).toHaveLength(6)
    return rows[5].left - rows[0].left
  }
  const leans: number[] = []
  for (let i = 0; i < 40; i += 1) { await ui.advance(40); leans.push(await lean()) }
  expect(Math.max(...leans) > 0.2 || Math.min(...leans) < -0.2).toBe(true)
  // Quieto en la mano, el balanceo se apaga.
  await ui.advance(8000)
  expect(Math.abs(await lean()) < 0.1).toBe(true)

  await ui.pointer({ type: 'up', x: 40, y: 8, button: 'left' })
  await ui.advance(3000)
  const at = await eye(ui)
  // Parado en el renglón de y=14: los ojos quedan una fila bajo la cabeza.
  expect(Math.abs(at.top - (14 - H + 0.308)) < 0.3).toBe(true)
  await ui.advance(60_000)
  const later = await eye(ui)
  expect(Math.abs(later.left - at.left) < 1.6 && Math.abs(later.top - at.top) < 0.3).toBe(true)

  // Se va el renglón: cae al piso.
  await ui.setBeneath([])
  await ui.advance(4000)
  expect((await eye(ui)).top > 27).toBe(true)
  await ui.unmount()
})

test('un toque sin arrastrar lo manda a pasear', async ($, on) => {
  beneath(on)
  const ui = await open($)
  await drag(ui, 75, 20)
  await ui.pointer({ type: 'up', x: 75, y: 20, button: 'left' })
  await ui.advance(4000)
  const at = await eye(ui)
  await ui.pointer({ type: 'down', x: at.left, y: at.top, button: 'left' })
  await ui.pointer({ type: 'up', x: at.left, y: at.top, button: 'left' })
  await ui.advance(3000)
  const now = await eye(ui)
  expect(Math.abs(now.left - at.left) + Math.abs(now.top - at.top) > 2).toBe(true)
  await ui.unmount()
})

test('saca la compu al trabajar y la guarda al terminar', async ($, on) => {
  beneath(on)
  const ui = await open($, [])
  const laptop = async () => (await boxes(ui)).filter((p: any) => p.backgroundColor === GREY).length
  expect(await laptop()).toBe(0)
  await ui.redraw({ ...PROPS, isWorking: true })
  await ui.advance(400)
  expect(await laptop()).toBe(2)
  await ui.advance(1000)
  expect(await laptop()).toBe(6)
  await ui.redraw(PROPS)
  await ui.advance(1500)
  expect(await laptop()).toBe(0)
  await ui.unmount()
})

test('sin lugar libre se esconde, y vuelve cuando hay', async ($, on) => {
  beneath(on)
  const ui = await open($)
  await ui.setBeneath([{ x: 0, y: 0, columns: 90, rows: 30, kind: 'conversation' }])
  await ui.advance(1000)
  expect(await boxes(ui)).toHaveLength(1)
  await ui.setBeneath([])
  await ui.advance(1000)
  expect((await boxes(ui)).length > 5).toBe(true)
  await ui.unmount()
})
