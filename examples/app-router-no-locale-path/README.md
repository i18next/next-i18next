# next-i18next App Router example (no locale in path)

This example shows how to use [next-i18next](https://github.com/i18next/next-i18next) v16 with the Next.js App Router **without** a locale prefix in the URL (cookie-based language detection).

URLs stay clean (`/about` instead of `/en/about`), and language switching is handled via `useChangeLanguage()`.

It demonstrates:
- Server Components using `getT()` from `i18n.server.js`, the server module made with `initServerI18next()`
- Client Components using `useT()` from `next-i18next/client`
- `Footer`: one component, without `'use client'`, that Server and Client Components both import; `useT()` and `Trans` work on both sides
- Cookie-based language detection via `createProxy()` in `proxy.js` (no URL redirects)
- `useChangeLanguage()` hook for switching languages
- `I18nProvider` for client-side hydration, which takes the language and the translations from the server config

## Getting started

```bash
npm install
npm run dev
```

## Syncing with Locize

The `migrateToLocize` and `syncLocales` scripts carry no API key: the locize-cli reads it from `LOCIZE_API_KEY` in the environment, or `apiKey` in a `.locize` file (gitignored).

## Blog post

This example was originally based on this [discussion](https://github.com/i18next/next-app-dir-i18next-example/issues/12). A [blog post](https://www.locize.com/blog/i18n-next-app-router?utm_source=next_i18next_app_router_no_locale_path_readme&utm_medium=github&utm_campaign=examples_app_router_no_locale_path_readme) describes i18n with the Next.js App Router in more detail.

[![](https://www.locize.com/img/blog/i18n-next-app-router/i18n-next-app-router.jpg)](https://www.locize.com/blog/i18n-next-app-router?utm_source=next_i18next_app_router_no_locale_path_readme&utm_medium=github&utm_campaign=examples_app_router_no_locale_path_readme)
