// `next-i18next/client` as Server Components get it (the `react-server` export condition), so that a
// component without `'use client'` runs on both sides. Same exports and types as ./client.
import React, { use } from 'react'
import { Trans as TransWithoutContext } from 'react-i18next/TransWithoutContext'
import {
  I18nProvider as ClientI18nProvider,
  Trans as ClientTrans,
  type useT as clientUseT,
} from './client'
import { registry } from './registry'
import { createServerProvider, getRequestI18n, requireApp } from './serverProvider'

export type { I18nProviderProps } from './client'
// a Client Component's hook, here as a client reference as before
export { useChangeLanguage } from './client'

export const I18nProvider = createServerProvider(ClientI18nProvider)

function useRequestI18n(lng?: string, ns?: string | readonly string[]) {
  requireApp('useT()')
  const request = getRequestI18n('useT()', lng, ns)
  try {
    return use(request)
  } catch (error) {
    // React has no hooks after the first `await` of an async component. Everything else, the
    // exception React suspends with included, goes through.
    if (error instanceof TypeError && error.message.includes("reading 'use'")) {
      throw new Error(
        'next-i18next: useT() and other hooks do not work in an async component. Use `const { t } = await getT()` ' +
        'from your server module there.',
        { cause: error }
      )
    }
    throw error
  }
}

export const useT = ((ns?: string | readonly string[], options: Record<string, any> = {}) => {
  const { i18n, lng } = options.i18n
    ? { i18n: options.i18n, lng: options.lng ?? options.i18n.language }
    : useRequestI18n(options.lng, ns)

  // the same t as from useTranslation in react-i18next
  const { nsMode, keyPrefix } = { ...i18n.options.react, ...options }
  const nsOrDefault = ns?.length ? ns : i18n.options.defaultNS
  const namespaces: string[] = Array.isArray(nsOrDefault) ? nsOrDefault : [nsOrDefault]
  const t = i18n.getFixedT(lng, nsMode === 'fallback' ? namespaces : namespaces[0], keyPrefix, { scopeNs: namespaces })
  registry.instances.set(t, i18n)

  return Object.assign([t, i18n, true], { t, i18n, ready: true })
}) as unknown as typeof clientUseT

export const Trans = ((props: Record<string, any>) => {
  // As before: a Client Component, which takes language and texts from the I18nProvider around it
  if (!props.t && !props.i18n) return <ClientTrans {...props} />
  // `t` cannot be passed to a Client Component. Called and not rendered as an element, whose props
  // (the whole i18next instance) React would send to the browser in development.
  const i18n = props.i18n ?? registry.instances.get(props.t) ?? registry.state?.instance
  return (TransWithoutContext as any)({ ...props, i18n })
}) as unknown as typeof ClientTrans
