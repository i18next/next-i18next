import { cache } from 'react'
import type { i18n as I18NextClient, Resource } from 'i18next'
import type { I18nConfig, NormalizedConfig } from './types'

// Everything getT needs: the config plus the shared i18next instance. The instance
// persists across requests within the same server process, which is critical for
// custom backends (i18next-http-backend, i18next-locize-backend) to avoid re-fetching
// translations on every request. In serverless environments it lives as long as the
// warm function instance: backends with reloadInterval refresh automatically.
export interface ServerState {
  config: NormalizedConfig
  /** The config object as it was passed */
  source: I18nConfig
  instance: I18NextClient | null
  instancePromise: Promise<I18NextClient> | null
}

export interface ServerApi {
  getTWith: (state: ServerState, ns?: any, options?: { lng?: string }) => Promise<{ i18n: I18NextClient; lng: string }>
  getResources: (i18n: I18NextClient, namespaces?: string[], languages?: string[]) => Resource
}

interface Registry {
  /** The config of the app, set by initServerI18next */
  state: ServerState | null
  /** The server functions per copy of React: each bundling layer has its own React, request and root params */
  servers: WeakMap<object, ServerApi>
  /** The instance each `t` from getT and useT belongs to */
  instances: WeakMap<object, I18NextClient>
}

// Keyed on globalThis, so a second copy of this module in the same process (another bundling
// layer such as a Route Handler, or the CJS build next to the ESM one) sees the same config.
// The Server Component build of `next-i18next/client` finds the server functions here as well
// and does not import `next-i18next/server`: that one needs `next/root-params` and Node.js
// modules, which not every app that only uses the client entry can bundle.
export const registry: Registry = ((globalThis as any)[Symbol.for('next-i18next.server')] ??= { state: null })
registry.servers ??= new WeakMap()
registry.instances ??= new WeakMap()

export function registerServer(api: ServerApi): void {
  registry.servers.set(cache, api)
}

export function getServer(): ServerApi | undefined {
  return registry.servers.get(cache)
}
