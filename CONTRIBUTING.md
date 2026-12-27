# Contributing

What we merge and how we release: [CONTRIBUTING.md of the i18next organisation](https://github.com/i18next/.github/blob/master/CONTRIBUTING.md). This page is about working on next-i18next itself.

## Setup local dev environment

1. Clone the repo
2. Ensure you have a node version >=20, npm > 8

## Working on the code

Run npm install

```bash
npm install
```

Useful commands:

| Name                     | Description                                                            |
| ------------------------ | ---------------------------------------------------------------------- |
| `npm run lint`           | Run eslint over the codebase.                                          |
| `npm run typecheck`      | Run typescript typechecking.                                           |
| `npm run test`           | Run unit tests.                                                        |
| `npm run build`          | Run a build (creates dist files in ./dist folder)                      |
| `npm run clean`          | Clean all dist files.                                                  |

## E2E testing

The E2E tests run against `examples/pages-router-simple`. To test the local
build of next-i18next, follow the same steps as CI from the repository root:

```bash
npm run install:examples
npm run build
npm run move-build-to-examples
npm run build:examples
npm run test:e2e
```

## Working on examples

Examples nextjs apps live in the `examples/` folder.

```bash
npm run install:examples
npm run build:examples
```

## PRs

All PRs must pass all checks before they will be considered for review.

## Notes

Please be sure to comply with our [Developer's Certificate of Origin](https://github.com/i18next/i18next/blob/master/CONTRIBUTING.md)
