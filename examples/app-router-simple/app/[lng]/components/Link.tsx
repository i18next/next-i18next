import NextLink from 'next/link'
import { useT } from 'next-i18next/client'

// No 'use client' and not async: Server and Client Components both import this file
export function Link({ href = '', children }: {
  href?: string;
  children?: React.ReactNode;
}) {
  const { i18n } = useT()
  return <NextLink href={`/${i18n.resolvedLanguage}${href.startsWith('/') ? href : `/${href}`}`}>{children}</NextLink>
}
