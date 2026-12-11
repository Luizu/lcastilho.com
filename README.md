# Luiz Castilho — Portfolio & Technical Blog

Fullstack bilingual (`EN` / `PT-BR`) personal portfolio, career case studies, and technical blog built with **Next.js App Router**, **Turborepo**, **TypeScript**, **Tailwind CSS v4**, and **Upstash Redis**.

## Monorepo Architecture

- `apps/web` — Next.js App Router application (pages, Route Handlers, dynamic OG, RSS, E2E)
- `packages/design-system` — Visual tokens (`AC-3` dark obsidian default + light mineral paper) and accessible UI primitives _(PR #2)_
- `packages/content` — Bilingual MDX schema validation, parity checks, `⌘K` search index, and BM25 chunker _(PR #3)_
- `packages/platform` — Hexagonal ports & adapters for Upstash Redis, Resend, and AI streaming with zero-config `InMemory` local fallbacks _(PR #8–#9)_

## Local Development (Zero Config)

```bash
pnpm install
pnpm dev
```

## Quality Checks

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

## License & Brand Governance

Source code is licensed under [MIT](./LICENSE). Personal brand assets (`LC` / `Luiz Castilho`) and authorial content are reserved — see [BRAND_NOTICE.md](./BRAND_NOTICE.md).
