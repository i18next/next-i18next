import { useT } from 'next-i18next/client'
import { Header } from '../components/Header'
import { Footer } from '../components/Footer'
import { Link } from '../components/Link'

// A Server Component that is not async can use the hook, too
export default function Page() {
  const { t } = useT('second-page')
  return (
    <>
      <main>
        <Header
          heading={t('h1')}
        />
        <Link href="/">
          <button type="button">
            {t('back-to-home')}
          </button>
        </Link>
      </main>
      <Footer path="/second-page" />
    </>
  )
}