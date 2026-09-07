# Frontend — конвенции

Общие правила (FSD, стек, правило совместной работы, тестирование) — в корневом `CLAUDE.md`. Здесь — то, что специфично для фронтенда.

## Карта слайсов (актуально по мере реализации, не всё создано заранее)

```
entities/   session, message, user, mistake
features/   send-message, voice-input, speak-reply, toggle-strictness,
            pick-scenario, auth-by-email, end-session
widgets/    conversation-panel, session-header, feedback-report-view,
            session-history-list, mistake-tracker
pages/      home, login, register, scenario-picker, session,
            session-report, history, not-found
shared/     ui/, api/ (httpClient, queryClient), lib/webSpeech/, config/env.ts
```

Слайсы создаются по мере реализации соответствующей фичи, не заранее пустыми — пустой слайс (без сегментов) ловится `steiger` (`fsd/no-segmentless-slices`) и означает, что до него ещё не дошли руки.

## Компоненты

Только функциональные компоненты на хуках. Файл компонента — `PascalCase.tsx`, экспорт именованный (не `default`), публикуется наружу только через `index.ts` слайса.

## Web Speech API — фолбэк обязателен

`shared/lib/webSpeech/` — тонкая обёртка с feature-detection (`"SpeechRecognition" in window` и т.п.). Компоненты, которые её используют (`features/voice-input`, `features/speak-reply`), обязаны деградировать до текстового ввода при отсутствии поддержки — **никогда не бросать исключение и не падать** на неподдерживаемых браузерах (Safari, большинство мобильных). Это жёсткое требование продукта, не пожелание.

## Пример co-located unit-теста

```
src/pages/home/ui/HomePage.tsx
src/pages/home/ui/HomePage.test.tsx   ← рядом, не в __tests__/
```

Тест мокает `@/shared/api` через `vi.mock`, оборачивает компонент в свой `QueryClientProvider` (см. `HomePage.test.tsx` как референс) — не переиспользует глобальный `queryClient` из `shared/api`, чтобы тесты не делили кеш между собой.
