# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Changed (2026-02-16)

#### Major Dependency Updates

**NestJS Ecosystem (v10 → v11)**

- `@nestjs/common`: 10.4.22 → 11.1.13
- `@nestjs/core`: 10.4.22 → 11.1.13
- `@nestjs/platform-express`: 10.4.22 → 11.1.13
- `@nestjs/testing`: 10.4.22 → 11.1.13
- `@nestjs/cli`: 10.4.9 → 11.0.16
- `@nestjs/schematics`: 10.2.3 → 11.0.9
- `@nestjs/typeorm`: 10.0.2 → 11.0.0

**Logging Ecosystem**

- `pino`: 8.21.0 → 10.3.1
- `pino-http`: 8.6.1 → 11.0.0
- `pino-pretty`: 10.3.1 → 13.1.3
- `nestjs-pino`: 3.5.0 → 4.5.0

**Security & Authentication**

- `bcrypt`: 5.1.1 → 6.0.0
- `@types/bcrypt`: 5.0.2 → 6.0.0

**Testing**

- `jest`: 29.7.0 → 30.2.0
- `@types/jest`: 29.5.14 → 30.0.0

**Other Updates**

- `dotenv`: 16.6.1 → 17.3.1
- `@types/node`: 24.10.13 → 25.2.3

#### Test Results

- ✅ All tests passing (4 test suites, 9 tests)
- ✅ Build successful
- ✅ Zero security vulnerabilities

#### Breaking Changes

None identified - all updates are backward compatible with current codebase.

#### Migration Notes

- NestJS v11 maintains API compatibility with v10
- Pino v10 introduces performance improvements
- Jest v30 includes enhanced async testing capabilities

#### Packages Intentionally Not Updated

- `eslint`: 9.39.2 (v10.0.0 available)
  - Reason: Waiting for TypeScript ESLint ecosystem compatibility verification
  - Current version is stable and recent (released 2025)
