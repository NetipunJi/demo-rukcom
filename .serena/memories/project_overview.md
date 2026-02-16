# Project Overview

## Project Name

**demo-rukcom** (NestJS CMS - Phase 1 Foundation)

## Purpose

A modern CMS backend built with NestJS, designed to be deployed on Kubernetes clusters. This is Phase 1 Foundation of a larger CMS system.

## Tech Stack

### Core Framework

- **NestJS 10.x** - TypeScript-based Node.js framework
- **Node.js 24.x** - Runtime environment (see `.nvmrc`)
- **TypeScript 5.9.3** - Strict type checking enabled

### Database & ORM

- **PostgreSQL 17+** - Primary database
- **TypeORM 0.3.28** - Database ORM

### Additional Services

- **Redis 7+** - Caching layer
- **RabbitMQ 3.12+** - Message queue
- **RustFS** - File storage service
- **Elasticsearch** - Search engine (planned)

### Logging & Monitoring

- **Pino** - Structured logging
- **nestjs-pino** - NestJS Pino integration

### Testing

- **Jest 29.x** - Testing framework
- Unit tests, E2E tests, and coverage reporting

### Code Quality Tools

- **ESLint** - Linting with TypeScript rules
- **Prettier** - Code formatting
- **Husky** - Git hooks automation
- **lint-staged** - Pre-commit file processing
- **commitlint** - Commit message validation

### Security

- **bcrypt** - Password hashing

### Validation

- **class-validator** - DTO validation
- **class-transformer** - Object transformation

## Deployment Target

Kubernetes clusters (self-hosted)
Resources: https://landscape.cncf.io/

## Current Status

Phase 1 Foundation Complete - Basic user management module implemented
