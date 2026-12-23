import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

const lastSeen = atom({ plugin: 'bichito', key: 'lastSeen' } as const, 0)
const isHelloDue = atom({ plugin: 'bichito', key: 'isHelloDue' } as const, false)

// Cuánto tiempo sin actividad cuenta como "me fui y volví".
const AWAY_MS = 15 * 60 * 1000

const seen = async ($: EngineInterface) => {
  const now = await $.clock.now()
  if (now - (await read($, lastSeen)) > AWAY_MS) {
    await update($, isHelloDue, () => true)
  }
  await update($, lastSeen, () => now)
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await seen($)
    return next(e)
  })

  on('prompt.submit', async ($, e, next) => {
    await seen($)
    return next(e)
  })

  // Un trabajo largo no es ausencia: la cuenta arranca cuando termina.
  on('turn.complete', async ($, e, next) => {
    const now = await $.clock.now()
    await update($, lastSeen, () => now)
    return next(e)
  })

  // El bichito avisa que ya saludó, o que la ventana volvió a estar en uso.
  on('ui.message', async ($, e, next) => {
    if (e.element === 'pet') {
      if (e.data === 'greeted') await update($, isHelloDue, () => false)
      if (e.data === 'back') await seen($)
    }
    return next(e)
  })

  on('ui.render', { component: 'BesidePrompt' }, async ($, e, next) => {
    const { floatRows, floatColumns, maxColumns, isWorking } = e.props

    if (e.surface !== 'desktop' || floatRows < 4 || floatColumns < 14) {
      return next(e)
    }

    const props = { isWorking, isHelloDue: await read($, isHelloDue) }
    const { Box, Client } = $.ui.resolve(e)

    // Celda de ancho 0: no ocupa lugar. Lo que flota cubre el chat entero.
    return (
      <Box width={0} height={1}>
        <Box position="absolute" anchor="above" right={-maxColumns} width={floatColumns} height={floatRows}>
          <Client key="pet" module="./pet.mjs" props={props} width={floatColumns} height={floatRows} />
        </Box>
      </Box>
    )
  })
}
