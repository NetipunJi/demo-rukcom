# NestJS CMS - Phase 1 Foundation

A modern CMS backend built with NestJS, TypeORM, and PostgreSQL. Deploy on Kubernetes clusters.

## 🚀 Tech Stack

- **Framework**: NestJS 11.x
- **Database**: PostgreSQL + TypeORM
- **Caching**: Redis
- **Message Queue**: RabbitMQ
- **File Storage**: RustFS
- **Search**: Elasticsearch
- **Logging**: Pino 10.x
- **Testing**: Jest 30.x

## 📋 Prerequisites

- Node.js 24.x (see `.nvmrc`)
- PostgreSQL 17+
- Redis 7+
- RabbitMQ 3.12+
- Docker & Docker Compose (optional)

## 🔧 Installation

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env

# Edit .env with your configuration
```

## ⚙️ Configuration

Edit `.env` to configure:

**Required:**

- `DATABASE_*` - PostgreSQL connection
- `JWT_SECRET` - Authentication secret
- `PORT` - Server port (default: 3000)

**Optional:**

- `REDIS_*` - Cache configuration
- `RABBITMQ_URL` - Message queue
- `RUSTFS_*` - File storage API
- `ELASTICSEARCH_*` - Search engine

## 🏃 Running the Application

```bash
# Development mode
npm run start:dev

# Debug mode
npm run start:debug

# Production build
npm run build
npm run start:prod
```

The server starts at `http://localhost:3000`.

## 🐳 Docker Setup

```bash
# Start all services
docker-compose up -d

# Stop services
docker-compose down

# View logs
docker-compose logs -f
```

Services included:

- PostgreSQL (port 5432)
- Redis (port 6379)
- RabbitMQ (port 5672, management: 15672)
- Elasticsearch (port 9200)

## 🗄️ Database Migrations

```bash
# Generate migration from entities
npm run migration:generate -- src/migrations/MigrationName

# Run migrations
npm run migration:run

# Revert last migration
npm run migration:revert
```

## 🧪 Testing

```bash
# Unit tests
npm test

# Watch mode
npm run test:watch

# Coverage report
npm run test:cov

# E2E tests
npm run test:e2e
```

## 📁 Project Structure

```
src/
├── common/           # Shared utilities and constants
│   ├── constants/   # Enums, constants
│   └── logger/      # Logging service
├── config/          # Configuration files
│   ├── database.config.ts
│   └── typeorm.config.ts
├── modules/         # Feature modules
│   └── users/       # User management module
│       ├── dto/
│       ├── entities/
│       └── users.service.ts
├── app.module.ts    # Root module
└── main.ts          # Entry point
```

## 🔒 Git Hooks

Husky enforces code quality automatically:

### Pre-commit

Formats and lints staged files (1-3 seconds):

- Prettier formats TypeScript, JSON, Markdown
- ESLint auto-fixes TypeScript files

### Commit-msg

Validates conventional commit format (~100ms):

```bash
feat(auth): add JWT validation
fix(api): handle null pointer
docs: update README
```

### Pre-push

Runs full validation (10-30 seconds):

- Jest test suite
- NestJS build
- ESLint on codebase
- TypeScript type checking

### Bypassing Hooks

Emergency only:

```bash
git commit --no-verify -m "emergency: critical hotfix"
git push --no-verify
```

⚠️ **Use sparingly**—bypassing introduces errors.

## 📝 Commit Message Format

Follow conventional commits:

| Type              | Purpose            |
| ----------------- | ------------------ |
| `feat(scope)`     | New feature        |
| `fix(scope)`      | Bug fix            |
| `docs(scope)`     | Documentation      |
| `style(scope)`    | Code formatting    |
| `refactor(scope)` | Code restructuring |
| `perf(scope)`     | Performance        |
| `test(scope)`     | Tests              |
| `build(scope)`    | Build system       |
| `ci(scope)`       | CI/CD pipeline     |
| `chore(scope)`    | Maintenance        |

Scope is optional but recommended.

**Examples:**

```
✅ feat(auth): add JWT token validation
✅ fix(users): handle null email addresses
✅ docs: add API endpoint documentation
✅ refactor(database): optimize user queries
```

## 🛠️ Development Guidelines

- Write tests for new features
- Follow existing code patterns
- Keep functions small and focused
- Document complex logic
- Update DTOs when entities change
- Run linter before committing

## 📦 Dependencies

### Production

- `@nestjs/*` - NestJS framework
- `typeorm` + `pg` - Database ORM
- `bcrypt` - Password hashing
- `class-validator` + `class-transformer` - Validation
- `nestjs-pino` + `pino` - Structured logging

### Development

- `husky` + `lint-staged` - Git hooks
- `@commitlint/*` - Commit validation
- `jest` - Testing framework
- `prettier` + `eslint` - Code formatting

## 🚢 Deployment

Deploy to Kubernetes clusters. See [CNCF Landscape](https://landscape.cncf.io/) for cloud resources.

Configuration steps:

1. Set production environment variables
2. Build Docker image
3. Apply Kubernetes manifests
4. Run database migrations
5. Verify health endpoints

## 📄 License

ISC

---

**Status**: Phase 1 Foundation Complete
