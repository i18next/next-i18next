# next-i18next App Router example (locale-in-path)

This example shows how to use [next-i18next](https://github.com/i18next/next-i18next) v16 with the Next.js App Router and locale-in-path routing (`/en/about`, `/de/about`).

It demonstrates:
- Server Components using `getT()` from `i18n.server.ts`, the server module made with `initServerI18next()`
- Client Components using `useT()` from `next-i18next/client`
- `Footer` and `Link`: one component each, without `'use client'`, that Server and Client Components both import; `useT()` and `Trans` work on both sides
- Language detection and routing via `createProxy()` in `proxy.ts`
- `I18nProvider` for client-side hydration, which takes the language and the translations from the server config
- `generateStaticParams` for static generation of all locales
- `Trans` component usage in both server and client components

## Getting started

```bash
npm install
npm run dev
```

## Syncing with Locize

The `migrateToLocize` and `syncLocales` scripts carry no API key: the locize-cli reads it from `LOCIZE_API_KEY` in the environment, or `apiKey` in a `.locize` file (gitignored).

## Blog post

There's also a [blog post](https://www.locize.com/blog/i18n-next-app-router?utm_source=next_i18next_app_router_simple_readme&utm_medium=github&utm_campaign=examples_app_router_simple_readme) describing the i18n approach in more detail.

[![](https://www.locize.com/img/blog/i18n-next-app-router/i18n-next-app-router.jpg)](https://www.locize.com/blog/i18n-next-app-router?utm_source=next_i18next_app_router_simple_readme&utm_medium=github&utm_campaign=examples_app_router_simple_readme)
