import { useT, Trans } from 'next-i18next/client'
import pkg from 'next-i18next/package.json'

// No 'use client' and not async, so a Client Component could import it as well
export function FooterServer() {
  const { t } = useT('footer')

  return (
    <footer>
      <p>{t('description')}</p>
      <p>next-i18next v{pkg.version}</p>
      <p style={{ fontSize: 'smaller', fontStyle: 'italic', marginTop: 20 }}>
        <Trans i18nKey="helpLocize" t={t}>
          With using
          <a href="https://www.locize.com/i18next" target="_new">locize</a>
          you directly support the future of
          <a href="https://www.i18next.com" target="_new">i18next</a>.
        </Trans>
      </p>
    </footer>
  )
}
