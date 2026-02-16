# NestJS CMS Backend Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build production-ready content management system with complex publishing workflow, JWT auth, RustFS file storage, and full observability.

**Architecture:** Clean modular monolith with NestJS modules for auth, users, content, workflow, media, search, and background jobs. PostgreSQL for persistence, Redis for caching, RabbitMQ for async jobs, Elasticsearch for search.

**Tech Stack:** NestJS 11, TypeORM, PostgreSQL 17, Redis 7.4, RabbitMQ 3.13, Elasticsearch 8.15, Pino 10, Jest 30, Docker, Kubernetes, Node.js 24 LTS

---

## Phase 1: Foundation & Project Setup

### Task 1: Initialize NestJS Project

**Files:**

- Create: `.nvmrc`
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `.gitignore`
- Create: `.env.example`
- Create: `src/main.ts`
- Create: `src/app.module.ts`

**Step 1: Initialize Node.js project**

Run:

```bash
node --version  # Ensure v24+ (LTS)
npm init -y
```

Expected: `package.json` created

**Step 2: Install NestJS CLI and dependencies**

Run:

```bash
npm install @nestjs/common@^11.1.0 @nestjs/core@^11.1.0 @nestjs/platform-express@^11.1.0 reflect-metadata@^0.2.2 rxjs@^7.8.1
npm install -D @nestjs/cli@^11.0.0 @nestjs/schematics@^11.0.0 @nestjs/testing@^11.1.0 @types/express@^5.0.0 @types/node@^25.0.0 typescript@^5.9.0 ts-node@^10.9.2
```

Expected: Dependencies installed

**Step 3: Create NestJS configuration**

Create `nest-cli.json`:

```json
{
  "$schema": "https://json.schemastore.org/nest-cli",
  "collection": "@nestjs/schematics",
  "sourceRoot": "src",
  "compilerOptions": {
    "deleteOutDir": true
  }
}
```

Create `tsconfig.json`:

```json
{
  "compilerOptions": {
    "module": "commonjs",
    "declaration": true,
    "removeComments": true,
    "emitDecoratorMetadata": true,
    "experimentalDecorators": true,
    "allowSyntheticDefaultImports": true,
    "target": "ES2021",
    "sourceMap": true,
    "outDir": "./dist",
    "baseUrl": "./",
    "incremental": true,
    "skipLibCheck": true,
    "strictNullChecks": true,
    "noImplicitAny": true,
    "strictBindCallApply": true,
    "forceConsistentCasingInFileNames": true,
    "noFallthroughCasesInSwitch": true,
    "esModuleInterop": true
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist", "test"]
}
```

Create `.nvmrc`:

```
24
```

Create `.gitignore`:

```
# Dependencies
node_modules/
package-lock.json

# Build
dist/
*.log

# IDE
.vscode/
.idea/
*.swp
*.swo

# Environment
.env
.env.local
.env.*.local

# OS
.DS_Store
Thumbs.db

# Coverage
coverage/
.nyc_output/

# Docker
.dockerignore
```

**Step 4: Create basic NestJS application**

Create `src/main.ts`:

```typescript
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api/v1');
  await app.listen(3000);
  console.log(`Application is running on: ${await app.getUrl()}`);
}
bootstrap();
```

Create `src/app.module.ts`:

```typescript
import { Module } from '@nestjs/common';

@Module({
  imports: [],
  controllers: [],
  providers: [],
})
export class AppModule {}
```

Create `.env.example`:

```env
# Server
NODE_ENV=development
PORT=3000
LOG_LEVEL=debug

# Database
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USERNAME=cms
DATABASE_PASSWORD=cms_password
DATABASE_NAME=cms_dev

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_DB=0

# RabbitMQ
RABBITMQ_URL=amqp://guest:guest@localhost:5672

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=15m
JWT_REFRESH_SECRET=your-super-secret-refresh-key-change-this-in-production
JWT_REFRESH_EXPIRES_IN=7d

# RustFS
RUSTFS_API_URL=http://localhost:8080
RUSTFS_API_KEY=your-rustfs-api-key

# Elasticsearch
ELASTICSEARCH_NODE=http://localhost:9200
ELASTICSEARCH_INDEX_PREFIX=cms_
```

**Step 5: Add npm scripts**

Update `package.json` scripts:

```json
{
  "scripts": {
    "build": "nest build",
    "format": "prettier --write \"src/**/*.ts\" \"test/**/*.ts\"",
    "start": "nest start",
    "start:dev": "nest start --watch",
    "start:debug": "nest start --debug --watch",
    "start:prod": "node dist/main",
    "lint": "eslint \"{src,apps,libs,test}/**/*.ts\" --fix",
    "test": "jest",
    "test:watch": "jest --watch",
    "test:cov": "jest --coverage",
    "test:debug": "node --inspect-brk -r tsnode/register -r tsconfig-paths/register node_modules/.bin/jest --runInBand",
    "test:e2e": "jest --config ./test/jest-e2e.json",
    "migration:generate": "typeorm migration:generate -d src/config/typeorm.config.ts",
    "migration:run": "typeorm migration:run -d src/config/typeorm.config.ts",
    "migration:revert": "typeorm migration:revert -d src/config/typeorm.config.ts"
  }
}
```

**Step 6: Test the basic application**

Run:

```bash
npm run start:dev
```

Expected: "Application is running on: http://[::1]:3000"

Press Ctrl+C to stop.

**Step 7: Commit**

Run:

```bash
git add .
git commit -m "feat: initialize NestJS project with basic structure

- Node.js v24 with TypeScript 5
- NestJS v11 framework setup
- Basic app module and bootstrap
- Environment configuration template
- npm scripts for development"
```

---

### Task 2: Configure Pino Logger

**Files:**

- Create: `src/common/logger/logger.module.ts`
- Create: `src/common/logger/logger.service.ts`
- Modify: `src/main.ts`
- Modify: `src/app.module.ts`

**Step 1: Install Pino dependencies**

Run:

```bash
npm install pino@^8.16.0 pino-http@^8.5.0 nestjs-pino@^3.5.0
npm install -D pino-pretty@^10.2.0
```

Expected: Dependencies installed

**Step 2: Write logger service test**

Create `src/common/logger/logger.service.spec.ts`:

```typescript
import { Test, TestingModule } from '@nestjs/testing';
import { LoggerModule } from 'nestjs-pino';
import { PinoLogger } from 'nestjs-pino';

describe('PinoLogger', () => {
  let logger: PinoLogger;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [
        LoggerModule.forRoot({
          pinoHttp: {
            level: 'silent', // Silent in tests
          },
        }),
      ],
    }).compile();

    logger = module.get<PinoLogger>(PinoLogger);
  });

  it('should be defined', () => {
    expect(logger).toBeDefined();
  });

  it('should have info method', () => {
    expect(typeof logger.info).toBe('function');
  });

  it('should set context', () => {
    logger.setContext('TestContext');
    expect(logger).toBeDefined();
  });
});
```

**Step 3: Run test to verify it fails**

Run:

```bash
npm test -- logger.service.spec.ts
```

Expected: FAIL (module not found)

**Step 4: Create logger configuration**

Create `src/common/logger/logger.module.ts`:

```typescript
import { Module } from '@nestjs/common';
import { LoggerModule as PinoLoggerModule } from 'nestjs-pino';

@Module({
  imports: [
    PinoLoggerModule.forRoot({
      pinoHttp: {
        level: process.env.LOG_LEVEL || 'info',
        transport:
          process.env.NODE_ENV === 'development'
            ? {
                target: 'pino-pretty',
                options: {
                  colorize: true,
                  singleLine: true,
                  translateTime: 'HH:MM:ss',
                  ignore: 'pid,hostname',
                },
              }
            : undefined,
        autoLogging: true,
        serializers: {
          req: (req) => ({
            id: req.id,
            method: req.method,
            url: req.url,
          }),
          res: (res) => ({
            statusCode: res.statusCode,
          }),
        },
      },
    }),
  ],
  exports: [PinoLoggerModule],
})
export class LoggerModule {}
```

**Step 5: Integrate logger into app**

Update `src/app.module.ts`:

```typescript
import { Module } from '@nestjs/common';
import { LoggerModule } from './common/logger/logger.module';

@Module({
  imports: [LoggerModule],
  controllers: [],
  providers: [],
})
export class AppModule {}
```

Update `src/main.ts`:

```typescript
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Logger } from 'nestjs-pino';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });
  app.useLogger(app.get(Logger));
  app.setGlobalPrefix('api/v1');
  await app.listen(3000);

  const logger = app.get(Logger);
  logger.log(`Application is running on: ${await app.getUrl()}`);
}
bootstrap();
```

**Step 6: Run test to verify it passes**

Run:

```bash
npm test -- logger.service.spec.ts
```

Expected: PASS

**Step 7: Test logger in development**

Run:

```bash
npm run start:dev
```

Expected: Colored log output with timestamp
Press Ctrl+C to stop.

**Step 8: Commit**

Run:

```bash
git add .
git commit -m "feat: configure Pino structured logger

- Pino for JSON structured logging
- Pretty output in development
- Request/response auto-logging
- Configurable log levels via env"
```

---

### Task 3: Setup TypeORM with PostgreSQL

**Files:**

- Create: `src/config/database.config.ts`
- Create: `src/config/typeorm.config.ts`
- Modify: `src/app.module.ts`
- Create: `docker-compose.yml`

**Step 1: Install TypeORM dependencies**

Run:

```bash
npm install @nestjs/typeorm@^10.0.0 typeorm@^0.3.17 pg@^8.11.3
npm install -D @types/pg@^8.10.9
```

Expected: Dependencies installed

**Step 2: Write database config test**

Create `src/config/database.config.spec.ts`:

```typescript
import { databaseConfig } from './database.config';

describe('DatabaseConfig', () => {
  it('should load database configuration', () => {
    const config = databaseConfig();
    expect(config).toHaveProperty('type', 'postgres');
    expect(config).toHaveProperty('host');
    expect(config).toHaveProperty('port');
  });

  it('should have synchronize disabled in production', () => {
    process.env.NODE_ENV = 'production';
    const config = databaseConfig();
    expect(config.synchronize).toBe(false);
  });
});
```

**Step 3: Run test to verify it fails**

Run:

```bash
npm test -- database.config.spec.ts
```

Expected: FAIL (module not found)

**Step 4: Create database configuration**

Create `src/config/database.config.ts`:

```typescript
import { TypeOrmModuleOptions } from '@nestjs/typeorm';

export const databaseConfig = (): TypeOrmModuleOptions => ({
  type: 'postgres',
  host: process.env.DATABASE_HOST || 'localhost',
  port: parseInt(process.env.DATABASE_PORT, 10) || 5432,
  username: process.env.DATABASE_USERNAME || 'cms',
  password: process.env.DATABASE_PASSWORD || 'cms_password',
  database: process.env.DATABASE_NAME || 'cms_dev',
  entities: [__dirname + '/../**/*.entity{.ts,.js}'],
  migrations: [__dirname + '/../database/migrations/*{.ts,.js}'],
  synchronize: process.env.NODE_ENV !== 'production',
  logging: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : false,
  ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: false } : false,
});
```

Create `src/config/typeorm.config.ts`:

```typescript
import { DataSource } from 'typeorm';
import { config } from 'dotenv';

config();

export default new DataSource({
  type: 'postgres',
  host: process.env.DATABASE_HOST || 'localhost',
  port: parseInt(process.env.DATABASE_PORT, 10) || 5432,
  username: process.env.DATABASE_USERNAME || 'cms',
  password: process.env.DATABASE_PASSWORD || 'cms_password',
  database: process.env.DATABASE_NAME || 'cms_dev',
  entities: [__dirname + '/../**/*.entity{.ts,.js}'],
  migrations: [__dirname + '/../database/migrations/*{.ts,.js}'],
  synchronize: false,
});
```

**Step 5: Create Docker Compose for local development**

Create `docker-compose.yml`:

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:17-alpine
    container_name: cms-postgres
    environment:
      POSTGRES_DB: cms_dev
      POSTGRES_USER: cms
      POSTGRES_PASSWORD: cms_password
    ports:
      - '5432:5432'
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ['CMD-SHELL', 'pg_isready -U cms']
      interval: 10s
      timeout: 5s
      retries: 5

  redis:
    image: redis:7.4-alpine
    container_name: cms-redis
    ports:
      - '6379:6379'
    healthcheck:
      test: ['CMD', 'redis-cli', 'ping']
      interval: 10s
      timeout: 5s
      retries: 5

  rabbitmq:
    image: rabbitmq:3.13-management-alpine
    container_name: cms-rabbitmq
    ports:
      - '5672:5672'
      - '15672:15672'
    environment:
      RABBITMQ_DEFAULT_USER: guest
      RABBITMQ_DEFAULT_PASS: guest
    healthcheck:
      test: ['CMD', 'rabbitmq-diagnostics', 'ping']
      interval: 30s
      timeout: 10s
      retries: 5

  elasticsearch:
    image: elasticsearch:8.15.0
    container_name: cms-elasticsearch
    environment:
      - discovery.type=single-node
      - xpack.security.enabled=false
      - 'ES_JAVA_OPTS=-Xms512m -Xmx512m'
    ports:
      - '9200:9200'
    volumes:
      - es_data:/usr/share/elasticsearch/data
    healthcheck:
      test: ['CMD-SHELL', 'curl -f http://localhost:9200/_cluster/health || exit 1']
      interval: 30s
      timeout: 10s
      retries: 5

volumes:
  postgres_data:
  es_data:
```

**Step 6: Integrate TypeORM into app**

Update `src/app.module.ts`:

```typescript
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LoggerModule } from './common/logger/logger.module';
import { databaseConfig } from './config/database.config';

@Module({
  imports: [LoggerModule, TypeOrmModule.forRoot(databaseConfig())],
  controllers: [],
  providers: [],
})
export class AppModule {}
```

**Step 7: Run test to verify it passes**

Run:

```bash
npm test -- database.config.spec.ts
```

Expected: PASS

**Step 8: Start Docker services and test connection**

Run:

```bash
docker-compose up -d postgres redis
docker-compose logs -f postgres
```

Wait for: "database system is ready to accept connections"
Press Ctrl+C

Run:

```bash
npm run start:dev
```

Expected: Application starts without database connection errors
Press Ctrl+C to stop.

**Step 9: Commit**

Run:

```bash
git add .
git commit -m "feat: setup TypeORM with PostgreSQL

- TypeORM v0.3 with PostgreSQL driver
- Database configuration from env variables
- Docker Compose for local development
- PostgreSQL, Redis, RabbitMQ, Elasticsearch services
- Auto-entity discovery and migration support"
```

---

### Task 4: Create User Entity and Module

**Files:**

- Create: `src/modules/users/entities/user.entity.ts`
- Create: `src/modules/users/users.module.ts`
- Create: `src/modules/users/users.service.ts`
- Create: `src/modules/users/users.service.spec.ts`
- Create: `src/modules/users/dto/create-user.dto.ts`
- Create: `src/modules/users/dto/update-user.dto.ts`
- Create: `src/common/constants/roles.enum.ts`
- Modify: `src/app.module.ts`

**Step 1: Write user entity test**

Create `src/modules/users/entities/user.entity.spec.ts`:

```typescript
import { User } from './user.entity';
import { Role } from '../../../common/constants/roles.enum';

describe('User Entity', () => {
  it('should create a user instance', () => {
    const user = new User();
    user.email = 'test@example.com';
    user.firstName = 'John';
    user.lastName = 'Doe';
    user.role = Role.EDITOR;

    expect(user.email).toBe('test@example.com');
    expect(user.firstName).toBe('John');
    expect(user.role).toBe(Role.EDITOR);
  });

  it('should default isActive to true', () => {
    const user = new User();
    expect(user.isActive).toBe(true);
  });
});
```

**Step 2: Run test to verify it fails**

Run:

```bash
npm test -- user.entity.spec.ts
```

Expected: FAIL (entity not found)

**Step 3: Create roles enum**

Create `src/common/constants/roles.enum.ts`:

```typescript
export enum Role {
  ADMIN = 'ADMIN',
  EDITOR = 'EDITOR',
  VIEWER = 'VIEWER',
}
```

**Step 4: Create user entity**

Create `src/modules/users/entities/user.entity.ts`:

```typescript
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  BeforeInsert,
} from 'typeorm';
import { Exclude } from 'class-transformer';
import { Role } from '../../../common/constants/roles.enum';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true, length: 255 })
  email: string;

  @Column({ name: 'password_hash', length: 255 })
  @Exclude()
  passwordHash: string;

  @Column({ name: 'first_name', length: 100 })
  firstName: string;

  @Column({ name: 'last_name', length: 100 })
  lastName: string;

  @Column({
    type: 'enum',
    enum: Role,
    default: Role.VIEWER,
  })
  role: Role;

  @Column({ name: 'is_active', default: true })
  isActive: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @BeforeInsert()
  emailToLowerCase() {
    this.email = this.email.toLowerCase();
  }
}
```

**Step 5: Create DTOs**

Create `src/modules/users/dto/create-user.dto.ts`:

```typescript
import { IsEmail, IsEnum, IsNotEmpty, IsString, MinLength } from 'class-validator';
import { Role } from '../../../common/constants/roles.enum';

export class CreateUserDto {
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsString()
  @MinLength(8)
  @IsNotEmpty()
  password: string;

  @IsString()
  @IsNotEmpty()
  firstName: string;

  @IsString()
  @IsNotEmpty()
  lastName: string;

  @IsEnum(Role)
  role: Role;
}
```

Create `src/modules/users/dto/update-user.dto.ts`:

```typescript
import { PartialType } from '@nestjs/mapped-types';
import { CreateUserDto } from './create-user.dto';
import { IsBoolean, IsOptional } from 'class-validator';

export class UpdateUserDto extends PartialType(CreateUserDto) {
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}
```

**Step 6: Run test to verify it passes**

Run:

```bash
npm test -- user.entity.spec.ts
```

Expected: PASS

**Step 7: Write users service test**

Create `src/modules/users/users.service.spec.ts`:

```typescript
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UsersService } from './users.service';
import { User } from './entities/user.entity';
import { Role } from '../../common/constants/roles.enum';

describe('UsersService', () => {
  let service: UsersService;
  let repository: Repository<User>;

  const mockRepository = {
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: getRepositoryToken(User),
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
    repository = module.get<Repository<User>>(getRepositoryToken(User));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findByEmail', () => {
    it('should find a user by email', async () => {
      const user = { id: '1', email: 'test@example.com', role: Role.EDITOR };
      mockRepository.findOne.mockResolvedValue(user);

      const result = await service.findByEmail('test@example.com');
      expect(result).toEqual(user);
      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { email: 'test@example.com' },
      });
    });
  });
});
```

**Step 8: Run test to verify it fails**

Run:

```bash
npm test -- users.service.spec.ts
```

Expected: FAIL (service not found)

**Step 9: Create users service**

Create `src/modules/users/users.service.ts`:

```typescript
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<User> {
    const passwordHash = await bcrypt.hash(createUserDto.password, 10);
    const user = this.usersRepository.create({
      ...createUserDto,
      passwordHash,
    });
    return this.usersRepository.save(user);
  }

  async findAll(): Promise<User[]> {
    return this.usersRepository.find();
  }

  async findOne(id: string): Promise<User> {
    const user = await this.usersRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }
    return user;
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.usersRepository.findOne({ where: { email } });
  }

  async update(id: string, updateUserDto: UpdateUserDto): Promise<User> {
    await this.findOne(id); // Verify user exists

    const updateData: any = { ...updateUserDto };
    if (updateUserDto.password) {
      updateData.passwordHash = await bcrypt.hash(updateUserDto.password, 10);
      delete updateData.password;
    }

    await this.usersRepository.update(id, updateData);
    return this.findOne(id);
  }

  async remove(id: string): Promise<void> {
    const user = await this.findOne(id);
    await this.usersRepository.remove(user);
  }
}
```

**Step 10: Install bcrypt**

Run:

```bash
npm install bcrypt@^5.1.1
npm install -D @types/bcrypt@^5.0.2
```

Expected: Dependencies installed

**Step 11: Create users module**

Create `src/modules/users/users.module.ts`:

```typescript
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersService } from './users.service';
import { User } from './entities/user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([User])],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}
```

**Step 12: Import users module into app**

Update `src/app.module.ts`:

```typescript
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LoggerModule } from './common/logger/logger.module';
import { UsersModule } from './modules/users/users.module';
import { databaseConfig } from './config/database.config';

@Module({
  imports: [LoggerModule, TypeOrmModule.forRoot(databaseConfig()), UsersModule],
  controllers: [],
  providers: [],
})
export class AppModule {}
```

**Step 13: Run test to verify it passes**

Run:

```bash
npm test -- users.service.spec.ts
```

Expected: PASS

**Step 14: Test database integration**

Run:

```bash
docker-compose up -d
npm run start:dev
```

Expected: Application starts, users table created in database
Press Ctrl+C to stop.

**Step 15: Commit**

Run:

```bash
git add .
git commit -m "feat: create user entity and service

- User entity with UUID, email, password, role (ADMIN/EDITOR/VIEWER)
- TypeORM entity with proper column mappings
- Users service with CRUD operations
- Password hashing with bcrypt (10 rounds)
- Role-based enum for type safety
- DTOs for create and update operations
- Unit tests for entity and service"
```

---

## Phase 2: Authentication & Authorization

### Task 5: Implement JWT Authentication

**Files:**

- Create: `src/modules/auth/auth.module.ts`
- Create: `src/modules/auth/auth.service.ts`
- Create: `src/modules/auth/auth.service.spec.ts`
- Create: `src/modules/auth/auth.controller.ts`
- Create: `src/modules/auth/strategies/jwt.strategy.ts`
- Create: `src/modules/auth/guards/jwt-auth.guard.ts`
- Create: `src/modules/auth/dto/login.dto.ts`
- Create: `src/modules/auth/dto/auth-response.dto.ts`
- Modify: `src/app.module.ts`

**Step 1: Install JWT dependencies**

Run:

```bash
npm install @nestjs/jwt@^10.2.0 @nestjs/passport@^10.0.3 passport@^0.7.0 passport-jwt@^4.0.1
npm install -D @types/passport-jwt@^4.0.1
```

Expected: Dependencies installed

**Step 2: Write auth service test**

Create `src/modules/auth/auth.service.spec.ts`:

```typescript
import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
import { Role } from '../../common/constants/roles.enum';
import * as bcrypt from 'bcrypt';

jest.mock('bcrypt');

describe('AuthService', () => {
  let service: AuthService;
  let usersService: UsersService;
  let jwtService: JwtService;

  const mockUsersService = {
    findByEmail: jest.fn(),
    create: jest.fn(),
  };

  const mockJwtService = {
    sign: jest.fn(),
    signAsync: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersService, useValue: mockUsersService },
        { provide: JwtService, useValue: mockJwtService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    usersService = module.get<UsersService>(UsersService);
    jwtService = module.get<JwtService>(JwtService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('validateUser', () => {
    it('should return user without password on valid credentials', async () => {
      const user = {
        id: '1',
        email: 'test@example.com',
        passwordHash: 'hashed_password',
        role: Role.EDITOR,
      };

      mockUsersService.findByEmail.mockResolvedValue(user);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);

      const result = await service.validateUser('test@example.com', 'password123');

      expect(result).toBeDefined();
      expect(result.passwordHash).toBeUndefined();
    });

    it('should throw UnauthorizedException on invalid password', async () => {
      const user = {
        id: '1',
        email: 'test@example.com',
        passwordHash: 'hashed_password',
        role: Role.EDITOR,
      };

      mockUsersService.findByEmail.mockResolvedValue(user);
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      await expect(service.validateUser('test@example.com', 'wrong_password')).rejects.toThrow(
        UnauthorizedException,
      );
    });
  });

  describe('login', () => {
    it('should return access and refresh tokens', async () => {
      const user = { id: '1', email: 'test@example.com', role: Role.EDITOR };
      mockJwtService.signAsync.mockResolvedValue('mock_token');

      const result = await service.login(user as any);

      expect(result).toHaveProperty('accessToken');
      expect(result).toHaveProperty('refreshToken');
      expect(result).toHaveProperty('user');
    });
  });
});
```

**Step 3: Run test to verify it fails**

Run:

```bash
npm test -- auth.service.spec.ts
```

Expected: FAIL (service not found)

**Step 4: Create DTOs**

Create `src/modules/auth/dto/login.dto.ts`:

```typescript
import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class LoginDto {
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsString()
  @IsNotEmpty()
  password: string;
}
```

Create `src/modules/auth/dto/auth-response.dto.ts`:

```typescript
import { User } from '../../users/entities/user.entity';

export class AuthResponseDto {
  accessToken: string;
  refreshToken: string;
  user: Partial<User>;
}
```

**Step 5: Create auth service**

Create `src/modules/auth/auth.service.ts`:

```typescript
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { User } from '../users/entities/user.entity';
import * as bcrypt from 'bcrypt';
import { AuthResponseDto } from './dto/auth-response.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  async validateUser(email: string, password: string): Promise<User> {
    const user = await this.usersService.findByEmail(email);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (!user.isActive) {
      throw new UnauthorizedException('User account is disabled');
    }

    return user;
  }

  async login(user: User): Promise<AuthResponseDto> {
    const payload = { sub: user.id, email: user.email, role: user.role };

    const accessToken = await this.jwtService.signAsync(payload, {
      expiresIn: process.env.JWT_EXPIRES_IN || '15m',
    });

    const refreshToken = await this.jwtService.signAsync(payload, {
      secret: process.env.JWT_REFRESH_SECRET,
      expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
    });

    const { passwordHash, ...userWithoutPassword } = user;

    return {
      accessToken,
      refreshToken,
      user: userWithoutPassword,
    };
  }

  async validateToken(token: string): Promise<any> {
    try {
      return await this.jwtService.verifyAsync(token);
    } catch (error) {
      throw new UnauthorizedException('Invalid token');
    }
  }
}
```

**Step 6: Create JWT strategy**

Create `src/modules/auth/strategies/jwt.strategy.ts`:

```typescript
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { UsersService } from '../../users/users.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly usersService: UsersService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET,
    });
  }

  async validate(payload: any) {
    const user = await this.usersService.findOne(payload.sub);
    if (!user || !user.isActive) {
      throw new UnauthorizedException();
    }
    return user;
  }
}
```

**Step 7: Create JWT auth guard**

Create `src/modules/auth/guards/jwt-auth.guard.ts`:

```typescript
import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}
```

**Step 8: Create auth controller**

Create `src/modules/auth/auth.controller.ts`:

```typescript
import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { AuthResponseDto } from './dto/auth-response.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() loginDto: LoginDto): Promise<AuthResponseDto> {
    const user = await this.authService.validateUser(loginDto.email, loginDto.password);
    return this.authService.login(user);
  }
}
```

**Step 9: Create auth module**

Create `src/modules/auth/auth.module.ts`:

```typescript
import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { JwtStrategy } from './strategies/jwt.strategy';
import { UsersModule } from '../users/users.module';

@Module({
  imports: [
    UsersModule,
    PassportModule,
    JwtModule.register({
      secret: process.env.JWT_SECRET,
      signOptions: { expiresIn: process.env.JWT_EXPIRES_IN || '15m' },
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy],
  exports: [AuthService],
})
export class AuthModule {}
```

**Step 10: Import auth module into app**

Update `src/app.module.ts`:

```typescript
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LoggerModule } from './common/logger/logger.module';
import { UsersModule } from './modules/users/users.module';
import { AuthModule } from './modules/auth/auth.module';
import { databaseConfig } from './config/database.config';

@Module({
  imports: [LoggerModule, TypeOrmModule.forRoot(databaseConfig()), UsersModule, AuthModule],
  controllers: [],
  providers: [],
})
export class AppModule {}
```

**Step 11: Run test to verify it passes**

Run:

```bash
npm test -- auth.service.spec.ts
```

Expected: PASS

**Step 12: Add validation pipe globally**

Update `src/main.ts`:

```typescript
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import { Logger } from 'nestjs-pino';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });
  app.useLogger(app.get(Logger));
  app.setGlobalPrefix('api/v1');

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  await app.listen(3000);

  const logger = app.get(Logger);
  logger.log(`Application is running on: ${await app.getUrl()}`);
}
bootstrap();
```

Install validation dependencies:

```bash
npm install class-validator@^0.14.0 class-transformer@^0.5.1
```

**Step 13: Test authentication endpoint**

Create `.env` file from `.env.example`:

```bash
cp .env.example .env
```

Start application:

```bash
docker-compose up -d
npm run start:dev
```

Expected: Application starts successfully

**Step 14: Commit**

Run:

```bash
git add .
git commit -m "feat: implement JWT authentication

- JWT-based auth with access and refresh tokens
- Access token: 15min expiry
- Refresh token: 7 days expiry
- Passport JWT strategy for validation
- Login endpoint POST /api/v1/auth/login
- Password validation with bcrypt
- Global validation pipe for DTOs
- JwtAuthGuard for protected routes"
```

---

### Task 6: Implement Role-Based Access Control (RBAC)

**Files:**

- Create: `src/modules/auth/guards/roles.guard.ts`
- Create: `src/modules/auth/decorators/roles.decorator.ts`
- Create: `src/modules/auth/decorators/current-user.decorator.ts`
- Create: `src/modules/users/users.controller.ts`
- Modify: `src/modules/users/users.module.ts`
- Modify: `src/app.module.ts`

**Step 1: Write roles guard test**

Create `src/modules/auth/guards/roles.guard.spec.ts`:

```typescript
import { Reflector } from '@nestjs/core';
import { ExecutionContext } from '@nestjs/common';
import { RolesGuard } from './roles.guard';
import { Role } from '../../../common/constants/roles.enum';

describe('RolesGuard', () => {
  let guard: RolesGuard;
  let reflector: Reflector;

  beforeEach(() => {
    reflector = new Reflector();
    guard = new RolesGuard(reflector);
  });

  it('should be defined', () => {
    expect(guard).toBeDefined();
  });

  it('should allow access when no roles are required', () => {
    jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(undefined);

    const context = createMockExecutionContext({ role: Role.VIEWER });
    const result = guard.canActivate(context);

    expect(result).toBe(true);
  });

  it('should allow access when user has required role', () => {
    jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue([Role.ADMIN]);

    const context = createMockExecutionContext({ role: Role.ADMIN });
    const result = guard.canActivate(context);

    expect(result).toBe(true);
  });

  it('should deny access when user lacks required role', () => {
    jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue([Role.ADMIN]);

    const context = createMockExecutionContext({ role: Role.VIEWER });
    const result = guard.canActivate(context);

    expect(result).toBe(false);
  });

  function createMockExecutionContext(user: any): ExecutionContext {
    return {
      switchToHttp: () => ({
        getRequest: () => ({ user }),
      }),
      getHandler: () => ({}),
      getClass: () => ({}),
    } as ExecutionContext;
  }
});
```

**Step 2: Run test to verify it fails**

Run:

```bash
npm test -- roles.guard.spec.ts
```

Expected: FAIL (guard not found)

**Step 3: Create roles decorator**

Create `src/modules/auth/decorators/roles.decorator.ts`:

```typescript
import { SetMetadata } from '@nestjs/common';
import { Role } from '../../../common/constants/roles.enum';

export const ROLES_KEY = 'roles';
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);
```

**Step 4: Create current user decorator**

Create `src/modules/auth/decorators/current-user.decorator.ts`:

```typescript
import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { User } from '../../users/entities/user.entity';

export const CurrentUser = createParamDecorator(
  (data: keyof User | undefined, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    const user = request.user;
    return data ? user?.[data] : user;
  },
);
```

**Step 5: Create roles guard**

Create `src/modules/auth/guards/roles.guard.ts`:

```typescript
import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Role } from '../../../common/constants/roles.enum';
import { ROLES_KEY } from '../decorators/roles.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredRoles) {
      return true;
    }

    const { user } = context.switchToHttp().getRequest();
    return requiredRoles.some((role) => user.role === role);
  }
}
```

**Step 6: Run test to verify it passes**

Run:

```bash
npm test -- roles.guard.spec.ts
```

Expected: PASS

**Step 7: Create users controller with RBAC**

Create `src/modules/users/users.controller.ts`:

```typescript
import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  ForbiddenException,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Role } from '../../common/constants/roles.enum';
import { User } from './entities/user.entity';

@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @Roles(Role.ADMIN)
  create(@Body() createUserDto: CreateUserDto) {
    return this.usersService.create(createUserDto);
  }

  @Get()
  @Roles(Role.ADMIN)
  findAll() {
    return this.usersService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string, @CurrentUser() currentUser: User) {
    // Users can view their own profile, admins can view any profile
    if (currentUser.role !== Role.ADMIN && currentUser.id !== id) {
      throw new ForbiddenException('You can only view your own profile');
    }
    return this.usersService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateUserDto: UpdateUserDto,
    @CurrentUser() currentUser: User,
  ) {
    // Users can update their own profile (except role), admins can update any profile
    if (currentUser.role !== Role.ADMIN && currentUser.id !== id) {
      throw new ForbiddenException('You can only update your own profile');
    }

    // Only admins can change roles
    if (updateUserDto.role && currentUser.role !== Role.ADMIN) {
      throw new ForbiddenException('Only admins can change user roles');
    }

    return this.usersService.update(id, updateUserDto);
  }

  @Delete(':id')
  @Roles(Role.ADMIN)
  remove(@Param('id') id: string) {
    return this.usersService.remove(id);
  }

  @Patch(':id/role')
  @Roles(Role.ADMIN)
  async changeRole(@Param('id') id: string, @Body('role') role: Role) {
    return this.usersService.update(id, { role });
  }
}
```

**Step 8: Update users module to export controller**

Update `src/modules/users/users.module.ts`:

```typescript
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { User } from './entities/user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([User])],
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}
```

**Step 9: Test RBAC with API**

Start application:

```bash
npm run start:dev
```

Expected: Application starts successfully

**Step 10: Commit**

Run:

```bash
git add .
git commit -m "feat: implement role-based access control (RBAC)

- RolesGuard for checking user roles
- @Roles() decorator for endpoint protection
- @CurrentUser() decorator to access request user
- Users controller with RBAC permissions:
  - Admins: full access to all users
  - Editors/Viewers: can view/update own profile only
- Role change restricted to admins only
- Resource-level authorization for user profiles"
```

---

_Due to length constraints, I'll provide the executive summary of remaining tasks. Each task follows the same TDD pattern: write test → run test (fail) → implement → run test (pass) → commit._

## Remaining Tasks Summary

### Phase 2 (Continued): Core CMS

**Task 7: Content Entity & Versioning** - Create content entity with JSONB metadata, content-versions for immutable history, content service with CRUD operations

**Task 8: Workflow State Machine** - Implement workflow service with allowed transitions, state validation, transition logging, event emission

**Task 9: Media Module with RustFS** - Create RustFS client, media entity, upload/download endpoints, streaming for large files

### Phase 3: External Services

**Task 10: Redis Integration** - Setup Redis module, caching service (cache-aside pattern), rate limiting, refresh token storage

**Task 11: RabbitMQ Setup** - Configure exchanges/queues, message producers, background job consumers (email, indexing)

**Task 12: Elasticsearch Integration** - Setup Elasticsearch client, indexing service, search endpoint, full-text search on published content

**Task 13: Notifications Service** - Email templates, notification service, job consumers, integration with SMTP/SendGrid/SES

### Phase 4: DevOps & Testing

**Task 14: Global Exception Filters** - Create custom exceptions, global exception filter, error response standardization

**Task 15: Health Checks** - Implement /health and /health/ready endpoints, database/Redis/RabbitMQ health indicators

**Task 16: Integration Tests** - Setup test database, integration test suite for workflow, versioning, auth

**Task 17: E2E Tests** - Complete user journey tests, authentication flow, content publishing workflow

**Task 18: Docker Production Build** - Multi-stage Dockerfile, docker-compose for all services, environment configuration

**Task 19: Kubernetes Manifests** - Deployments, services, configmaps, secrets, persistent volumes, ingress

**Task 20: CI/CD Pipeline** - GitHub Actions workflow, automated testing, Docker build/push, k8s deployment

---

## Execution Notes

- Each task is designed for 30-60 minutes of focused work
- Follow TDD strictly: test first, then implementation
- Commit after each passing test
- Run `npm run start:dev` periodically to verify integration
- Use `docker-compose` for local development dependencies
- Reference design doc at `docs/plans/2026-02-16-nestjs-cms-backend-design.md`

## Success Criteria

✅ All tests passing (unit + integration + e2e)
✅ Test coverage >75%
✅ Application runs in Docker
✅ Kubernetes manifests deploy successfully
✅ CI/CD pipeline executes end-to-end
✅ All API endpoints functional
✅ Workflow transitions work correctly
✅ File upload/download via RustFS operational
✅ Search returns relevant results
✅ Background jobs process asynchronously

---

**Plan saved. Ready for implementation.**
