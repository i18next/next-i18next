# next-i18next

[![npm version](https://img.shields.io/npm/v/next-i18next.svg?style=flat-square)](https://www.npmjs.com/package/next-i18next)

next-i18next brings [i18next](https://github.com/i18next/i18next) to Next.js: language in the address, Server and Client Components, and the translations handed from the server to the browser. It works with the App Router, the Pages Router, and apps that use both.

## Installation

```bash
npm install next-i18next i18next react-i18next
```

With the App Router and Next.js before 16.3, see [what your version needs](https://www.i18next.com/next/app-router/setup#nextjs-before-163).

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

A component that is not `async` uses the hook, in Server and in Client Components:

```tsx
// components/Footer.tsx
import { useT } from 'next-i18next/client'

export function Footer() {
  const { t } = useT('footer')
  return <footer>{t('description')}</footer>
}
```

Complete apps for each setup are in [examples](examples).

## Documentation

App Router, Pages Router, mixed routers and the migration from v15: [www.i18next.com/next](https://www.i18next.com/next).

## Locize, from the people who maintain i18next

[Locize](https://www.locize.com/i18next) is our translation management service, and its customers fund the work on i18next. It fits when people who do not write code change the texts, and when every language should be updated in one place.
