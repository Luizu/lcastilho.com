![Luiz Castilho — Portfolio & Technical Blog](apps/web/public/brand/github-social-preview.png)

# Luiz Castilho — Portfolio & Technical Blog (`lcastilho.com`)

[![Live Site](https://img.shields.io/badge/live-lcastilho.com-DF9142?style=flat-square)](https://lcastilho.com)
[![License: MIT](https://img.shields.io/badge/code-MIT-0E1013?style=flat-square)](./LICENSE)
[![Repo](https://img.shields.io/badge/github-Luizu%2Flcastilho.com-1C2027?style=flat-square)](https://github.com/Luizu/lcastilho.com)

Bilingual (`EN` / `PT-BR`) fullstack engineering portfolio, production case studies, technical blog, and streaming BM25-grounded AI career assistant — built with **Next.js App Router**, **Turborepo**, **TypeScript**, **Tailwind CSS v4**, **Upstash Redis**, **Resend**, and the **Vercel AI SDK**.

## Monorepo Architecture

```text
Luizu/lcastilho.com
├── apps/web                 Next.js App Router (bilingual pages, Route Handlers, OG, RSS, E2E)
├── packages/design-system   Mineral Paper / Obsidian tokens, BrandLogo, accessible primitives
├── packages/content         Bilingual MDX loader, Zod schemas, parity validator, search & BM25 chunker
└── packages/platform        Hexagonal ports & adapters (Upstash Redis, Resend, Vercel AI SDK + zero-config fallbacks)
```

### Delivery Architecture (PR #1 – PR #9)

| PR        | Scope                                                                                                            |
| --------- | ---------------------------------------------------------------------------------------------------------------- |
| **PR #1** | Turborepo monorepo foundation, Biome, strict TypeScript, CI quality gates                                        |
| **PR #2** | `@portfolio/design-system` tokens (Mineral Paper + Obsidian dark mode) & brand assets                            |
| **PR #3** | `@portfolio/content` bilingual MDX pipeline, parity checks, `⌘K` index, BM25 knowledge chunks                    |
| **PR #4** | Home v5, Case Studies (`/cases`), About & ATS PDF resumes (`/about`), bilingual locale routing                   |
| **PR #5** | Technical Blog (`/blog`), syntax highlighting, table of contents, tag filters                                    |
| **PR #6** | `⌘K` Command Palette with full keyboard navigation, theme/locale sync, and quick actions                         |
| **PR #7** | Dynamic Open Graph images, `sitemap.xml`, `robots.txt`, JSON-LD, and bilingual RSS feeds                         |
| **PR #8** | `@portfolio/platform` Redis metrics, reactions, sliding-window rate limits, Resend contact API                   |
| **PR #9** | Streaming AI Career Assistant (`POST /api/assistant`), BM25 citations, daily token budget guard, `v1.0.0` launch |

## Local Development (Zero Config)

Every external integration (Upstash Redis, Resend, OpenAI) automatically falls back to deterministic in-memory/mock adapters when environment variables are omitted, so local development and Playwright E2E run offline with zero secrets.

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) (redirects cleanly to `/en` or `/pt-br`).

## Quality Checks

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm --filter @portfolio/web test:e2e
```

## Optional Environment Variables

| Variable                   | Default / Fallback                             | Purpose                                                                      |
| -------------------------- | ---------------------------------------------- | ---------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL`     | `https://lcastilho.com`                        | Canonical origin for SEO metadata, OG, sitemap, RSS                          |
| `UPSTASH_REDIS_REST_URL`   | `InMemory` fallback                            | Persistent metrics, sliding-window rate limits, daily AI token cap           |
| `UPSTASH_REDIS_REST_TOKEN` | `InMemory` fallback                            | Upstash Redis REST auth token                                                |
| `METRICS_HASH_SALT`        | `"local-dev-salt"`                             | Salt for hashing client IPs before view deduplication / rate limiting        |
| `RESEND_API_KEY`           | `ConsoleEmailSender`                           | Production contact form delivery via Resend                                  |
| `CONTACT_TO_EMAIL`         | `contato@lcastilho.com`                        | Destination inbox for contact form submissions                               |
| `CONTACT_FROM_EMAIL`       | `portfolio@lcastilho.com`                      | Verified Resend sender address                                               |
| `OPENROUTER_API_KEY`       | `DeterministicMockAssistantEngine`             | Live streaming responses via OpenRouter (`https://openrouter.ai/api/v1`)     |
| `OPENAI_API_KEY`           | `DeterministicMockAssistantEngine`             | Live streaming responses directly via OpenAI when OpenRouter is not set      |
| `AI_MODEL_ID`              | `deepseek/deepseek-v4.1-flash` / `gpt-4o-mini` | Model identifier (e.g. `deepseek/deepseek-v4.1-flash`, `openai/gpt-4o-mini`) |
| `AI_DAILY_TOKEN_CAP`       | `150000`                                       | Daily token ceiling enforced by `BudgetGuard`                                |

## License & Brand Governance

Source code is licensed under [MIT](./LICENSE). Personal brand assets (`LC` / `Luiz Castilho`), photography, and authorial writing are reserved — see [BRAND_NOTICE.md](./BRAND_NOTICE.md).
