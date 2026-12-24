/**
 * @jest-environment node
 */

// What Server Components get for `next-i18next/client`, with the real i18next and react-i18next.
jest.mock('react', () => ({ ...jest.requireActual('react'), cache: (fn: any) => fn }))

let mockLanguage = 'de'
jest.mock('next/headers', () => ({
  headers: async () => ({ get: (name: string) => name === 'x-i18next-current-language' ? mockLanguage : null }),
  cookies: async () => ({ get: () => undefined }),
}))
jest.mock('next/root-params', () => ({}))
jest.mock('next/navigation', () => ({ useParams: () => ({}), useRouter: () => ({ refresh: jest.fn() }) }))

const texts: Record<string, any> = {
  en: {
    common: { hello: 'Hello', price: 'Price <b>{{v, number(minimumFractionDigits: 2)}}</b>', onlyEn: 'English' },
    home: { title: 'Home', nested: { a: 'nested' } },
    late: { x: 'late' },
  },
  de: {
    common: { hello: 'Hallo', price: 'Preis <b>{{v, number(minimumFractionDigits: 2)}}</b>' },
    home: { title: 'Start', nested: { a: 'verschachtelt' } },
    late: { x: 'später' },
  },
  ar: { common: { bye: 'مع السلامة' }, home: {}, late: {} },
}
const config = {
  supportedLngs: ['en', 'de', 'ar'],
  fallbackLng: 'en',
  ns: ['common', 'home'],
  resourceLoader: async (lng: string, ns: string) => texts[lng]?.[ns] ?? {},
  i18nextOptions: { backend: { apiKey: 'secret' } } as any,
}

let React: any
let rsc: typeof import('./client.react-server')
let client: typeof import('./client')
let server: typeof import('./server')

async function render(element: any): Promise<string> {
  const { renderToReadableStream } = require('react-dom/server')
  const stream = await renderToReadableStream(element, { onError: () => {} })
  await stream.allReady
  return (await new Response(stream).text()).replace(/<!--.*?-->/g, '')
}

const env = process.env as Record<string, string | undefined>

afterEach(() => { jest.restoreAllMocks() })

beforeEach(() => {
  delete (globalThis as any)[Symbol.for('next-i18next.server')]
  jest.resetModules()
  mockLanguage = 'de'
  env.NODE_ENV = 'test'
  React = require('react')
  server = require('./server')
  client = require('./client')
  rsc = require('./client.react-server')
})

describe('useT in Server Components', () => {
  it('translates in the language of the request', async () => {
    server.initServerI18next(config)
    const Page = () => <p>{rsc.useT().t('hello')} {rsc.useT('home').t('title')}</p>

    expect(await render(<Page />)).toBe('<p>Hallo Start</p>')
    mockLanguage = 'en'
    expect(await render(<Page />)).toBe('<p>Hello Home</p>')
  })

  it('returns an i18n in the language of the request and leaves the shared instance alone', async () => {
    const { getT } = server.initServerI18next(config)
    const Page = () => {
      const { i18n } = rsc.useT()
      return <p>{i18n.language} {i18n.resolvedLanguage} {i18n.languages.join()} {i18n.t('common:hello')} {String(i18n.exists('onlyEn', { fallbackLng: [] }))} {i18n.dir()}</p>
    }

    expect(await render(<Page />)).toBe('<p>de de de,en Hallo false ltr</p>')
    mockLanguage = 'ar'
    expect(await render(<Page />)).toContain('ar ar ar,en Hello false rtl')
    expect((await getT()).i18n.language).toBe('en')
  })

  it('loads a namespace that is not in the config', async () => {
    server.initServerI18next(config)
    const Page = () => <p>{rsc.useT('late').t('x')}</p>

    expect(await render(<Page />)).toBe('<p>später</p>')
  })

  it('takes the options of the hook in the client', async () => {
    server.initServerI18next(config)
    const Page = () => {
      const [t, i18n, ready] = rsc.useT(['home', 'common'] as any, { keyPrefix: 'nested' } as any) as any
      const { t: fallback } = rsc.useT(['home', 'common'] as any, { nsMode: 'fallback' } as any) as any
      const { t: en } = rsc.useT('home', { lng: 'en' })
      const { t: given } = rsc.useT('home', { i18n } as any)
      return <p>{t('a')} {String(ready)} {fallback('hello')} {en('title')} {given('title')}</p>
    }

    expect(await render(<Page />)).toBe('<p>verschachtelt true Hallo Home Start</p>')
  })

  it('renders a shared component as the client does', async () => {
    const { getT, getResources } = server.initServerI18next(config)
    const shared = ({ useT, Trans }: any) => () => {
      const { t, i18n } = useT()
      return <p>{t('hello')} {t('onlyEn')} {i18n.resolvedLanguage} <Trans t={t} i18nKey='price' values={{ v: 1234.5 }} components={{ b: <b /> }} /></p>
    }
    const OnServer = shared(rsc)
    const OnClient = shared(client)
    const { i18n, lng } = await getT()

    const html = await render(<OnServer />)
    expect(html).toBe('<p>Hallo English de Preis <b>1.234,50</b></p>')
    expect(await render(
      <client.I18nProvider language={lng} fallbackLng='en' resources={getResources(i18n)}><OnClient /></client.I18nProvider>
    )).toBe(html)
  })

  it('says to use getT in an async component', () => {
    server.initServerI18next(config)
    // outside of a render, as after the first await of an async component, React has no hooks
    jest.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => rsc.useT()).toThrow('await getT()')
  })
})

describe('the config of the app', () => {
  const Page = () => <p>{rsc.useT().t('hello')}</p>
  const other = { ...config, resourceLoader: async () => ({ hello: 'other tenant' }) }

  it('comes from initServerI18next, which returns the server functions', async () => {
    const { getT, getResources, generateI18nStaticParams } = server.initServerI18next(config)
    const { t, i18n } = await getT()

    expect(await render(<Page />)).toBe('<p>Hallo</p>')
    expect(t('hello')).toBe('Hallo')
    expect(getResources(i18n, ['late'])).toEqual({ en: {}, de: {}, ar: {} })
    expect(generateI18nStaticParams()).toEqual([{ lng: 'en' }, { lng: 'de' }, { lng: 'ar' }])
  })

  it('never comes from createServerI18next, which can be the one of a tenant', async () => {
    const { getT } = server.createServerI18next(other)
    await getT()
    await expect(render(<Page />)).rejects.toThrow('initServerI18next(config)')
    await expect(rsc.I18nProvider({ children: 'x' })).rejects.toThrow('initServerI18next(config)')

    server.initServerI18next(config)
    await server.createServerI18next(other).getT()
    expect(await render(<Page />)).toBe('<p>Hallo</p>')
  })

  it('keeps the i18next instance when it is set again, and renews it for a new config in development', async () => {
    const first = (await server.initServerI18next(config).getT()).i18n
    expect((await server.initServerI18next(config).getT()).i18n).toBe(first)

    env.NODE_ENV = 'development'
    // the same object: a layout that calls it on every render, or a refresh of another module
    expect((await server.initServerI18next(config).getT()).i18n).toBe(first)
    expect((await server.initServerI18next(other).getT()).i18n).not.toBe(first)
    expect(await render(<Page />)).toBe('<p>other tenant</p>')
  })

  it('works while another request still loads a namespace', async () => {
    const slow = async (lng: string, ns: string) => {
      if (ns === 'late') await new Promise(resolve => setTimeout(resolve, 50))
      return texts[lng][ns]
    }
    const { getT } = server.initServerI18next({ ...config, resourceLoader: slow })
    await getT()
    const late = getT('late')
    await new Promise(resolve => setTimeout(resolve, 5))
    const Lang = () => <p>{rsc.useT().i18n.languages.join()}</p>

    expect(await render(<Lang />)).toBe('<p>de,en</p>')
    const element: any = await rsc.I18nProvider({ children: 'x' })
    expect(Object.keys(element.props.resources)).toEqual(['en', 'de'])
    expect((await late).t('x')).toBe('später')
  })
})

describe('Trans in Server Components', () => {
  let props: any
  beforeEach(() => { props = { i18nKey: 'price', values: { v: 1234.5 }, components: { b: <b /> } } })

  it('renders the text of the given t, without i18n', async () => {
    const { getT } = server.initServerI18next(config)
    const { t } = await getT('common', { lng: 'en' })
    const Shared = () => {
      const { t } = rsc.useT()
      return <rsc.Trans {...props} t={t} />
    }
    expect(await render(<rsc.Trans {...props} t={t} />)).toBe('Price <b>1,234.50</b>')
    expect(await render(<Shared />)).toBe('Preis <b>1.234,50</b>')
  })

  it('works with the t of a tenant', async () => {
    const { getT } = server.createServerI18next(config)
    const { t, i18n } = await getT()
    expect(await render(<rsc.Trans {...props} t={t} />)).toBe('Preis <b>1.234,50</b>')
    expect(await render(<rsc.Trans {...props} t={t} i18n={i18n} />)).toBe('Preis <b>1.234,50</b>')
  })

  it('stays the Client Component without t and i18n, whatever the server config is', () => {
    expect((rsc.Trans as any)(props).type).toBe(client.Trans)
    server.initServerI18next(config)
    expect((rsc.Trans as any)(props).type).toBe(client.Trans)
  })
})

describe('I18nProvider in Server Components', () => {
  it('passes the props through when it gets a language', () => {
    const props = { language: 'de', resources: texts, children: 'x' }
    const element: any = rsc.I18nProvider(props)
    expect(element.type).toBe(client.I18nProvider)
    expect(element.props).toEqual(props)
  })

  it('takes language, resources and config from the server, but no i18next options', async () => {
    const { getT } = server.initServerI18next(config)
    await getT('late') // another page's namespace, in the same store
    const element: any = await rsc.I18nProvider({ children: 'x' })

    expect(element.type).toBe(client.I18nProvider)
    expect(element.props).toEqual({
      language: 'de',
      resources: { en: { common: texts.en.common, home: texts.en.home }, de: { common: texts.de.common, home: texts.de.home } },
      supportedLngs: ['en', 'de', 'ar'],
      defaultNS: 'common',
      fallbackLng: 'en',
      localePath: '/locales',
      localeStructure: '{{lng}}/{{ns}}',
      localeExtension: 'json',
      children: 'x',
    })
    expect(JSON.stringify(element.props)).not.toContain('secret')
  })

  it('sends only the language of the request and its fallbacks', async () => {
    server.initServerI18next(config)
    mockLanguage = 'en'
    const element: any = await rsc.I18nProvider({ children: 'x' })
    expect(Object.keys(element.props.resources)).toEqual(['en'])
  })

  it('lets the given props win', async () => {
    server.initServerI18next(config)
    const element: any = await rsc.I18nProvider({ children: 'x', resources: { de: {} }, fallbackLng: 'de' })
    expect(element.props).toMatchObject({ language: 'de', resources: { de: {} }, fallbackLng: 'de', defaultNS: 'common' })
  })

  it('takes the config for a prop that is undefined', async () => {
    server.initServerI18next(config)
    const element: any = await rsc.I18nProvider({ children: 'x', defaultNS: undefined })
    expect(element.props.defaultNS).toBe('common')
  })

  it('throws without a config', async () => {
    await expect(rsc.I18nProvider({ children: 'x' })).rejects.toThrow('I18nProvider without `language`')
  })
})
