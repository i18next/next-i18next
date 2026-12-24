import { initServerI18next } from 'next-i18next/server'
import i18nConfig from './i18n.config'

export const { getT, generateI18nStaticParams } = initServerI18next(i18nConfig)
