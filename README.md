# next-i18next

[![npm version](https://img.shields.io/npm/v/next-i18next.svg?style=flat-square)](https://www.npmjs.com/package/next-i18next)

next-i18next brings [i18next](https://github.com/i18next/i18next) to Next.js: language in the address, Server and Client Components, and the translations handed from the server to the browser. It works with the App Router, the Pages Router, and apps that use both.

## Installation

```bash
npm install next-i18next i18next react-i18next
```

## Example

A Server Component in the App Router, with the server module from the [setup](https://www.i18next.com/next/app-router/setup#5-server-module):

```tsx
// app/[lng]/page.tsx
import { getT } from '@/i18n.server'

export default async function Page() {
  const { t } = await getT()
  return <p>{t('loaves', { count: 3 })}</p>
}
```

Complete apps for each setup are in [examples](examples).

## Documentation

App Router, Pages Router, mixed routers and the migration from v15: [www.i18next.com/next](https://www.i18next.com/next).

## Locize, from the people who maintain i18next

[Locize](https://www.locize.com/i18next) is our translation management service, and its customers fund the work on i18next. It fits when people who do not write code change the texts, and when every language should be updated in one place.

## Moved to www.i18next.com

The sections that were in this README are pages of the documentation now:

<!-- prettier-ignore -->
| Section | Now |
| --- | --- |
| <a name="whats-new-in-v16"></a>What's new in v16 | [Introduction](https://www.i18next.com/next#what-v16-brings) |
| <a name="app-router-setup"></a><a name="1-install"></a><a name="2-translation-files"></a><a name="3-configuration"></a><a name="4-proxy"></a><a name="6-root-layout"></a><a name="with-initserveri18next-instead"></a><a name="7-server-components"></a><a name="8-client-components"></a><a name="9-language-switching-locale-in-path"></a>App Router setup | [App Router setup](https://www.i18next.com/next/app-router/setup) |
| <a name="5-server-module"></a>Server module | [App Router setup, step 5](https://www.i18next.com/next/app-router/setup#5-server-module) |
| <a name="hide-default-locale"></a>Hide default locale | [Hide default locale](https://www.i18next.com/next/app-router/hide-default-locale) |
| <a name="translated-paths"></a>Translated paths | [Translated paths](https://www.i18next.com/next/app-router/translated-paths) |
| <a name="no-locale-path-mode"></a>No-locale-path mode | [No-locale-path mode](https://www.i18next.com/next/app-router/no-locale-path) |
| <a name="internal-locale-mode-clean-urls--static-prerendering"></a>Internal locale mode | [Internal locale mode](https://www.i18next.com/next/app-router/internal-locale-mode) |
| <a name="static-export-output-export"></a>Static export | [Static export](https://www.i18next.com/next/app-router/static-export) |
| <a name="loading-languages-on-demand"></a>Loading languages on demand | [Loading languages on demand](https://www.i18next.com/next/app-router/loading-on-demand) |
| <a name="icu-and-mf2-with-the-app-router"></a>ICU and MF2 with the App Router | [ICU and MF2](https://www.i18next.com/next/app-router/icu-and-mf2) |
| <a name="mixed-router-setup-app-router--pages-router"></a><a name="nextconfigjs"></a><a name="directory-structure"></a><a name="proxymiddleware"></a>Mixed router setup | [Mixed routers](https://www.i18next.com/next/guides/mixed-routers) |
| <a name="pages-router-setup"></a><a name="setup"></a><a name="next-i18nextconfigjs"></a><a name="serversidetranslations"></a><a name="appwithtranslation"></a><a name="usetranslation"></a>Pages Router setup | [Pages Router setup](https://www.i18next.com/next/pages-router/setup) |
| <a name="fallback-locales"></a>Fallback locales | [Pages Router setup, fallback locales](https://www.i18next.com/next/pages-router/setup#fallback-locales) |
| <a name="usage-with-fallback-ssg-pages"></a>Fallback SSG pages | [Pages Router setup, fallback SSG pages](https://www.i18next.com/next/pages-router/setup#usage-with-fallback-ssg-pages) |
| <a name="client-side-loading-of-translations-via-http"></a>Loading translations on the client | [Pages Router setup, loading translations on the client](https://www.i18next.com/next/pages-router/setup#client-side-loading-of-translations-via-http) |
| <a name="reloading-resources-in-development"></a>Reloading in development | [Pages Router setup, reloading in development](https://www.i18next.com/next/pages-router/setup#reloading-resources-in-development) |
| <a name="missing-keys-savemissing"></a>Missing keys with saveMissing | [Pages Router setup, missing keys with saveMissing](https://www.i18next.com/next/pages-router/setup#missing-keys-savemissing) |
| <a name="vercel-and-netlify"></a>Vercel and Netlify | [Pages Router setup, Vercel and Netlify](https://www.i18next.com/next/pages-router/setup#vercel-and-netlify) |
| <a name="docker"></a>Docker | [Pages Router setup, Docker](https://www.i18next.com/next/pages-router/setup#docker) |
| <a name="unserializable-configs"></a>Unserializable configs | [Pages Router setup, unserializable configs](https://www.i18next.com/next/pages-router/setup#unserializable-configs) |
| <a name="pages-router-options"></a>Pages Router options | [Config options](https://www.i18next.com/next/reference/configuration#pages-router-options) |
| <a name="multi-tenant-setups"></a>Multi-tenant setups | [Multi-tenant setups](https://www.i18next.com/next/guides/multi-tenant) |
| <a name="custom-i18next-backends"></a><a name="i18next-http-backend"></a><a name="i18next-chained-backend"></a><a name="server-side-caching"></a>Custom i18next backends | [Custom backends](https://www.i18next.com/next/guides/backends) |
| <a name="i18next-locize-backend"></a>i18next-locize-backend | [Locize docs, with next-i18next](https://www.locize.com/docs/integration/i18next#with-next-i18next) |
| <a name="api-reference"></a><a name="next-i18next-root-export"></a><a name="next-i18nextproxy-also-available-as-next-i18nextmiddleware"></a><a name="next-i18nextserver"></a><a name="next-i18nextclient"></a><a name="next-i18nexticu-and-next-i18nextmf2"></a><a name="next-i18nextpages"></a><a name="next-i18nextpagesserversidetranslations"></a>API reference | [API reference](https://www.i18next.com/next/reference/api) |
| <a name="config-options"></a><a name="options"></a>Config options | [Config options](https://www.i18next.com/next/reference/configuration) |
| <a name="migration-from-v15"></a><a name="app-router-users"></a><a name="pages-router-users"></a>Migration from v15 | [Migration from v15](https://www.i18next.com/next/reference/migration-from-v15) |
| <a name="examples"></a>Examples | [Examples](https://www.i18next.com/next/reference/examples) |
