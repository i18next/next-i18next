// Like I18nProvider from next-i18next/client, with i18next-icu registered
import { I18nProvider } from 'next-i18next/icu'
import { getT, generateI18nStaticParams } from '@/i18n.server'

export async function generateStaticParams() {
  return generateI18nStaticParams()
}

export async function generateMetadata() {
  const { t } = await getT()
  return { title: t('title') }
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { lng } = await getT()

  return (
    <html lang={lng}>
      <body>
        <I18nProvider>{children}</I18nProvider>
      </body>
    </html>
  )
}
