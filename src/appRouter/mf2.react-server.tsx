// `next-i18next/mf2` as Server Components get it, see ./client.react-server
import { I18nProvider as ClientI18nProvider } from './mf2'
import { createServerProvider } from './serverProvider'

export const I18nProvider = createServerProvider(ClientI18nProvider)
