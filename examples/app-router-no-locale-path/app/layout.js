import './global.css'

import { dir } from 'i18next'
import { I18nProvider } from 'next-i18next/client'
import { getT } from '@/i18n.server'

export async function generateMetadata() {
  const { t } = await getT()
  return {
    title: t('title'),
    description: 'A playground to explore new Next.js app directory features such as nested layouts, instant loading states, streaming, and component level data fetching.'
  }
}

export default async function RootLayout({ children }) {
  const { lng } = await getT()

  return (
    <I18nProvider>
      <html lang={lng} dir={dir(lng)}>
        <head />
        <body>
          {children}
        </body>
      </html>
    </I18nProvider>
  )
}
