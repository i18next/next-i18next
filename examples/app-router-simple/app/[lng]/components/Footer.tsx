import Link from 'next/link'
import { useT, Trans } from 'next-i18next/client'

// No 'use client' and not async: Server and Client Components both import this file
export function Footer({ path = '' }: { path?: string }) {
  const { t, i18n } = useT('footer')
  const lng = i18n.resolvedLanguage
  // from the instance, not from i18n.config: that is server code (it holds the resourceLoader) and
  // would end up in the browser bundle. i18next appends its 'cimode' debug language to the list.
  const languages = (i18n.options.supportedLngs || []).filter((l) => l !== 'cimode' && l !== lng)

  return (
    <footer>
      <Trans i18nKey="languageSwitcher" t={t}>
        {/* @ts-expect-error Trans interpolation */}
        Switch from <strong>{{lng}}</strong> to:{' '}
      </Trans>
      {languages.map((l, index) => (
        <span key={l}>
          {index > 0 && (' or ')}
          <Link href={`/${l}${path}`}>
            {l}
          </Link>
        </span>
      ))}
      <p>{t('description')}</p>
      <p
        style={{
          fontSize: 'smaller',
          fontStyle: 'italic',
          marginTop: 20,
        }}
      >
        <Trans i18nKey="helpLocize" t={t}>
          With using
          <a href="https://locize.com" target="_new">
            locize
          </a>
          you directly support the future of
          <a href="https://www.i18next.com" target="_new">
            i18next
          </a>
          .
        </Trans>
      </p>
    </footer>
  )
}
