# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

NestJS CMS backend (Phase 1 Foundation) targeting Kubernetes deployment. Uses PostgreSQL + TypeORM, Redis, RabbitMQ, RustFS, and Elasticsearch.

- Node.js 24.x (`.nvmrc`) — run `nvm use` before starting
- NestJS 11.x, TypeScript 5.x (strict mode), Jest 30.x

## Commands

```bash
# Development
npm run start:dev          # Watch mode
npm run start:debug        # Debug mode

# Testing
npm test                   # Unit tests
npm run test:watch         # Watch mode
npm run test:cov           # Coverage report
npm run test:e2e           # E2E tests

# Code quality
npm run lint               # ESLint with auto-fix
npm run format             # Prettier on all TS/JSON/MD files

# Database migrations
npm run migration:generate -- src/migrations/MigrationName
npm run migration:run
npm run migration:revert

# Infrastructure (Docker)
docker-compose up -d       # Start PostgreSQL, Redis, RabbitMQ, Elasticsearch
docker-compose down
```

**Run a single test file:**

```bash
npx jest src/modules/users/users.service.spec.ts
```

## Architecture

### Module pattern

All business logic lives in `src/modules/[feature]/`. Each module is self-contained:

```
modules/feature/
├── dto/                   # class-validator DTOs (create-*.dto.ts, update-*.dto.ts)
├── entities/              # TypeORM entities + *.entity.spec.ts
├── feature.controller.ts  # HTTP layer — never throws exceptions, delegates to service
├── feature.service.ts     # Business logic — throws NestJS exceptions (NotFoundException, etc.)
├── feature.module.ts
└── feature.service.spec.ts
```

### Key wiring

- `src/app.module.ts` — root module; imports `LoggerModule`, `TypeOrmModule.forRoot(databaseConfig())`, and all feature modules
- `src/config/database.config.ts` — reads `DATABASE_*` env vars; `typeorm.config.ts` is for CLI migrations
- `src/common/logger/` — Pino-based logger module; import `LoggerModule` globally

### Adding a new module

```bash
nest g module modules/[name]
nest g service modules/[name]
nest g controller modules/[name]
# Then manually create dto/ and entities/ subdirectories
# Register in app.module.ts
```

## Code conventions

**TypeScript**

- Strict mode — no `any`, use proper types
- `private readonly` for injected dependencies
- `async/await` over raw Promises

**Entities**

- UUID primary keys (`@PrimaryGeneratedColumn('uuid')`)
- snake_case column names via `@Column({ name: 'snake_case' })`
- `@CreateDateColumn` / `@UpdateDateColumn` on all entities
- `@BeforeInsert()` hooks at the bottom of the class

**DTOs**

- `class-validator` decorators for all fields
- `UpdateDto` should extend `PartialType(CreateDto)`

**Database columns** — snake_case names, camelCase properties:

```typescript
@Column({ name: 'password_hash' })
passwordHash: string;
```

**Imports order:** external packages → internal modules → DTOs → entities → utilities/types

**Prettier:** single quotes, trailing commas, 100-char line width

## Git hooks (Husky)

- **pre-commit**: Prettier + ESLint on staged files (~1-3s)
- **commit-msg**: Enforces conventional commit format
- **pre-push**: Full Jest suite + build + lint + `tsc --noEmit` (~10-30s)

Commit format: `type(scope): description` — e.g. `feat(users): add email validation`

Valid types: `feat` `fix` `docs` `style` `refactor` `perf` `test` `build` `ci` `chore`

## Environment

Copy `.env.example` → `.env`. Required vars: `DATABASE_*`, `JWT_SECRET`, `PORT` (default 3000).

# Guardrails

- Always use proper emoji or text symbols

## Code Safety & Quality Standards

### Safety First Principles

- **Verify before modify** - Always confirm file/module existence before referencing
- **Preserve existing functionality** - Never delete or overwrite without explicit instruction
- **Validate dependencies** - Confirm all imports and packages exist and are compatible
- **Context awareness** - Use available context and ask for clarification when uncertain

### Quality Assurance

- **Single responsibility** - Each function/class should have one clear purpose
- **Error handling** - Implement comprehensive error handling and logging
- **Documentation** - Include clear docstrings and inline comments for complex logic
- **Testing** - Maintain high test coverage with meaningful assertions
- **Performance** - Consider time/space complexity for operations on large datasets
- **Type Safety** - Proper TypeScript patterns (avoid `any`)

### Dependency Management

- **Never hallucinate packages** - Only use verified, existing npm/pip packages
- **Version compatibility** - Check package versions and peer dependencies
- **Security scanning** - Prefer well-maintained packages with recent updates
- **Bundle size awareness** - Consider impact on build size for frontend projects

### Context Utilization

- **Always use context** - Leverage available repository context and documentation
- **Library research** - Use context7 or similar tools for 3rd party code investigation
- **Pattern recognition** - Follow existing code patterns and conventions in the repository
- **Integration awareness** - Understand how new code fits into existing architecture
