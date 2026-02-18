# Code Reviewer Memory

## Project Overview

- NestJS CMS backend, PostgreSQL via TypeORM, pino logging, class-validator/transformer
- Only module so far: `src/modules/users/` (service, entity, DTOs, spec)
- No controllers exist yet; service is exported from UsersModule for use by other modules (e.g. auth)
- Global prefix: `api/v1`; no `ValidationPipe` or `ClassSerializerInterceptor` visible in `main.ts` yet

## Recurring Patterns & Conventions

- Entity fields use `@Exclude()` from class-transformer for sensitive columns (passwordHash)
- `@BeforeInsert()` hooks on entity for normalisation (emailToLowerCase)
- bcrypt salt rounds hardcoded as `10` — considered acceptable baseline but worth centralising as a constant
- Role enum: ADMIN | EDITOR | VIEWER; default VIEWER on entity

## Known Issues Found

- `findAll()` returns passwordHash in entity objects unless `ClassSerializerInterceptor` is active globally — not confirmed in main.ts
- `update()` spreads UpdateUserDto (which extends CreateUserDto via PartialType) directly into `Partial<User>` — unsafe type cast, `password` plain-text field bleeds into update payload before manual deletion
- `UpdateUserDto` allows callers to change `role` freely — no RBAC guard at service level (policy concern for controller layer)
- No duplicate email check before `create()` — relies solely on DB unique constraint; should throw `ConflictException` with a clear message
- `remove()` uses `repository.remove(entity)` (loads then deletes) — fine for hooks, but inconsistent with `repository.update()` used in `update()`
- No logger injected into UsersService despite nestjs-pino being available
- `bcrypt` salt rounds (`10`) duplicated in two places (create & update) — should be a named constant

## Style Preferences

- File: `users.service.ts` — uses `async/await` throughout, readonly repository injection, explicit return types on all public methods
