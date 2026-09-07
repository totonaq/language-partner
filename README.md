# Language Partner

AI-собеседник для практики разговорной речи при изучении языка.

## Стек

React + TypeScript + Vite (FSD) · Fastify + Drizzle + PostgreSQL · TanStack Query + Zustand · Claude API

Полное описание архитектуры, конвенций и того, как здесь принято работать с ИИ-агентом — в [CLAUDE.md](./CLAUDE.md).

## Разработка

```bash
pnpm install
pnpm dev              # оба dev-сервера (frontend :5173, backend :4000)
pnpm test             # unit-тесты
pnpm --filter e2e test  # e2e (Playwright)
pnpm lint && pnpm typecheck
```

Требуется Node ≥20 и pnpm (см. `packageManager` в `package.json`). Скопируйте `.env.example` → `.env` в `apps/frontend` и `apps/backend` перед первым запуском.

## Структура

```
apps/frontend/   React + TS + Vite, Feature-Sliced Design
apps/backend/    Fastify — routes → services → repositories
apps/e2e/        Playwright
```
