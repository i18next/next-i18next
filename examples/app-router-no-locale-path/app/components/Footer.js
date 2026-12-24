import { useT, Trans } from 'next-i18next/client'
import { LangSelect } from './LangSelect'

// No 'use client' and not async: Server and Client Components both import this file
export const Footer = () => {
  const { t, i18n } = useT('footer')
  const lng = i18n.resolvedLanguage

  return (
    <footer>
      <Trans i18nKey="languageSwitcher" t={t}>
        Switch from <strong>{{lng}}</strong> to:{' '}
      </Trans>
      <LangSelect currentLanguage={lng} languages={i18n.options.supportedLngs} />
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
