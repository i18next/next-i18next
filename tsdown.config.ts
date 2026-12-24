import { defineConfig } from 'tsdown'

const appRouterCommon = {
  format: ['esm', 'cjs'] as ('esm' | 'cjs')[],
  dts: true,
  sourcemap: true,
  clean: false,
  outDir: 'dist/appRouter',
  tsconfig: 'tsconfig.appRouter.json',
}

export default defineConfig([
  // ── App Router: main entry ──
  {
    ...appRouterCommon,
    entry: { index: 'src/appRouter/index.ts' },
    deps: {
      neverBundle: [
        'next',
        'i18next',
      ],
    },
  },
  // ── App Router: proxy (also serves ./middleware backwards-compat export) ──
  {
    ...appRouterCommon,
    entry: { 'proxy/index': 'src/appRouter/proxy/index.ts' },
    deps: {
      neverBundle: [
        'next', 'next/server',
      ],
    },
  },
  // ── App Router: server ──
  {
    ...appRouterCommon,
    entry: { server: 'src/appRouter/server.ts' },
    deps: {
      neverBundle: [
        'react', 'next', 'next/headers', 'next/root-params',
        'i18next',
        'i18next-resources-to-backend',
        'fs/promises', 'path',
      ],
    },
  },
  // ── App Router: what Server Components get for client, icu and mf2 (the `react-server` export
  //    condition). The 'use client' files stay imports, or Next.js would not see their client boundary ──
  {
    ...appRouterCommon,
    entry: {
      'client.react-server': 'src/appRouter/client.react-server.tsx',
      'icu.react-server': 'src/appRouter/icu.react-server.tsx',
      'mf2.react-server': 'src/appRouter/mf2.react-server.tsx',
    },
    plugins: [{
      name: 'client-files-stay-imports',
      resolveId: (id: string) => (/^\.\/(client|icu|mf2)$/.test(id) ? { id, external: true } : null),
    }],
    outputOptions: (options, format) => ({
      ...options,
      paths: (id: string) => (/^\.\/(client|icu|mf2)$/.test(id) ? `${id}.${format === 'cjs' ? 'cjs' : 'mjs'}` : id),
    }),
    deps: { neverBundle: ['react', 'react/jsx-runtime', 'i18next', 'react-i18next/TransWithoutContext'] },
  },
  // ── App Router: client (icu/mf2 import client.mjs, so the provider exists once) ──
  {
    ...appRouterCommon,
    entry: {
      client: 'src/appRouter/client.tsx',
      icu: 'src/appRouter/icu.tsx',
      mf2: 'src/appRouter/mf2.tsx',
    },
    banner: {
      js: "'use client';",
    },
    deps: {
      neverBundle: [
        'react', 'react-dom', 'next', 'next/navigation',
        'i18next', 'react-i18next', 'react-i18next/initReactI18next',
        'i18next-resources-to-backend',
        'i18next-icu', 'i18next-mf2',
      ],
    },
  },
  // ── Pages Router: unbundled (preserves module structure for shared state) ──
  {
    entry: [
      'src/pagesRouter/**/*.ts',
      'src/pagesRouter/**/*.tsx',
      '!src/pagesRouter/**/*.test.*',
    ],
    unbundle: true,
    format: ['cjs', 'esm'],
    dts: true,
    outDir: 'dist/pagesRouter',
    target: 'es2020',
    tsconfig: 'tsconfig.pagesRouter.json',
    sourcemap: true,
    clean: false,
  },
])
