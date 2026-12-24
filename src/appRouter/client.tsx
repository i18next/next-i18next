'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { createInstance } from 'i18next'
import type { i18n as I18NextClient, Resource, FlatNamespace, KeyPrefix, Module } from 'i18next'
import {
  I18nextProvider,
  useTranslation,
  type UseTranslationOptions,
  type UseTranslationResponse,
  type FallbackNs,
} from 'react-i18next'
import { initReactI18next } from 'react-i18next/initReactI18next'
import resourcesToBackend from 'i18next-resources-to-backend'
import { useParams, useRouter } from 'next/navigation'
import type { CookieOptions } from './types'

type $Tuple<T> = readonly [T?, ...T[]]

// ---------------------------------------------------------------------------
// I18nProvider
// ---------------------------------------------------------------------------

export interface I18nProviderProps {
  children: React.ReactNode
  /** Current language. A Server Component can leave it out: the provider then takes the language of the
   *  request, its resources (that language and its fallbacks) and `supportedLngs`, `defaultNS`,
   *  `fallbackLng` and the locale paths from the server config. Props you pass win. A Client
   *  Component has no server config to read and must pass it. */
  language: string
  /** Server-loaded resources to hydrate the client instance */
  resources?: Resource
  /** All supported languages */
  supportedLngs?: string[]
  /** Default namespace */
  defaultNS?: string
  /** Fallback language */
  fallbackLng?: string | string[] | Record<string, string[]>
  /** Path to locale files (for lazy-loading additional namespaces on the client) */
  localePath?: string
  /** Locale file structure pattern */
  localeStructure?: string
  /** Locale file extension */
  localeExtension?: string
  /** Extra i18next plugins (e.g., i18next-http-backend, i18next-locize-backend) */
  use?: any[]
  /** Additional i18next init options */
  i18nextOptions?: Record<string, any>
  /** Also apply the backends from `use` during the server render pass (default false).
   *  Lets Client Components load namespaces that are not in `resources` on the server, so
   *  with `i18nextOptions: { react: { useSuspense: true } }` a missing namespace suspends
   *  into the nearest `<Suspense>` boundary and streams in instead of rendering keys.
   *  Only for backends without timers or relative URLs (e.g. `i18next-resources-to-backend`
   *  with dynamic imports); http/locize backends must stay browser-only. */
  ssrBackend?: boolean
}

/**
 * Client-side i18next provider for App Router.
 * Creates an i18next instance hydrated with server-loaded resources,
 * with fallback dynamic loading for additional namespaces.
 *
 * Supports custom backends via the `use` prop — pass i18next-http-backend,
 * i18next-locize-backend, or i18next-chained-backend to load translations
 * from external sources.
 *
 * @example
 * ```tsx
 * // In app/[lng]/layout.tsx (Server Component)
 * import { I18nProvider } from 'next-i18next/client'
 * import { getT } from '@/i18n.server'
 *
 * export default async function Layout({ children }) {
 *   const { lng } = await getT()
 *   return (
 *     <html lang={lng}>
 *       <body><I18nProvider>{children}</I18nProvider></body>
 *     </html>
 *   )
 * }
 * ```
 */
export function I18nProvider({
  children,
  language,
  resources,
  supportedLngs,
  defaultNS = 'common',
  fallbackLng,
  localePath = '/locales',
  localeStructure = '{{lng}}/{{ns}}',
  localeExtension = 'json',
  use = [],
  i18nextOptions = {},
  ssrBackend = false,
}: Omit<I18nProviderProps, 'language'> & { language?: string }) {
  const [instance] = useState<I18NextClient>(() => {
    if (!language && process.env.NODE_ENV === 'development') {
      console.warn(
        'next-i18next: I18nProvider has no `language`. It takes the language and the translations from the server ' +
        'config only when a Server Component renders it; in a Client Component, pass `language` and `resources`.'
      )
    }
    const inst = createInstance()
    inst.use(initReactI18next)

    // This is a Client Component, but the App Router still renders it on the
    // server, once per request, so this initializer runs in Node on every
    // render, producing a throwaway instance that is never reused.
    // Backends must therefore stay browser-only: attaching one here would make
    // each render fetch (or worse, register a refresh timer: i18next-locize-backend
    // defaults `reloadInterval` to 1h whenever `window` is undefined, and that
    // timer keeps the whole throwaway instance alive, so every render permanently
    // adds background traffic until the process restarts).
    // The server pass renders from `resources`; the browser instance fetches.
    // `ssrBackend` opts a timer-free backend back in for the server pass.
    const isBrowser = typeof window !== 'undefined'
    const applyBackends = isBrowser || ssrBackend
    const plugins = applyBackends ? use : use.filter((p: Module) => p.type !== 'backend')

    const userHasBackend = plugins.some((b: Module) => b.type === 'backend')

    // Track which namespaces are bundled in the server-provided resources
    // so the default fetch backend can skip them
    const bundledNsSet = resources
      ? new Set(Object.values(resources).flatMap(r => Object.keys(r as Record<string, unknown>)))
      : new Set<string>()
    const bundledNs = bundledNsSet.size > 0 ? [...bundledNsSet] : [defaultNS]

    // Only add the default fetch-based backend if user hasn't provided one.
    // This allows using i18next-http-backend, i18next-locize-backend,
    // i18next-chained-backend, etc. Browser-only for the same reason, and its
    // relative `localePath` cannot be resolved by `fetch` in Node anyway.
    if (isBrowser && !userHasBackend) {
      inst.use(resourcesToBackend((lng: string, ns: string) => {
        // Skip fetching for namespaces already provided via server resources
        if (bundledNsSet.has(ns)) return {}
        const path = `${localePath}/${localeStructure
          .replace('{{lng}}', lng)
          .replace('{{ns}}', ns)}.${localeExtension}`
        return fetch(path).then(r => r.ok ? r.json() : {})
      }))
    }

    // Apply user-provided plugins
    plugins.forEach((plugin: any) => inst.use(plugin))

    const hasAnyBackend = applyBackends && (userHasBackend || !resources)

    inst.init({
      lng: language,
      resources,
      ns: bundledNs,
      partialBundledLanguages: hasAnyBackend,
      defaultNS,
      fallbackLng: fallbackLng ?? language,
      // Not derived from `resources`: with `i18nextOptions: { preload: [] }` the server
      // ships one language at a time, and pinning supportedLngs to what happens to be
      // bundled makes i18next resolve every later language back to the fallback.
      supportedLngs,
      fallbackNS: defaultNS,
      react: { useSuspense: false },
      ...i18nextOptions,
      // Merged after the spread so other interpolation options keep escapeValue: false
      interpolation: { escapeValue: false, ...i18nextOptions.interpolation },
    })

    return inst
  })

  // Sync resources and language when the props change (navigation, or the
  // router.refresh() in useChangeLanguage). The server may send a language that
  // was not in the initial payload — `i18nextOptions: { preload: [] }` loads each
  // one on first request — so merge the bundles in before switching, and switch
  // again when they only just arrived: i18next had resolved the language to the
  // fallback while its store was still empty for it.
  useEffect(() => {
    let added = false
    for (const [lng, namespaces] of Object.entries(resources ?? {})) {
      for (const [ns, bundle] of Object.entries(namespaces as Record<string, unknown>)) {
        if (!instance.hasResourceBundle(lng, ns)) added = true
        instance.addResourceBundle(lng, ns, bundle, true, true)
      }
    }
    if (added || instance.language !== language) {
      instance.changeLanguage(language)
    }
  }, [instance, language, resources])

  return (
    <I18nextProvider i18n={instance}>
      {children}
      {typeof window !== 'undefined' && <RouteLanguageSync i18n={instance} />}
    </I18nextProvider>
  )
}

// Syncs the language from a `[lng]` or `[locale]` route param (locale-in-path mode).
// Its own null-rendering leaf because useParams() re-renders its caller on every URL
// change, replaceState included: only this component pays for that, not every useT
// caller. Browser-only: in a prerender with fallback params (cacheComponents, PPR)
// useParams() suspends on the server, which from here would hold back the whole app,
// and the effect never runs there anyway.
function RouteLanguageSync({ i18n }: { i18n: I18NextClient }) {
  const params = useParams()
  // Support both [lng] and [locale] param names
  const lngFromParams = typeof params?.lng === 'string'
    ? params.lng
    : typeof params?.locale === 'string'
      ? params.locale
      : undefined

  useEffect(() => {
    if (lngFromParams && i18n.resolvedLanguage !== lngFromParams) {
      i18n.changeLanguage(lngFromParams)
    }
  }, [lngFromParams, i18n])

  return null
}

// ---------------------------------------------------------------------------
// useT: translation hook for Client Components and synchronous Server Components
// ---------------------------------------------------------------------------

/**
 * Translation hook for App Router components that are not `async`: Client Components, Server
 * Components, and components without `'use client'` that both import. Server Components get the
 * version in `client.react-server.tsx`, with the config from `initServerI18next`; in an `async`
 * component use `await getT()`.
 * In a Client Component the language comes from I18nProvider, which follows the
 * `[lng]` / `[locale]` route param when there is one. It does not subscribe to the
 * URL itself, so rewriting the URL does not re-render its callers.
 *
 * @example
 * ```tsx
 * 'use client'
 * import { useT } from 'next-i18next/client'
 *
 * export default function Counter() {
 *   const { t } = useT('home')
 *   return <p>{t('greeting')}</p>
 * }
 * ```
 */
export function useT<
  Ns extends FlatNamespace | $Tuple<FlatNamespace> | undefined = undefined,
  KPrefix extends KeyPrefix<FallbackNs<Ns>> = undefined,
>(
  ns?: Ns,
  options?: UseTranslationOptions<KPrefix>,
): UseTranslationResponse<FallbackNs<Ns>, KPrefix> {
  return useTranslation(ns, options)
}

// ---------------------------------------------------------------------------
// useChangeLanguage — for no-locale-path mode
// ---------------------------------------------------------------------------

/**
 * Hook for changing the language without URL navigation (no-locale-path and internal mode).
 * Updates cookie + i18next instance + triggers server re-render via router.refresh().
 * `cookieOptions` takes the same attributes as the proxy's `cookieOptions` (domain, secure,
 * sameSite, path, maxAge) so both writers agree on the cookie's scope.
 *
 * @example
 * ```tsx
 * 'use client'
 * import { useChangeLanguage } from 'next-i18next/client'
 *
 * export default function LanguageSwitcher() {
 *   const changeLanguage = useChangeLanguage()
 *   return <button onClick={() => changeLanguage('de')}>Deutsch</button>
 * }
 * ```
 */
export function useChangeLanguage(cookieName = 'i18next', cookieOptions: CookieOptions = {}) {
  const { i18n } = useTranslation()
  const router = useRouter()
  const { domain, secure, sameSite = 'lax', path = '/', maxAge = 365 * 24 * 60 * 60 } = cookieOptions

  return useCallback(async (newLng: string) => {
    let cookie = `${cookieName}=${newLng};path=${path};max-age=${maxAge};SameSite=${sameSite[0].toUpperCase()}${sameSite.slice(1)}`
    if (domain) cookie += `;domain=${domain}`
    if (secure) cookie += ';Secure'
    document.cookie = cookie
    // Switching now would resolve to the fallback when the store has nothing for the new
    // language yet (`i18nextOptions: { preload: [] }`), and react-i18next only refreshes
    // the i18n object it hands to components when `language` changes — so components would
    // keep reading that fallback as the current language. I18nProvider switches instead,
    // once router.refresh() has delivered the resources.
    if (i18n.getDataByLanguage(newLng)) await i18n.changeLanguage(newLng)
    router.refresh()
  }, [i18n, router, cookieName, domain, secure, sameSite, path, maxAge])
}

// Re-export useful react-i18next utilities for convenience
export { Trans } from 'react-i18next'
