import React, { cache } from 'react'
import type { i18n as I18NextClient, InitOptions } from 'i18next'
import type { I18nProviderProps } from './client'
import { getServer, registry } from './registry'

export function requireApp(caller: string) {
  const { state } = registry
  const server = getServer()
  if (!state || !server) {
    throw new Error(
      `next-i18next: ${caller} in a Server Component needs the config of the app. Call initServerI18next(config) in ` +
      'your server module (i18n.server.ts), in place of createServerI18next(config), and import that module in the ' +
      'root layout. An app has only one such config: with several, one per tenant or per root layout, keep ' +
      'createServerI18next(config) and use its getT() and getResources() instead.'
    )
  }
  return { state, server }
}

// The shared instance has no language of its own (every `t` is bound to one), so its `language`,
// `dir()` or `exists()` answer for the fallback language. Components written for the client read
// them: they get a clone in the request's language, which shares the loaded translations.
const cloneForRequest = cache((i18n: I18NextClient, lng: string): I18NextClient => {
  // Without namespaces there is nothing to wait for, so the clone has its language at once, also while
  // another request still loads one. initImmediate is initAsync in i18next < 24.
  const clone = i18n.cloneInstance({ lng, ns: [], initAsync: false, initImmediate: false } as InitOptions)
  const ns = [...i18n.options.ns as string[]]
  clone.options.ns = ns
  ;(clone as any).translator.options.ns = ns
  return clone
})

/** The i18next instance in the request's language with `nsKey` loaded, once per render and arguments */
const loadForRequest = cache(async (caller: string, lng?: string, nsKey?: string) => {
  const { state, server } = requireApp(caller)
  const result = await server.getTWith(state, nsKey ? JSON.parse(nsKey) : undefined, { lng })
  return { i18n: cloneForRequest(result.i18n, result.lng), lng: result.lng }
})

export function getRequestI18n(caller: string, lng?: string, ns?: string | readonly string[]) {
  return loadForRequest(caller, lng, ns?.length ? JSON.stringify(ns) : undefined)
}

type ServerProviderProps = Omit<I18nProviderProps, 'language'> & { language?: string }

/**
 * The server side of an `I18nProvider`: without `language` it fills in the request's language, its
 * resources and the config. `i18nextOptions` and `use` are never taken over: they can hold functions,
 * which do not cross to the client, and secrets such as a backend's API key, which must not.
 */
export function createServerProvider(ClientProvider: React.ComponentType<any>) {
  return function I18nProvider(props: ServerProviderProps) {
    if (props.language) return <ClientProvider {...props} />
    return inheritFromConfig(props)
  }

  async function inheritFromConfig(props: ServerProviderProps) {
    const caller = 'I18nProvider without `language`'
    const { state: { config }, server } = requireApp(caller)
    const { i18n, lng } = await getRequestI18n(caller)
    return (
      <ClientProvider
        {...props}
        language={lng}
        // the namespaces of the config, not all in the store: that one also holds what other pages loaded
        resources={props.resources ?? server.getResources(i18n, config.ns, [...i18n.languages])}
        supportedLngs={props.supportedLngs ?? config.supportedLngs}
        defaultNS={props.defaultNS ?? config.defaultNS}
        fallbackLng={props.fallbackLng ?? config.fallbackLng}
        localePath={props.localePath ?? config.localePath}
        localeStructure={props.localeStructure ?? config.localeStructure}
        localeExtension={props.localeExtension ?? config.localeExtension}
      />
    )
  }
}
