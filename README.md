# AI Fitness Coach

## Overview

A full-stack AI-powered web application that provides personalized workout recommendations through an interactive chatbot and sends daily fitness plans via automated emails.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **AI**: OpenAI API
- **Frontend**: React + Vite + TanStack Query + Wouter + Shadcn UI

## Features

1. **AI Chatbot** — Interactive fitness coaching via GPT-5.2, streaming SSE responses, conversation history
2. **User Profile** — Onboarding form to capture fitness goals, level, workout preferences
3. **Daily Email Subscriptions** — Subscribe/unsubscribe to daily fitness plan emails
4. **Dashboard** — Hero landing with feature highlights

## Structure

```text
artifacts-monorepo/
├── artifacts/
│   ├── api-server/         # Express API server
│   └── fitness-coach/      # React + Vite frontend (preview path: /)
├── lib/
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   ├── db/                 # Drizzle ORM schema + DB connection
│   ├── integrations-openai-ai-server/  # OpenAI server-side client
│   └── integrations-openai-ai-react/   # OpenAI React hooks
└── scripts/                # Utility scripts
```

## Database Schema

- `users` — user profiles with fitness goals, levels, workout preferences
- `email_subscriptions` — email subscription tracking
- `conversations` — AI chat conversation sessions
- `messages` — individual chat messages (user + assistant)

## API Routes

- `GET/POST /api/users/profile` — user profile management
- `POST /api/email/subscribe` — subscribe to daily fitness emails
- `POST /api/email/unsubscribe` — unsubscribe from emails
- `GET/POST /api/openai/conversations` — conversation management
- `GET/DELETE /api/openai/conversations/:id` — individual conversation
- `GET /api/openai/conversations/:id/messages` — list messages
- `POST /api/openai/conversations/:id/messages` — send message (SSE streaming)

## Development Commands

- `pnpm --filter @workspace/api-server run dev` — run API server
- `pnpm --filter @workspace/fitness-coach run dev` — run frontend
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API types
- `pnpm --filter @workspace/db run push` — push DB schema
