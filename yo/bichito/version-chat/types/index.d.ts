export type HelloDue = boolean

declare module 'claude-code' {
  interface PluginState {
    bichito: { lastSeen: number; isHelloDue: HelloDue }
  }
}
