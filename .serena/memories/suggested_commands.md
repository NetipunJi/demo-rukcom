# Suggested Commands

## Development

### Starting the Application

```bash
# Development mode with watch
npm run start:dev

# Debug mode
npm run start:debug

# Production build and start
npm run build
npm run start:prod
```

Server runs on: `http://localhost:3000`

## Testing

```bash
# Run all unit tests
npm test

# Watch mode for testing
npm run test:watch

# Generate coverage report
npm run test:cov

# Run E2E tests
npm run test:e2e

# Debug tests
npm run test:debug
```

## Code Quality

### Linting

```bash
# Run ESLint with auto-fix
npm run lint
```

### Formatting

```bash
# Format all TypeScript and test files
npm run format
```

## Database Migrations

```bash
# Generate new migration from entities
npm run migration:generate -- src/migrations/MigrationName

# Run pending migrations
npm run migration:run

# Revert last migration
npm run migration:revert
```

## Docker Operations

```bash
# Start all services (PostgreSQL, Redis, RabbitMQ, Elasticsearch)
docker-compose up -d

# Stop all services
docker-compose down

# View logs
docker-compose logs -f

# View specific service logs
docker-compose logs -f [service-name]
```

### Docker Service Ports

- PostgreSQL: 5432
- Redis: 6379
- RabbitMQ: 5672 (management UI: 15672)
- Elasticsearch: 9200

## Git Operations

### Committing

Follow conventional commit format:

```bash
# Examples
git commit -m "feat(users): add email validation"
git commit -m "fix(auth): handle expired tokens"
git commit -m "docs: update API documentation"
```

### Emergency Bypass (use sparingly)

```bash
git commit --no-verify -m "emergency: critical hotfix"
git push --no-verify
```

## System Utilities (macOS/Darwin)

```bash
# List files
ls -la

# Change directory
cd [path]

# Search in files
grep -r "pattern" .

# Find files
find . -name "*.ts"

# View file content
cat [file]

# Process management
ps aux | grep node
kill -9 [pid]
```

## Node Version Management

```bash
# Use correct Node version (24.x)
nvm use

# Or install if needed
nvm install 24
```

## Package Management

```bash
# Install dependencies
npm install

# Install specific package
npm install [package-name]

# Install dev dependency
npm install -D [package-name]

# Update packages
npm update
```
