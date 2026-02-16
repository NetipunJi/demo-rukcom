# Codebase Structure

## Project Root

```
demo-rukcom/
├── .husky/              # Git hooks (pre-commit, commit-msg, pre-push)
├── .serena/             # Serena MCP server data
├── .worktrees/          # Git worktrees directory
├── docs/                # Documentation files
├── node_modules/        # Dependencies
├── src/                 # Source code (main application)
├── test/                # E2E tests
├── .env.example         # Environment variables template
├── .gitignore           # Git ignore rules
├── .lintstagedrc.json   # Lint-staged configuration
├── .nvmrc               # Node version (24)
├── .prettierrc          # Prettier configuration
├── commitlint.config.js # Commit message rules
├── docker-compose.yml   # Docker services
├── eslint.config.js     # ESLint configuration
├── jest.config.js       # Jest testing configuration
├── nest-cli.json        # NestJS CLI configuration
├── package.json         # Dependencies and scripts
├── README.md            # Project documentation
├── setup-project.md     # Project setup notes
└── tsconfig.json        # TypeScript configuration
```

## Source Directory (`src/`)

```
src/
├── common/              # Shared utilities and constants
│   ├── constants/       # Enums and constants
│   │   └── roles.enum.ts
│   └── logger/          # Logging service
│       ├── logger.module.ts
│       └── logger.service.spec.ts
│
├── config/              # Configuration files
│   ├── database.config.ts       # Database connection config
│   ├── database.config.spec.ts  # Database config tests
│   └── typeorm.config.ts        # TypeORM configuration
│
├── modules/             # Feature modules (business logic)
│   └── users/           # User management module
│       ├── dto/         # Data Transfer Objects
│       │   ├── create-user.dto.ts
│       │   └── update-user.dto.ts
│       ├── entities/    # Database entities
│       │   ├── user.entity.ts
│       │   └── user.entity.spec.ts
│       ├── users.module.ts      # Module definition
│       ├── users.service.ts     # Business logic
│       └── users.service.spec.ts # Service tests
│
├── app.module.ts        # Root application module
└── main.ts              # Application entry point
```

## Module Organization Pattern

Each feature module follows this structure:

```
modules/[feature-name]/
├── dto/                 # Data Transfer Objects
│   ├── create-[feature].dto.ts
│   ├── update-[feature].dto.ts
│   └── [other].dto.ts
│
├── entities/            # TypeORM entities
│   ├── [feature].entity.ts
│   └── [feature].entity.spec.ts
│
├── [feature].controller.ts    # HTTP endpoints (if needed)
├── [feature].service.ts       # Business logic
├── [feature].module.ts        # Module definition
└── [feature].service.spec.ts  # Unit tests
```

## Key Directories Explained

### `/common`

Shared code used across multiple modules:

- Constants and enums
- Utility functions
- Logging service
- Decorators
- Guards and interceptors

### `/config`

Configuration files:

- Database connection settings
- TypeORM configuration
- Environment variable handling
- Third-party service configs

### `/modules`

Feature-based modules:

- Each feature is self-contained
- Follows NestJS module pattern
- Includes DTOs, entities, services, controllers

### `/docs`

Project documentation:

- API documentation
- Architecture diagrams
- Development guides

### `/.husky`

Git hooks:

- `pre-commit`: Lint and format staged files
- `commit-msg`: Validate commit message format
- `pre-push`: Run tests and build

## File Naming Conventions

| Type        | Pattern                  | Example                 |
| ----------- | ------------------------ | ----------------------- |
| Entity      | `[name].entity.ts`       | `user.entity.ts`        |
| DTO         | `[action]-[name].dto.ts` | `create-user.dto.ts`    |
| Service     | `[name].service.ts`      | `users.service.ts`      |
| Controller  | `[name].controller.ts`   | `users.controller.ts`   |
| Module      | `[name].module.ts`       | `users.module.ts`       |
| Test (Unit) | `*.spec.ts`              | `users.service.spec.ts` |
| Test (E2E)  | `*.e2e-spec.ts`          | `users.e2e-spec.ts`     |
| Enum        | `[name].enum.ts`         | `roles.enum.ts`         |
| Config      | `[name].config.ts`       | `database.config.ts`    |

## Important Files

### `main.ts`

- Application entry point
- Sets up NestJS application
- Configures global pipes, filters, interceptors
- Starts HTTP server

### `app.module.ts`

- Root module
- Imports all feature modules
- Configures global modules (TypeORM, Config, Logger)

### `package.json`

- Dependencies management
- NPM scripts
- Project metadata

### `tsconfig.json`

- TypeScript compiler options
- Strict mode enabled
- ES2021 target

### `nest-cli.json`

- NestJS CLI configuration
- Source root: `src/`
- Compiler options

### `jest.config.js`

- Jest testing framework configuration
- Coverage settings
- Test environment

## Testing Structure

```
test/
├── jest-e2e.json        # E2E test configuration
└── [feature].e2e-spec.ts # E2E test files

src/
└── **/*.spec.ts         # Unit tests alongside source
```

## Generated Directories (Not in Git)

### `/dist`

- Compiled JavaScript output
- Generated by `npm run build`
- Ignored by git

### `/coverage`

- Test coverage reports
- Generated by `npm run test:cov`
- Ignored by git

### `/node_modules`

- Installed dependencies
- Managed by npm
- Ignored by git

## Adding New Features

To add a new feature module:

1. Create module directory: `src/modules/[feature-name]/`
2. Generate module: `nest g module modules/[feature-name]`
3. Generate service: `nest g service modules/[feature-name]`
4. Generate controller: `nest g controller modules/[feature-name]`
5. Create entities in `entities/` subdirectory
6. Create DTOs in `dto/` subdirectory
7. Write tests: `*.spec.ts` files

## Environment Variables

Located in `.env` (not committed):

- Database credentials
- JWT secrets
- Service URLs (Redis, RabbitMQ, etc.)
- Port configuration

Template: `.env.example` (committed)
