// `next-i18next/icu` as Server Components get it, see ./client.react-server
import { I18nProvider as ClientI18nProvider } from './icu'
import { createServerProvider } from './serverProvider'

export const I18nProvider = createServerProvider(ClientI18nProvider)
