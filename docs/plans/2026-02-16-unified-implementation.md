# NestJS CMS Unified Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build production-ready CMS with workflow-based publishing, implementing all 33 REST API endpoints backed by PostgreSQL database schema with 5 tables, complete with JWT auth, RustFS file storage, Elasticsearch search, and full observability.

**Architecture:** Clean modular NestJS monolith. TypeORM entities matching DBML schema, REST controllers implementing OpenAPI spec, background jobs via RabbitMQ, Redis caching, Docker/K8s deployment.

**Tech Stack:** NestJS 11, TypeORM, PostgreSQL 17, Redis 7.4, RabbitMQ 3.13, Elasticsearch 8.15, Pino, Jest, Docker, Kubernetes, Node.js 24 LTS

---

## Phase 1: Foundation & Project Setup

### Task 1: Initialize NestJS Project with TypeScript

**Files:**

- Create: `package.json`
- Create: `tsconfig.json`
- Create: `nest-cli.json`
- Create: `.nvmrc`
- Create: `.gitignore`
- Create: `.env.example`

**Step 1: Verify Node.js version**

Run:

```bash
node --version
```

Expected: `v24.x.x` (LTS)

**Step 2: Initialize npm project**

Run:

```bash
npm init -y
```

Expected: `package.json` created

**Step 3: Install NestJS core dependencies**

Run:

```bash
npm install @nestjs/common@^11.1.0 @nestjs/core@^11.1.0 @nestjs/platform-express@^11.1.0 reflect-metadata@^0.2.2 rxjs@^7.8.1
```

Expected: Dependencies installed

**Step 4: Install development dependencies**

Run:

```bash
npm install -D @nestjs/cli@^11.0.0 @nestjs/schematics@^11.0.0 @nestjs/testing@^11.1.0 @types/express@^5.0.0 @types/node@^25.0.0 typescript@^5.9.0 ts-node@^10.9.2
```

Expected: Dev dependencies installed

**Step 5: Create TypeScript configuration**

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

**Step 6: Create NestJS CLI configuration**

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

**Step 7: Create Node version file**

Create `.nvmrc`:

```
24
```

**Step 8: Create gitignore**

Create `.gitignore`:

```
# Dependencies
node_modules/
package-lock.json

# Build output
dist/
build/

# Environment
.env
.env.local
.env.*.local

# IDE
.vscode/
.idea/
*.swp
*.swo
*~

# Logs
logs/
*.log
npm-debug.log*

# OS
.DS_Store
Thumbs.db

# Test coverage
coverage/
.nyc_output/

# Temp
*.tmp
.cache/
```

**Step 9: Commit**

Run:

```bash
git add package.json tsconfig.json nest-cli.json .nvmrc .gitignore
git commit -m "feat(init): initialize NestJS project with TypeScript config

- Add NestJS 11.x core dependencies
- Configure TypeScript with strict mode
- Setup NestJS CLI configuration
- Lock Node.js version to v24 LTS"
```

---

### Task 2: Setup Linting and Code Quality (Husky + ESLint + Prettier)

**Files:**

- Create: `.eslintrc.js`
- Create: `.prettierrc`
- Create: `.prettierignore`
- Create: `.husky/pre-commit`
- Modify: `package.json`

**Step 1: Install ESLint and Prettier**

Run:

```bash
npm install -D @typescript-eslint/eslint-plugin@^8.0.0 @typescript-eslint/parser@^8.0.0 eslint@^9.0.0 eslint-config-prettier@^10.0.0 eslint-plugin-prettier@^5.2.0 prettier@^3.3.0
```

Expected: Linting packages installed

**Step 2: Create ESLint configuration**

Create `.eslintrc.js`:

```javascript
module.exports = {
  parser: '@typescript-eslint/parser',
  parserOptions: {
    project: 'tsconfig.json',
    tsconfigRootDir: __dirname,
    sourceType: 'module',
  },
  plugins: ['@typescript-eslint/eslint-plugin'],
  extends: ['plugin:@typescript-eslint/recommended', 'plugin:prettier/recommended'],
  root: true,
  env: {
    node: true,
    jest: true,
  },
  ignorePatterns: ['.eslintrc.js'],
  rules: {
    '@typescript-eslint/interface-name-prefix': 'off',
    '@typescript-eslint/explicit-function-return-type': 'off',
    '@typescript-eslint/explicit-module-boundary-types': 'off',
    '@typescript-eslint/no-explicit-any': 'error',
  },
};
```

**Step 3: Create Prettier configuration**

Create `.prettierrc`:

```json
{
  "singleQuote": true,
  "trailingComma": "all",
  "printWidth": 100,
  "tabWidth": 2,
  "semi": true
}
```

Create `.prettierignore`:

```
dist
coverage
node_modules
*.log
.env
```

**Step 4: Install Husky and lint-staged**

Run:

```bash
npm install -D husky@^10.0.0 lint-staged@^16.0.0
```

Expected: Husky installed

**Step 5: Initialize Husky**

Run:

```bash
npx husky init
```

Expected: `.husky/` directory created

**Step 6: Create pre-commit hook**

Create `.husky/pre-commit`:

```bash
#!/usr/bin/env sh
. "$(dirname -- "$0")/_/husky.sh"

npx lint-staged
```

Run:

```bash
chmod +x .husky/pre-commit
```

**Step 7: Add lint-staged config to package.json**

Update `package.json` scripts and add lint-staged:

```json
{
  "scripts": {
    "lint": "eslint \"{src,apps,libs,test}/**/*.ts\" --fix",
    "format": "prettier --write \"src/**/*.ts\" \"test/**/*.ts\""
  },
  "lint-staged": {
    "*.ts": ["eslint --fix", "prettier --write"]
  }
}
```

**Step 8: Run lint to verify**

Run:

```bash
npm run lint
```

Expected: No errors (no files yet)

**Step 9: Commit**

Run:

```bash
git add .eslintrc.js .prettierrc .prettierignore .husky/ package.json
git commit -m "feat(quality): setup ESLint, Prettier, and Husky pre-commit hooks

- Configure TypeScript ESLint with strict rules
- Add Prettier for consistent code formatting
- Setup Husky pre-commit hook with lint-staged
- Enforce code quality on every commit"
```

---

### Task 3: Setup Main Application Files

**Files:**

- Create: `src/main.ts`
- Create: `src/app.module.ts`
- Create: `src/app.controller.ts`
- Create: `src/app.service.ts`

**Step 1: Create main bootstrap file**

Create `src/main.ts`:

```typescript
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix('api/v1');

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  await app.listen(3000);
  console.log(`Application is running on: http://localhost:3000/api/v1`);
}

bootstrap();
```

**Step 2: Create root module**

Create `src/app.module.ts`:

```typescript
import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';

@Module({
  imports: [],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
```

**Step 3: Create root controller**

Create `src/app.controller.ts`:

```typescript
import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }
}
```

**Step 4: Create root service**

Create `src/app.service.ts`:

```typescript
import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHello(): string {
    return 'NestJS CMS API is running!';
  }
}
```

**Step 5: Add build and start scripts to package.json**

Update `package.json`:

```json
{
  "scripts": {
    "build": "nest build",
    "start": "nest start",
    "start:dev": "nest start --watch",
    "start:debug": "nest start --debug --watch",
    "start:prod": "node dist/main"
  }
}
```

**Step 6: Build the project**

Run:

```bash
npm run build
```

Expected: Compiled to `dist/` directory

**Step 7: Start dev server**

Run:

```bash
npm run start:dev
```

Expected: Server running on port 3000

**Step 8: Test root endpoint**

Run (in new terminal):

```bash
curl http://localhost:3000/api/v1
```

Expected: `NestJS CMS API is running!`

**Step 9: Stop dev server and commit**

Run:

```bash
git add src/
git commit -m "feat(app): create main application bootstrap and root module

- Setup main.ts with global validation pipe
- Configure global API prefix /api/v1
- Create root module, controller, and service
- Add npm scripts for build and start"
```

---

## Phase 2: Database Configuration & Entities

### Task 4: Configure TypeORM with PostgreSQL

**Files:**

- Create: `src/config/database.config.ts`
- Create: `src/config/data-source.ts`
- Create: `.env.example`
- Create: `.env`
- Modify: `src/app.module.ts`
- Modify: `package.json`

**Step 1: Install TypeORM and PostgreSQL dependencies**

Run:

```bash
npm install @nestjs/typeorm@^10.0.0 typeorm@^0.3.20 pg@^8.13.1
npm install -D @nestjs/config@^3.3.0
```

Expected: TypeORM installed

**Step 2: Create environment template**

Create `.env.example`:

```
# Database
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USERNAME=cms
DATABASE_PASSWORD=cms_password
DATABASE_NAME=cms_dev

# Application
NODE_ENV=development
PORT=3000

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=15m
JWT_REFRESH_SECRET=your-super-secret-refresh-key
JWT_REFRESH_EXPIRES_IN=7d

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# RabbitMQ
RABBITMQ_URL=amqp://guest:guest@localhost:5672

# RustFS
RUSTFS_API_URL=http://localhost:8080
RUSTFS_API_KEY=your-rustfs-api-key

# Elasticsearch
ELASTICSEARCH_NODE=http://localhost:9200
```

**Step 3: Create local environment file**

Run:

```bash
cp .env.example .env
```

Expected: `.env` created

**Step 4: Create database configuration**

Create `src/config/database.config.ts`:

```typescript
import { registerAs } from '@nestjs/config';
import { DataSource, DataSourceOptions } from 'typeorm';

export const databaseConfig = registerAs(
  'database',
  (): DataSourceOptions => ({
    type: 'postgres',
    host: process.env.DATABASE_HOST || 'localhost',
    port: parseInt(process.env.DATABASE_PORT || '5432', 10),
    username: process.env.DATABASE_USERNAME || 'cms',
    password: process.env.DATABASE_PASSWORD || 'cms_password',
    database: process.env.DATABASE_NAME || 'cms_dev',
    entities: [__dirname + '/../**/*.entity{.ts,.js}'],
    migrations: [__dirname + '/../database/migrations/*{.ts,.js}'],
    synchronize: false,
    logging: process.env.NODE_ENV === 'development',
  }),
);

export const dataSource = new DataSource(databaseConfig() as DataSourceOptions);
```

**Step 5: Create TypeORM CLI data source**

Create `src/config/data-source.ts`:

```typescript
import { DataSource } from 'typeorm';
import { config } from 'dotenv';

config();

export default new DataSource({
  type: 'postgres',
  host: process.env.DATABASE_HOST || 'localhost',
  port: parseInt(process.env.DATABASE_PORT || '5432', 10),
  username: process.env.DATABASE_USERNAME || 'cms',
  password: process.env.DATABASE_PASSWORD || 'cms_password',
  database: process.env.DATABASE_NAME || 'cms_dev',
  entities: ['src/**/*.entity.ts'],
  migrations: ['src/database/migrations/*.ts'],
  synchronize: false,
});
```

**Step 6: Update app.module with TypeORM**

Update `src/app.module.ts`:

```typescript
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { databaseConfig } from './config/database.config';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [databaseConfig],
    }),
    TypeOrmModule.forRootAsync({
      useFactory: databaseConfig,
    }),
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
```

**Step 7: Add TypeORM CLI scripts**

Update `package.json`:

```json
{
  "scripts": {
    "typeorm": "typeorm-ts-node-commonjs",
    "migration:generate": "npm run typeorm -- migration:generate -d src/config/data-source.ts",
    "migration:run": "npm run typeorm -- migration:run -d src/config/data-source.ts",
    "migration:revert": "npm run typeorm -- migration:revert -d src/config/data-source.ts"
  }
}
```

**Step 8: Commit**

Run:

```bash
git add src/config/ .env.example package.json
git commit -m "feat(database): configure TypeORM with PostgreSQL connection

- Add TypeORM and pg dependencies
- Create database configuration with environment variables
- Setup TypeORM CLI data source for migrations
- Configure ConfigModule for global environment access"
```

---

### Task 5: Create Database Enums

**Files:**

- Create: `src/common/constants/role.enum.ts`
- Create: `src/common/constants/content-status.enum.ts`
- Create: `src/common/constants/index.ts`

**Step 1: Create role enum**

Create `src/common/constants/role.enum.ts`:

```typescript
export enum Role {
  ADMIN = 'ADMIN',
  EDITOR = 'EDITOR',
  VIEWER = 'VIEWER',
}
```

**Step 2: Create content status enum**

Create `src/common/constants/content-status.enum.ts`:

```typescript
export enum ContentStatus {
  DRAFT = 'DRAFT',
  IN_REVIEW = 'IN_REVIEW',
  APPROVED = 'APPROVED',
  SCHEDULED = 'SCHEDULED',
  PUBLISHED = 'PUBLISHED',
}
```

**Step 3: Create barrel export**

Create `src/common/constants/index.ts`:

```typescript
export { Role } from './role.enum';
export { ContentStatus } from './content-status.enum';
```

**Step 4: Commit**

Run:

```bash
git add src/common/constants/
git commit -m "feat(schema): add enums for Role and ContentStatus

- Add Role enum: ADMIN, EDITOR, VIEWER
- Add ContentStatus enum: DRAFT, IN_REVIEW, APPROVED, SCHEDULED, PUBLISHED
- Matches DBML schema specification"
```

---

### Task 6: Create User Entity (Verify/Update Existing)

**Files:**

- Create: `src/modules/users/entities/user.entity.ts`
- Create: `src/modules/users/users.module.ts`

**Step 1: Create user entity matching DBML schema**

Create `src/modules/users/entities/user.entity.ts`:

```typescript
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';
import { Role } from '../../../common/constants';

@Entity('users')
@Index('idx_users_email', ['email'])
@Index('idx_users_role', ['role'])
@Index('idx_users_active_role', ['isActive', 'role'])
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 255, unique: true })
  email: string;

  @Column({ type: 'varchar', length: 255, name: 'password_hash' })
  passwordHash: string;

  @Column({ type: 'varchar', length: 100, name: 'first_name' })
  firstName: string;

  @Column({ type: 'varchar', length: 100, name: 'last_name' })
  lastName: string;

  @Column({
    type: 'enum',
    enum: Role,
  })
  role: Role;

  @Column({ type: 'boolean', default: true, name: 'is_active' })
  isActive: boolean;

  @CreateDateColumn({ type: 'timestamp', name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp', name: 'updated_at' })
  updatedAt: Date;
}
```

**Step 2: Create users module**

Create `src/modules/users/users.module.ts`:

```typescript
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './entities/user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([User])],
  exports: [TypeOrmModule],
})
export class UsersModule {}
```

**Step 3: Register users module in app.module**

Update `src/app.module.ts`:

```typescript
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { databaseConfig } from './config/database.config';
import { UsersModule } from './modules/users/users.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [databaseConfig],
    }),
    TypeOrmModule.forRootAsync({
      useFactory: databaseConfig,
    }),
    UsersModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
```

**Step 4: Commit**

Run:

```bash
git add src/modules/users/
git commit -m "feat(schema): create User entity matching DBML specification

- Add User entity with all fields from database schema
- Add indexes: email, role, composite (is_active, role)
- Setup users module with TypeORM integration
- Register in app module"
```

---

### Task 7: Create Content Entity

**Files:**

- Create: `src/modules/content/entities/content.entity.ts`
- Create: `src/modules/content/content.module.ts`

**Step 1: Create content entity**

Create `src/modules/content/entities/content.entity.ts`:

```typescript
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { ContentStatus } from '../../../common/constants';
import { User } from '../../users/entities/user.entity';
import { ContentVersion } from './content-version.entity';

@Entity('content')
@Index('idx_content_slug', ['slug'], { unique: true })
@Index('idx_content_status', ['status'])
@Index('idx_content_author', ['authorId'])
@Index('idx_content_published_at', ['publishedAt'])
@Index('idx_content_status_published', ['status', 'publishedAt'])
export class Content {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 500 })
  title: string;

  @Column({ type: 'varchar', length: 500, unique: true })
  slug: string;

  @Column({ type: 'text', nullable: true })
  body: string | null;

  @Column({ type: 'jsonb', default: {} })
  metadata: Record<string, any>;

  @Column({
    type: 'enum',
    enum: ContentStatus,
  })
  status: ContentStatus;

  @Column({ type: 'uuid', nullable: true, name: 'published_version_id' })
  publishedVersionId: string | null;

  @ManyToOne(() => ContentVersion, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'published_version_id' })
  publishedVersion: ContentVersion | null;

  @Column({ type: 'uuid', name: 'author_id' })
  authorId: string;

  @ManyToOne(() => User, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'author_id' })
  author: User;

  @Column({ type: 'uuid', nullable: true, name: 'reviewer_id' })
  reviewerId: string | null;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'reviewer_id' })
  reviewer: User | null;

  @Column({ type: 'uuid', nullable: true, name: 'approver_id' })
  approverId: string | null;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'approver_id' })
  approver: User | null;

  @Column({ type: 'timestamp', nullable: true, name: 'scheduled_publish_at' })
  scheduledPublishAt: Date | null;

  @Column({ type: 'timestamp', nullable: true, name: 'published_at' })
  publishedAt: Date | null;

  @CreateDateColumn({ type: 'timestamp', name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp', name: 'updated_at' })
  updatedAt: Date;
}
```

**Step 2: Create content module**

Create `src/modules/content/content.module.ts`:

```typescript
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Content } from './entities/content.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Content])],
  exports: [TypeOrmModule],
})
export class ContentModule {}
```

**Step 3: Register content module**

Update `src/app.module.ts` imports:

```typescript
import { ContentModule } from './modules/content/content.module';

// Add to imports array
ContentModule,
```

**Step 4: Commit**

Run:

```bash
git add src/modules/content/
git commit -m "feat(schema): create Content entity with workflow status

- Add Content entity with all DBML fields
- Configure relationships: author, reviewer, approver, publishedVersion
- Add indexes: slug (unique), status, author, publishedAt, composite
- Setup GIN index support for JSONB metadata (in migration)"
```

---

### Task 8: Create ContentVersion Entity

**Files:**

- Create: `src/modules/content/entities/content-version.entity.ts`

**Step 1: Create content version entity**

Create `src/modules/content/entities/content-version.entity.ts`:

```typescript
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { Content } from './content.entity';
import { User } from '../../users/entities/user.entity';

@Entity('content_versions')
@Index('idx_content_versions_unique', ['contentId', 'versionNumber'], { unique: true })
@Index('idx_versions_content_time', ['contentId', 'createdAt'])
export class ContentVersion {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', name: 'content_id' })
  contentId: string;

  @ManyToOne(() => Content, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'content_id' })
  content: Content;

  @Column({ type: 'integer', name: 'version_number' })
  versionNumber: number;

  @Column({ type: 'varchar', length: 500 })
  title: string;

  @Column({ type: 'text', nullable: true })
  body: string | null;

  @Column({ type: 'jsonb', default: {} })
  metadata: Record<string, any>;

  @Column({ type: 'jsonb' })
  snapshot: Record<string, any>;

  @Column({ type: 'uuid', name: 'created_by' })
  createdBy: string;

  @ManyToOne(() => User, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'created_by' })
  creator: User;

  @CreateDateColumn({ type: 'timestamp', name: 'created_at' })
  createdAt: Date;
}
```

**Step 2: Update content module**

Update `src/modules/content/content.module.ts`:

```typescript
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Content } from './entities/content.entity';
import { ContentVersion } from './entities/content-version.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Content, ContentVersion])],
  exports: [TypeOrmModule],
})
export class ContentModule {}
```

**Step 3: Commit**

Run:

```bash
git add src/modules/content/entities/content-version.entity.ts
git commit -m "feat(schema): create ContentVersion entity for immutable history

- Add ContentVersion entity with version snapshots
- Configure CASCADE delete on content relationship
- Add unique constraint on (content_id, version_number)
- Add index on (content_id, created_at) for chronological queries"
```

---

### Task 9: Create MediaFile Entity

**Files:**

- Create: `src/modules/media/entities/media-file.entity.ts`
- Create: `src/modules/media/media.module.ts`

**Step 1: Create media file entity**

Create `src/modules/media/entities/media-file.entity.ts`:

```typescript
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Content } from '../../content/entities/content.entity';

@Entity('media_files')
@Index('idx_media_content', ['contentId'])
@Index('idx_media_uploader', ['uploadedBy'])
@Index('idx_media_type_date', ['mimeType', 'createdAt'])
export class MediaFile {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 255 })
  filename: string;

  @Column({ type: 'varchar', length: 255, name: 'original_filename' })
  originalFilename: string;

  @Column({ type: 'varchar', length: 100, name: 'mime_type' })
  mimeType: string;

  @Column({ type: 'bigint', name: 'size_bytes' })
  sizeBytes: number;

  @Column({ type: 'varchar', length: 500, name: 'rustfs_path' })
  rustfsPath: string;

  @Column({ type: 'varchar', length: 255, name: 'rustfs_id' })
  rustfsId: string;

  @Column({ type: 'uuid', name: 'uploaded_by' })
  uploadedBy: string;

  @ManyToOne(() => User, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'uploaded_by' })
  uploader: User;

  @Column({ type: 'uuid', nullable: true, name: 'content_id' })
  contentId: string | null;

  @ManyToOne(() => Content, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'content_id' })
  content: Content | null;

  @CreateDateColumn({ type: 'timestamp', name: 'created_at' })
  createdAt: Date;
}
```

**Step 2: Create media module**

Create `src/modules/media/media.module.ts`:

```typescript
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MediaFile } from './entities/media-file.entity';

@Module({
  imports: [TypeOrmModule.forFeature([MediaFile])],
  exports: [TypeOrmModule],
})
export class MediaModule {}
```

**Step 3: Register media module**

Update `src/app.module.ts`:

```typescript
import { MediaModule } from './modules/media/media.module';

// Add to imports
MediaModule,
```

**Step 4: Commit**

Run:

```bash
git add src/modules/media/
git commit -m "feat(schema): create MediaFile entity for RustFS integration

- Add MediaFile entity with RustFS path and identifier
- Configure relationships: uploader (RESTRICT), content (SET NULL)
- Add indexes: contentId, uploadedBy, composite (mimeType, createdAt)
- Support optional content association"
```

---

### Task 10: Create WorkflowTransition Entity

**Files:**

- Create: `src/modules/workflow/entities/workflow-transition.entity.ts`
- Create: `src/modules/workflow/workflow.module.ts`

**Step 1: Create workflow transition entity**

Create `src/modules/workflow/entities/workflow-transition.entity.ts`:

```typescript
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { ContentStatus } from '../../../common/constants';
import { Content } from '../../content/entities/content.entity';
import { User } from '../../users/entities/user.entity';

@Entity('workflow_transitions')
@Index('idx_transitions_content_time', ['contentId', 'createdAt'])
@Index('idx_transitions_user', ['performedBy'])
@Index('idx_transitions_to_status', ['toStatus'])
export class WorkflowTransition {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', name: 'content_id' })
  contentId: string;

  @ManyToOne(() => Content, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'content_id' })
  content: Content;

  @Column({
    type: 'enum',
    enum: ContentStatus,
    name: 'from_status',
  })
  fromStatus: ContentStatus;

  @Column({
    type: 'enum',
    enum: ContentStatus,
    name: 'to_status',
  })
  toStatus: ContentStatus;

  @Column({ type: 'uuid', name: 'performed_by' })
  performedBy: string;

  @ManyToOne(() => User, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'performed_by' })
  performer: User;

  @Column({ type: 'text', nullable: true })
  comment: string | null;

  @CreateDateColumn({ type: 'timestamp', name: 'created_at' })
  createdAt: Date;
}
```

**Step 2: Create workflow module**

Create `src/modules/workflow/workflow.module.ts`:

```typescript
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WorkflowTransition } from './entities/workflow-transition.entity';

@Module({
  imports: [TypeOrmModule.forFeature([WorkflowTransition])],
  exports: [TypeOrmModule],
})
export class WorkflowModule {}
```

**Step 3: Register workflow module**

Update `src/app.module.ts`:

```typescript
import { WorkflowModule } from './modules/workflow/workflow.module';

// Add to imports
WorkflowModule,
```

**Step 4: Commit**

Run:

```bash
git add src/modules/workflow/
git commit -m "feat(schema): create WorkflowTransition entity for audit trail

- Add WorkflowTransition entity for immutable audit log
- Configure CASCADE delete on content, RESTRICT on performer
- Add indexes: composite (contentId, createdAt), performedBy, toStatus
- Support optional rejection comments"
```

---

### Task 11: Generate and Run Initial Migration

**Files:**

- Create: `src/database/migrations/TIMESTAMP-initial-schema.ts`

**Step 1: Ensure database is running**

Run:

```bash
docker ps | grep postgres || echo "Start PostgreSQL: docker run -d -p 5432:5432 -e POSTGRES_DB=cms_dev -e POSTGRES_USER=cms -e POSTGRES_PASSWORD=cms_password postgres:17-alpine"
```

Expected: PostgreSQL running

**Step 2: Generate migration from entities**

Run:

```bash
npm run typeorm -- migration:generate src/database/migrations/InitialSchema -d src/config/data-source.ts
```

Expected: Migration file created in `src/database/migrations/`

**Step 3: Review migration file**

Run:

```bash
ls -la src/database/migrations/
```

Expected: See `*-InitialSchema.ts` file

**Step 4: Run migration**

Run:

```bash
npm run migration:run
```

Expected: All tables created with indexes

**Step 5: Verify tables in database**

Run:

```bash
docker exec -it $(docker ps -qf "ancestor=postgres:17-alpine") psql -U cms -d cms_dev -c "\dt"
```

Expected: See all 5 tables (users, content, content_versions, media_files, workflow_transitions)

**Step 6: Commit**

Run:

```bash
git add src/database/migrations/
git commit -m "feat(schema): generate initial database migration

- Generate TypeORM migration from all entities
- Create tables: users, content, content_versions, media_files, workflow_transitions
- Add all indexes and constraints from DBML schema
- Run migration successfully"
```

---

## Phase 3: Authentication & Authorization

### Task 12: Setup JWT Authentication Module

**Files:**

- Create: `src/modules/auth/auth.module.ts`
- Create: `src/modules/auth/auth.service.ts`
- Create: `src/modules/auth/auth.controller.ts`
- Create: `src/modules/auth/strategies/jwt.strategy.ts`
- Create: `src/modules/auth/guards/jwt-auth.guard.ts`
- Create: `src/modules/auth/dto/login.dto.ts`
- Modify: `package.json`

**Step 1: Install JWT dependencies**

Run:

```bash
npm install @nestjs/jwt@^11.0.0 @nestjs/passport@^11.0.0 passport@^0.7.0 passport-jwt@^4.0.1 bcrypt@^5.1.1
npm install -D @types/passport-jwt@^4.0.1 @types/bcrypt@^5.0.2
```

Expected: JWT packages installed

**Step 2: Create login DTO**

Create `src/modules/auth/dto/login.dto.ts`:

```typescript
import { IsEmail, IsString, MinLength } from 'class-validator';

export class LoginDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(8)
  password: string;
}
```

**Step 3: Create JWT strategy**

Create `src/modules/auth/strategies/jwt.strategy.ts`:

```typescript
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { InjectRepository } from '@nestjs/typeorm';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { Repository } from 'typeorm';
import { User } from '../../users/entities/user.entity';

export interface JwtPayload {
  sub: string;
  email: string;
  role: string;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private configService: ConfigService,
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: configService.get<string>('JWT_SECRET'),
      ignoreExpiration: false,
    });
  }

  async validate(payload: JwtPayload): Promise<User> {
    const user = await this.userRepository.findOne({
      where: { id: payload.sub, isActive: true },
    });

    if (!user) {
      throw new UnauthorizedException('User not found or inactive');
    }

    return user;
  }
}
```

**Step 4: Create JWT auth guard**

Create `src/modules/auth/guards/jwt-auth.guard.ts`:

```typescript
import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}
```

**Step 5: Create auth service**

Create `src/modules/auth/auth.service.ts`:

```typescript
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from '../users/entities/user.entity';
import { LoginDto } from './dto/login.dto';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  async login(loginDto: LoginDto) {
    const user = await this.userRepository.findOne({
      where: { email: loginDto.email.toLowerCase() },
    });

    if (!user || !user.isActive) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(loginDto.password, user.passwordHash);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const payload = { sub: user.id, email: user.email, role: user.role };
    const accessToken = this.jwtService.sign(payload);
    const refreshToken = this.jwtService.sign(payload, {
      secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
      expiresIn: this.configService.get<string>('JWT_REFRESH_EXPIRES_IN'),
    });

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        isActive: user.isActive,
        createdAt: user.createdAt,
      },
    };
  }

  async getCurrentUser(userId: string) {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      select: ['id', 'email', 'firstName', 'lastName', 'role', 'isActive', 'createdAt'],
    });

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    return user;
  }
}
```

**Step 6: Create auth controller**

Create `src/modules/auth/auth.controller.ts`:

```typescript
import { Controller, Post, Get, Body, UseGuards, Request } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  async login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  async getCurrentUser(@Request() req) {
    return {
      data: await this.authService.getCurrentUser(req.user.id),
    };
  }
}
```

**Step 7: Create auth module**

Create `src/modules/auth/auth.module.ts`:

```typescript
import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtStrategy } from './strategies/jwt.strategy';
import { User } from '../users/entities/user.entity';

@Module({
  imports: [
    PassportModule,
    TypeOrmModule.forFeature([User]),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET'),
        signOptions: {
          expiresIn: configService.get<string>('JWT_EXPIRES_IN') || '15m',
        },
      }),
      inject: [ConfigService],
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy],
  exports: [AuthService],
})
export class AuthModule {}
```

**Step 8: Register auth module**

Update `src/app.module.ts`:

```typescript
import { AuthModule } from './modules/auth/auth.module';

// Add to imports
AuthModule,
```

**Step 9: Install class-validator**

Run:

```bash
npm install class-validator@^0.14.1 class-transformer@^0.5.1
```

**Step 10: Commit**

Run:

```bash
git add src/modules/auth/ package.json
git commit -m "feat(auth): implement JWT authentication with login endpoint

- Add JWT passport strategy with token validation
- Create auth service with bcrypt password verification
- Implement POST /auth/login and GET /auth/me endpoints
- Configure JWT module with 15min access token expiry
- Add class-validator for DTO validation"
```

---

## Phase 4: Users CRUD Module (5 Endpoints)

### Task 13: Create Users Service and DTOs

**Files:**

- Create: `src/modules/users/users.service.ts`
- Create: `src/modules/users/dto/create-user.dto.ts`
- Create: `src/modules/users/dto/update-user.dto.ts`
- Create: `src/modules/users/dto/user-response.dto.ts`

**Step 1: Create DTOs**

Create `src/modules/users/dto/create-user.dto.ts`:

```typescript
import { IsEmail, IsString, MinLength, MaxLength, IsEnum } from 'class-validator';
import { Role } from '../../../common/constants';

export class CreateUserDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(8)
  password: string;

  @IsString()
  @MinLength(1)
  @MaxLength(100)
  firstName: string;

  @IsString()
  @MinLength(1)
  @MaxLength(100)
  lastName: string;

  @IsEnum(Role)
  role: Role;
}
```

Create `src/modules/users/dto/update-user.dto.ts`:

```typescript
import {
  IsEmail,
  IsString,
  MinLength,
  MaxLength,
  IsEnum,
  IsBoolean,
  IsOptional,
} from 'class-validator';
import { Role } from '../../../common/constants';

export class UpdateUserDto {
  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  @MinLength(8)
  password?: string;

  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  firstName?: string;

  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  lastName?: string;

  @IsOptional()
  @IsEnum(Role)
  role?: Role;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
```

**Step 2: Create users service**

Create `src/modules/users/users.service.ts`:

```typescript
import {
  Injectable,
  NotFoundException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { Role } from '../../common/constants';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<User> {
    const existingUser = await this.userRepository.findOne({
      where: { email: createUserDto.email.toLowerCase() },
    });

    if (existingUser) {
      throw new ConflictException('Email already exists');
    }

    const passwordHash = await bcrypt.hash(createUserDto.password, 10);

    const user = this.userRepository.create({
      email: createUserDto.email.toLowerCase(),
      passwordHash,
      firstName: createUserDto.firstName,
      lastName: createUserDto.lastName,
      role: createUserDto.role,
    });

    return this.userRepository.save(user);
  }

  async findAll(page: number = 1, limit: number = 20, role?: Role, isActive?: boolean) {
    const query = this.userRepository.createQueryBuilder('user');

    if (role) {
      query.andWhere('user.role = :role', { role });
    }

    if (isActive !== undefined) {
      query.andWhere('user.isActive = :isActive', { isActive });
    }

    query
      .skip((page - 1) * limit)
      .take(limit)
      .orderBy('user.createdAt', 'DESC');

    const [users, total] = await query.getManyAndCount();

    return {
      data: users,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string): Promise<User> {
    const user = await this.userRepository.findOne({ where: { id } });

    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    return user;
  }

  async update(
    id: string,
    updateUserDto: UpdateUserDto,
    currentUserId: string,
    currentUserRole: Role,
  ): Promise<User> {
    const user = await this.findOne(id);

    // Only admin or self can update
    if (currentUserRole !== Role.ADMIN && currentUserId !== id) {
      throw new ForbiddenException('You can only update your own profile');
    }

    // Only admin can change role or isActive
    if (
      (updateUserDto.role || updateUserDto.isActive !== undefined) &&
      currentUserRole !== Role.ADMIN
    ) {
      throw new ForbiddenException('Only admins can change role or active status');
    }

    if (updateUserDto.email) {
      const existingUser = await this.userRepository.findOne({
        where: { email: updateUserDto.email.toLowerCase() },
      });
      if (existingUser && existingUser.id !== id) {
        throw new ConflictException('Email already exists');
      }
      user.email = updateUserDto.email.toLowerCase();
    }

    if (updateUserDto.password) {
      user.passwordHash = await bcrypt.hash(updateUserDto.password, 10);
    }

    if (updateUserDto.firstName) user.firstName = updateUserDto.firstName;
    if (updateUserDto.lastName) user.lastName = updateUserDto.lastName;
    if (updateUserDto.role) user.role = updateUserDto.role;
    if (updateUserDto.isActive !== undefined) user.isActive = updateUserDto.isActive;

    return this.userRepository.save(user);
  }

  async remove(id: string): Promise<void> {
    const user = await this.findOne(id);
    await this.userRepository.remove(user);
  }

  async updateRole(id: string, role: Role): Promise<User> {
    const user = await this.findOne(id);
    user.role = role;
    return this.userRepository.save(user);
  }
}
```

**Step 3: Commit**

Run:

```bash
git add src/modules/users/
git commit -m "feat(users): create users service with CRUD operations

- Add CreateUserDto and UpdateUserDto with validation
- Implement users service with create, findAll, findOne, update, remove
- Add email uniqueness validation
- Add role-based permission checks
- Support pagination and filtering by role/isActive"
```

---

### Task 14: Create Users Controller with Role Guards

**Files:**

- Create: `src/modules/users/users.controller.ts`
- Create: `src/modules/auth/guards/roles.guard.ts`
- Create: `src/modules/auth/decorators/roles.decorator.ts`
- Create: `src/modules/auth/decorators/current-user.decorator.ts`
- Modify: `src/modules/users/users.module.ts`

**Step 1: Create roles decorator**

Create `src/modules/auth/decorators/roles.decorator.ts`:

```typescript
import { SetMetadata } from '@nestjs/common';
import { Role } from '../../common/constants';

export const ROLES_KEY = 'roles';
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);
```

**Step 2: Create current user decorator**

Create `src/modules/auth/decorators/current-user.decorator.ts`:

```typescript
import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { User } from '../../modules/users/entities/user.entity';

export const CurrentUser = createParamDecorator((data: unknown, ctx: ExecutionContext): User => {
  const request = ctx.switchToHttp().getRequest();
  return request.user;
});
```

**Step 3: Create roles guard**

Create `src/modules/auth/guards/roles.guard.ts`:

```typescript
import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Role } from '../../common/constants';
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

    if (!user) {
      throw new ForbiddenException('User not authenticated');
    }

    const hasRole = requiredRoles.some((role) => user.role === role);

    if (!hasRole) {
      throw new ForbiddenException('Insufficient permissions');
    }

    return true;
  }
}
```

**Step 4: Create users controller**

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
  Query,
  ParseIntPipe,
  ParseUUIDPipe,
  DefaultValuePipe,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Role } from '../../common/constants';
import { User } from './entities/user.entity';

@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @Roles(Role.ADMIN)
  async create(@Body() createUserDto: CreateUserDto) {
    const user = await this.usersService.create(createUserDto);
    delete user.passwordHash;
    return { data: user };
  }

  @Get()
  @Roles(Role.ADMIN)
  async findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query('role') role?: Role,
    @Query('isActive') isActive?: boolean,
  ) {
    const result = await this.usersService.findAll(page, limit, role, isActive);
    result.data = result.data.map((user) => {
      delete user.passwordHash;
      return user;
    });
    return result;
  }

  @Get(':id')
  async findOne(@Param('id', ParseUUIDPipe) id: string, @CurrentUser() currentUser: User) {
    // Admin or self can view
    if (currentUser.role !== Role.ADMIN && currentUser.id !== id) {
      throw new ForbiddenException('You can only view your own profile');
    }
    const user = await this.usersService.findOne(id);
    delete user.passwordHash;
    return { data: user };
  }

  @Patch(':id')
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateUserDto: UpdateUserDto,
    @CurrentUser() currentUser: User,
  ) {
    const user = await this.usersService.update(
      id,
      updateUserDto,
      currentUser.id,
      currentUser.role,
    );
    delete user.passwordHash;
    return { data: user };
  }

  @Delete(':id')
  @Roles(Role.ADMIN)
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    await this.usersService.remove(id);
    return;
  }

  @Patch(':id/role')
  @Roles(Role.ADMIN)
  async updateRole(@Param('id', ParseUUIDPipe) id: string, @Body('role') role: Role) {
    const user = await this.usersService.updateRole(id, role);
    delete user.passwordHash;
    return { data: user };
  }
}
```

**Step 5: Update users module**

Update `src/modules/users/users.module.ts`:

```typescript
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';

@Module({
  imports: [TypeOrmModule.forFeature([User])],
  controllers: [UsersController],
  providers: [UsersService],
  exports: [TypeOrmModule, UsersService],
})
export class UsersModule {}
```

**Step 6: Commit**

Run:

```bash
git add src/modules/users/ src/modules/auth/
git commit -m "feat(users): implement Users REST API with 6 endpoints

- Add UsersController with CRUD operations
- Implement role-based guards (Admin-only for management)
- Add @Roles decorator and RolesGuard
- Add @CurrentUser decorator for request user
- Implement GET /users, POST /users, GET /users/:id, PATCH /users/:id, DELETE /users/:id, PATCH /users/:id/role"
```

---

## Phase 5: Content CRUD Module (6 Endpoints)

### Task 15: Create Content Service and DTOs

**Files:**

- Create: `src/modules/content/content.service.ts`
- Create: `src/modules/content/dto/create-content.dto.ts`
- Create: `src/modules/content/dto/update-content.dto.ts`

**Step 1: Create content DTOs**

Create `src/modules/content/dto/create-content.dto.ts`:

```typescript
import { IsString, MinLength, MaxLength, Matches, IsOptional, IsObject } from 'class-validator';

export class CreateContentDto {
  @IsString()
  @MinLength(1)
  @MaxLength(500)
  title: string;

  @IsString()
  @MinLength(1)
  @MaxLength(500)
  @Matches(/^[a-z0-9-]+$/, {
    message: 'Slug must contain only lowercase letters, numbers, and hyphens',
  })
  slug: string;

  @IsOptional()
  @IsString()
  body?: string;

  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;
}
```

Create `src/modules/content/dto/update-content.dto.ts`:

```typescript
import { IsString, MinLength, MaxLength, Matches, IsOptional, IsObject } from 'class-validator';

export class UpdateContentDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(500)
  title?: string;

  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(500)
  @Matches(/^[a-z0-9-]+$/, {
    message: 'Slug must contain only lowercase letters, numbers, and hyphens',
  })
  slug?: string;

  @IsOptional()
  @IsString()
  body?: string;

  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;
}
```

**Step 2: Create content service**

Create `src/modules/content/content.service.ts`:

```typescript
import {
  Injectable,
  NotFoundException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Content } from './entities/content.entity';
import { CreateContentDto } from './dto/create-content.dto';
import { UpdateContentDto } from './dto/update-content.dto';
import { ContentStatus, Role } from '../../common/constants';

@Injectable()
export class ContentService {
  constructor(
    @InjectRepository(Content)
    private contentRepository: Repository<Content>,
  ) {}

  async create(createContentDto: CreateContentDto, authorId: string): Promise<Content> {
    const existingContent = await this.contentRepository.findOne({
      where: { slug: createContentDto.slug },
    });

    if (existingContent) {
      throw new ConflictException('Slug already exists');
    }

    const content = this.contentRepository.create({
      ...createContentDto,
      status: ContentStatus.DRAFT,
      authorId,
    });

    return this.contentRepository.save(content);
  }

  async findAll(
    page: number = 1,
    limit: number = 20,
    status?: ContentStatus,
    authorId?: string,
    sort: string = '-created_at',
    currentUserId?: string,
    currentUserRole?: Role,
  ) {
    const query = this.contentRepository.createQueryBuilder('content');

    // Filter by permission: Admin sees all, Editor sees all, Viewer sees only PUBLISHED
    if (currentUserRole === Role.VIEWER) {
      query.andWhere('content.status = :publishedStatus', {
        publishedStatus: ContentStatus.PUBLISHED,
      });
    }

    if (status) {
      query.andWhere('content.status = :status', { status });
    }

    if (authorId) {
      query.andWhere('content.authorId = :authorId', { authorId });
    }

    // Sorting
    const sortField = sort.startsWith('-') ? sort.substring(1) : sort;
    const sortOrder = sort.startsWith('-') ? 'DESC' : 'ASC';
    query.orderBy(`content.${sortField}`, sortOrder as 'ASC' | 'DESC');

    query.skip((page - 1) * limit).take(limit);

    const [contents, total] = await query.getManyAndCount();

    return {
      data: contents,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string): Promise<Content> {
    const content = await this.contentRepository.findOne({
      where: { id },
      relations: ['author', 'reviewer', 'approver'],
    });

    if (!content) {
      throw new NotFoundException(`Content with ID ${id} not found`);
    }

    return content;
  }

  async findBySlug(slug: string): Promise<Content> {
    const content = await this.contentRepository.findOne({
      where: { slug, status: ContentStatus.PUBLISHED },
    });

    if (!content) {
      throw new NotFoundException(`Published content with slug ${slug} not found`);
    }

    return content;
  }

  async update(
    id: string,
    updateContentDto: UpdateContentDto,
    currentUserId: string,
    currentUserRole: Role,
  ): Promise<Content> {
    const content = await this.findOne(id);

    // Only owner or admin can update
    if (content.authorId !== currentUserId && currentUserRole !== Role.ADMIN) {
      throw new ForbiddenException('You can only update your own content');
    }

    if (updateContentDto.slug && updateContentDto.slug !== content.slug) {
      const existingContent = await this.contentRepository.findOne({
        where: { slug: updateContentDto.slug },
      });
      if (existingContent) {
        throw new ConflictException('Slug already exists');
      }
    }

    Object.assign(content, updateContentDto);

    return this.contentRepository.save(content);
  }

  async remove(id: string, currentUserId: string, currentUserRole: Role): Promise<void> {
    const content = await this.findOne(id);

    // Only owner or admin can delete
    if (content.authorId !== currentUserId && currentUserRole !== Role.ADMIN) {
      throw new ForbiddenException('You can only delete your own content');
    }

    await this.contentRepository.remove(content);
  }
}
```

**Step 3: Commit**

Run:

```bash
git add src/modules/content/
git commit -m "feat(content): create content service with CRUD operations

- Add CreateContentDto and UpdateContentDto with validation
- Implement content service with create, findAll, findOne, update, remove
- Add slug uniqueness validation
- Add permission-based filtering (Viewer sees only PUBLISHED)
- Support pagination, filtering, and sorting"
```

---

### Task 16: Create Content Controller

**Files:**

- Create: `src/modules/content/content.controller.ts`
- Modify: `src/modules/content/content.module.ts`

**Step 1: Create content controller**

Create `src/modules/content/content.controller.ts`:

```typescript
import {
  Controller,
  Get,
  Post,
  Body,
  Put,
  Param,
  Delete,
  UseGuards,
  Query,
  ParseIntPipe,
  ParseUUIDPipe,
  DefaultValuePipe,
} from '@nestjs/common';
import { ContentService } from './content.service';
import { CreateContentDto } from './dto/create-content.dto';
import { UpdateContentDto } from './dto/update-content.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Role, ContentStatus } from '../../common/constants';
import { User } from '../users/entities/user.entity';

@Controller('content')
export class ContentController {
  constructor(private readonly contentService: ContentService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.EDITOR)
  async create(@Body() createContentDto: CreateContentDto, @CurrentUser() user: User) {
    const content = await this.contentService.create(createContentDto, user.id);
    return { data: content };
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  async findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query('status') status?: ContentStatus,
    @Query('author', new DefaultValuePipe('')) author?: string,
    @Query('sort', new DefaultValuePipe('-created_at')) sort?: string,
    @CurrentUser() user?: User,
  ) {
    return this.contentService.findAll(page, limit, status, author, sort, user?.id, user?.role);
  }

  @Get('slug/:slug')
  async findBySlug(@Param('slug') slug: string) {
    const content = await this.contentService.findBySlug(slug);
    return { data: content };
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    const content = await this.contentService.findOne(id);
    return { data: content };
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.EDITOR)
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateContentDto: UpdateContentDto,
    @CurrentUser() user: User,
  ) {
    const content = await this.contentService.update(id, updateContentDto, user.id, user.role);
    return { data: content };
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.EDITOR)
  async remove(@Param('id', ParseUUIDPipe) id: string, @CurrentUser() user: User) {
    await this.contentService.remove(id, user.id, user.role);
    return;
  }
}
```

**Step 2: Update content module**

Update `src/modules/content/content.module.ts`:

```typescript
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Content } from './entities/content.entity';
import { ContentVersion } from './entities/content-version.entity';
import { ContentService } from './content.service';
import { ContentController } from './content.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Content, ContentVersion])],
  controllers: [ContentController],
  providers: [ContentService],
  exports: [TypeOrmModule, ContentService],
})
export class ContentModule {}
```

**Step 3: Commit**

Run:

```bash
git add src/modules/content/
git commit -m "feat(content): implement Content REST API with 6 endpoints

- Add ContentController with CRUD operations
- Implement role-based access (Admin/Editor can create/edit)
- Public slug endpoint for published content
- Implement GET /content, POST /content, GET /content/:id, PUT /content/:id, DELETE /content/:id, GET /content/slug/:slug"
```

---

## Phase 6: Workflow State Machine (6 Endpoints)

### Task 17: Create Workflow Service with State Machine

**Files:**

- Create: `src/modules/workflow/workflow.service.ts`
- Create: `src/modules/workflow/dto/reject-content.dto.ts`
- Create: `src/modules/workflow/dto/schedule-content.dto.ts`

**Step 1: Create workflow DTOs**

Create `src/modules/workflow/dto/reject-content.dto.ts`:

```typescript
import { IsString, MinLength, MaxLength } from 'class-validator';

export class RejectContentDto {
  @IsString()
  @MinLength(10)
  @MaxLength(1000)
  comment: string;
}
```

Create `src/modules/workflow/dto/schedule-content.dto.ts`:

```typescript
import { IsDateString } from 'class-validator';

export class ScheduleContentDto {
  @IsDateString()
  scheduledPublishAt: string;
}
```

**Step 2: Create workflow service**

Create `src/modules/workflow/workflow.service.ts`:

```typescript
import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Content } from '../content/entities/content.entity';
import { ContentVersion } from '../content/entities/content-version.entity';
import { WorkflowTransition } from './entities/workflow-transition.entity';
import { ContentStatus, Role } from '../../common/constants';

@Injectable()
export class WorkflowService {
  constructor(
    @InjectRepository(Content)
    private contentRepository: Repository<Content>,
    @InjectRepository(ContentVersion)
    private versionRepository: Repository<ContentVersion>,
    @InjectRepository(WorkflowTransition)
    private transitionRepository: Repository<WorkflowTransition>,
  ) {}

  private async createVersion(content: Content, userId: string): Promise<ContentVersion> {
    const lastVersion = await this.versionRepository.findOne({
      where: { contentId: content.id },
      order: { versionNumber: 'DESC' },
    });

    const versionNumber = lastVersion ? lastVersion.versionNumber + 1 : 1;

    const version = this.versionRepository.create({
      contentId: content.id,
      versionNumber,
      title: content.title,
      body: content.body,
      metadata: content.metadata,
      snapshot: {
        title: content.title,
        slug: content.slug,
        body: content.body,
        metadata: content.metadata,
        status: content.status,
        authorId: content.authorId,
        updatedAt: content.updatedAt,
      },
      createdBy: userId,
    });

    return this.versionRepository.save(version);
  }

  private async logTransition(
    contentId: string,
    fromStatus: ContentStatus,
    toStatus: ContentStatus,
    userId: string,
    comment?: string,
  ): Promise<void> {
    const transition = this.transitionRepository.create({
      contentId,
      fromStatus,
      toStatus,
      performedBy: userId,
      comment,
    });

    await this.transitionRepository.save(transition);
  }

  async submitForReview(contentId: string, userId: string, userRole: Role): Promise<Content> {
    const content = await this.contentRepository.findOne({ where: { id: contentId } });

    if (!content) {
      throw new NotFoundException(`Content with ID ${contentId} not found`);
    }

    if (content.status !== ContentStatus.DRAFT) {
      throw new UnprocessableEntityException('Can only submit DRAFT content for review');
    }

    if (content.authorId !== userId && userRole !== Role.ADMIN) {
      throw new ForbiddenException('You can only submit your own content');
    }

    // Create version snapshot
    await this.createVersion(content, userId);

    // Update status
    content.status = ContentStatus.IN_REVIEW;
    await this.contentRepository.save(content);

    // Log transition
    await this.logTransition(contentId, ContentStatus.DRAFT, ContentStatus.IN_REVIEW, userId);

    return content;
  }

  async approve(contentId: string, userId: string, userRole: Role): Promise<Content> {
    const content = await this.contentRepository.findOne({ where: { id: contentId } });

    if (!content) {
      throw new NotFoundException(`Content with ID ${contentId} not found`);
    }

    if (content.status !== ContentStatus.IN_REVIEW) {
      throw new UnprocessableEntityException('Can only approve content IN_REVIEW');
    }

    if (userRole !== Role.ADMIN && userRole !== Role.EDITOR) {
      throw new ForbiddenException('Only Admin or Editor can approve content');
    }

    if (content.authorId === userId) {
      throw new UnprocessableEntityException('You cannot approve your own content');
    }

    // Create version snapshot
    await this.createVersion(content, userId);

    // Update status
    content.status = ContentStatus.APPROVED;
    content.approverId = userId;
    await this.contentRepository.save(content);

    // Log transition
    await this.logTransition(contentId, ContentStatus.IN_REVIEW, ContentStatus.APPROVED, userId);

    return content;
  }

  async reject(
    contentId: string,
    userId: string,
    userRole: Role,
    comment: string,
  ): Promise<Content> {
    const content = await this.contentRepository.findOne({ where: { id: contentId } });

    if (!content) {
      throw new NotFoundException(`Content with ID ${contentId} not found`);
    }

    if (content.status !== ContentStatus.IN_REVIEW) {
      throw new UnprocessableEntityException('Can only reject content IN_REVIEW');
    }

    if (userRole !== Role.ADMIN && userRole !== Role.EDITOR) {
      throw new ForbiddenException('Only Admin or Editor can reject content');
    }

    // Create version snapshot
    await this.createVersion(content, userId);

    // Update status
    content.status = ContentStatus.DRAFT;
    content.reviewerId = userId;
    await this.contentRepository.save(content);

    // Log transition with comment
    await this.logTransition(
      contentId,
      ContentStatus.IN_REVIEW,
      ContentStatus.DRAFT,
      userId,
      comment,
    );

    return content;
  }

  async schedule(
    contentId: string,
    userId: string,
    userRole: Role,
    scheduledPublishAt: Date,
  ): Promise<Content> {
    if (userRole !== Role.ADMIN) {
      throw new ForbiddenException('Only Admin can schedule content');
    }

    const content = await this.contentRepository.findOne({ where: { id: contentId } });

    if (!content) {
      throw new NotFoundException(`Content with ID ${contentId} not found`);
    }

    if (content.status !== ContentStatus.APPROVED) {
      throw new UnprocessableEntityException('Can only schedule APPROVED content');
    }

    if (scheduledPublishAt <= new Date()) {
      throw new UnprocessableEntityException('Scheduled publish time must be in the future');
    }

    // Create version snapshot
    await this.createVersion(content, userId);

    // Update status
    content.status = ContentStatus.SCHEDULED;
    content.scheduledPublishAt = scheduledPublishAt;
    await this.contentRepository.save(content);

    // Log transition
    await this.logTransition(contentId, ContentStatus.APPROVED, ContentStatus.SCHEDULED, userId);

    return content;
  }

  async publish(contentId: string, userId: string, userRole: Role): Promise<Content> {
    if (userRole !== Role.ADMIN) {
      throw new ForbiddenException('Only Admin can publish content');
    }

    const content = await this.contentRepository.findOne({ where: { id: contentId } });

    if (!content) {
      throw new NotFoundException(`Content with ID ${contentId} not found`);
    }

    if (content.status !== ContentStatus.APPROVED && content.status !== ContentStatus.SCHEDULED) {
      throw new UnprocessableEntityException('Can only publish APPROVED or SCHEDULED content');
    }

    const previousStatus = content.status;

    // Create version snapshot
    const version = await this.createVersion(content, userId);

    // Update status
    content.status = ContentStatus.PUBLISHED;
    content.publishedAt = new Date();
    content.publishedVersionId = version.id;
    await this.contentRepository.save(content);

    // Log transition
    await this.logTransition(contentId, previousStatus, ContentStatus.PUBLISHED, userId);

    return content;
  }

  async getTransitions(contentId: string): Promise<WorkflowTransition[]> {
    return this.transitionRepository.find({
      where: { contentId },
      order: { createdAt: 'DESC' },
      relations: ['performer'],
    });
  }
}
```

**Step 3: Commit**

Run:

```bash
git add src/modules/workflow/
git commit -m "feat(workflow): create workflow service with state machine

- Implement state transition logic with validation
- Add automatic version creation on transitions
- Add workflow audit logging
- Implement submit-review, approve, reject, schedule, publish transitions
- Add business rule validation (cannot approve own content, future schedules)"
```

---

### Task 18: Create Workflow Controller

**Files:**

- Create: `src/modules/workflow/workflow.controller.ts`
- Modify: `src/modules/workflow/workflow.module.ts`

**Step 1: Create workflow controller**

Create `src/modules/workflow/workflow.controller.ts`:

```typescript
import { Controller, Post, Get, Param, Body, UseGuards, ParseUUIDPipe } from '@nestjs/common';
import { WorkflowService } from './workflow.service';
import { RejectContentDto } from './dto/reject-content.dto';
import { ScheduleContentDto } from './dto/schedule-content.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Role } from '../../common/constants';
import { User } from '../users/entities/user.entity';

@Controller('content/:id')
@UseGuards(JwtAuthGuard, RolesGuard)
export class WorkflowController {
  constructor(private readonly workflowService: WorkflowService) {}

  @Post('submit-review')
  @Roles(Role.ADMIN, Role.EDITOR)
  async submitForReview(@Param('id', ParseUUIDPipe) id: string, @CurrentUser() user: User) {
    const content = await this.workflowService.submitForReview(id, user.id, user.role);
    return { data: content };
  }

  @Post('approve')
  @Roles(Role.ADMIN, Role.EDITOR)
  async approve(@Param('id', ParseUUIDPipe) id: string, @CurrentUser() user: User) {
    const content = await this.workflowService.approve(id, user.id, user.role);
    return { data: content };
  }

  @Post('reject')
  @Roles(Role.ADMIN, Role.EDITOR)
  async reject(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() rejectDto: RejectContentDto,
    @CurrentUser() user: User,
  ) {
    const content = await this.workflowService.reject(id, user.id, user.role, rejectDto.comment);
    return { data: content };
  }

  @Post('schedule')
  @Roles(Role.ADMIN)
  async schedule(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() scheduleDto: ScheduleContentDto,
    @CurrentUser() user: User,
  ) {
    const scheduledPublishAt = new Date(scheduleDto.scheduledPublishAt);
    const content = await this.workflowService.schedule(id, user.id, user.role, scheduledPublishAt);
    return { data: content };
  }

  @Post('publish')
  @Roles(Role.ADMIN)
  async publish(@Param('id', ParseUUIDPipe) id: string, @CurrentUser() user: User) {
    const content = await this.workflowService.publish(id, user.id, user.role);
    return { data: content };
  }

  @Get('transitions')
  async getTransitions(@Param('id', ParseUUIDPipe) id: string) {
    const transitions = await this.workflowService.getTransitions(id);
    return { data: transitions };
  }
}
```

**Step 2: Update workflow module**

Update `src/modules/workflow/workflow.module.ts`:

```typescript
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WorkflowTransition } from './entities/workflow-transition.entity';
import { Content } from '../content/entities/content.entity';
import { ContentVersion } from '../content/entities/content-version.entity';
import { WorkflowService } from './workflow.service';
import { WorkflowController } from './workflow.controller';

@Module({
  imports: [TypeOrmModule.forFeature([WorkflowTransition, Content, ContentVersion])],
  controllers: [WorkflowController],
  providers: [WorkflowService],
  exports: [TypeOrmModule, WorkflowService],
})
export class WorkflowModule {}
```

**Step 3: Commit**

Run:

```bash
git add src/modules/workflow/
git commit -m "feat(workflow): implement workflow REST API with 6 endpoints

- Add WorkflowController with state transition endpoints
- Implement POST /content/:id/submit-review
- Implement POST /content/:id/approve (cannot approve own)
- Implement POST /content/:id/reject (requires comment)
- Implement POST /content/:id/schedule (Admin-only, future timestamp)
- Implement POST /content/:id/publish (Admin-only)
- Implement GET /content/:id/transitions (audit log)"
```

---

## Phase 7: Content Versions Module (3 Endpoints)

### Task 19: Create Versions Service and Controller

**Files:**

- Create: `src/modules/content/versions.service.ts`
- Create: `src/modules/content/versions.controller.ts`
- Modify: `src/modules/content/content.module.ts`

**Step 1: Create versions service**

Create `src/modules/content/versions.service.ts`:

```typescript
import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ContentVersion } from './entities/content-version.entity';
import { Content } from './entities/content.entity';
import { ContentStatus, Role } from '../../common/constants';

@Injectable()
export class VersionsService {
  constructor(
    @InjectRepository(ContentVersion)
    private versionRepository: Repository<ContentVersion>,
    @InjectRepository(Content)
    private contentRepository: Repository<Content>,
  ) {}

  async findAllVersions(
    contentId: string,
    page: number = 1,
    limit: number = 20,
  ): Promise<{
    data: ContentVersion[];
    meta: { page: number; limit: number; total: number; totalPages: number };
  }> {
    const [versions, total] = await this.versionRepository.findAndCount({
      where: { contentId },
      order: { versionNumber: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
      relations: ['creator'],
    });

    return {
      data: versions,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOneVersion(contentId: string, versionId: string): Promise<ContentVersion> {
    const version = await this.versionRepository.findOne({
      where: { id: versionId, contentId },
      relations: ['creator'],
    });

    if (!version) {
      throw new NotFoundException(
        `Version with ID ${versionId} not found for content ${contentId}`,
      );
    }

    return version;
  }

  async restoreVersion(
    contentId: string,
    versionId: string,
    userId: string,
    userRole: Role,
  ): Promise<Content> {
    if (userRole !== Role.ADMIN) {
      throw new ForbiddenException('Only Admin can restore versions');
    }

    const version = await this.findOneVersion(contentId, versionId);
    const content = await this.contentRepository.findOne({ where: { id: contentId } });

    if (!content) {
      throw new NotFoundException(`Content with ID ${contentId} not found`);
    }

    // Restore from snapshot as DRAFT
    content.title = version.title;
    content.body = version.body;
    content.metadata = version.metadata;
    content.status = ContentStatus.DRAFT;

    await this.contentRepository.save(content);

    return content;
  }
}
```

**Step 2: Create versions controller**

Create `src/modules/content/versions.controller.ts`:

```typescript
import {
  Controller,
  Get,
  Post,
  Param,
  UseGuards,
  Query,
  ParseIntPipe,
  ParseUUIDPipe,
  DefaultValuePipe,
} from '@nestjs/common';
import { VersionsService } from './versions.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Role } from '../../common/constants';
import { User } from '../users/entities/user.entity';

@Controller('content/:id/versions')
@UseGuards(JwtAuthGuard)
export class VersionsController {
  constructor(private readonly versionsService: VersionsService) {}

  @Get()
  async findAll(
    @Param('id', ParseUUIDPipe) contentId: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
  ) {
    return this.versionsService.findAllVersions(contentId, page, limit);
  }

  @Get(':versionId')
  async findOne(
    @Param('id', ParseUUIDPipe) contentId: string,
    @Param('versionId', ParseUUIDPipe) versionId: string,
  ) {
    const version = await this.versionsService.findOneVersion(contentId, versionId);
    return { data: version };
  }

  @Post(':versionId/restore')
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  async restore(
    @Param('id', ParseUUIDPipe) contentId: string,
    @Param('versionId', ParseUUIDPipe) versionId: string,
    @CurrentUser() user: User,
  ) {
    const content = await this.versionsService.restoreVersion(
      contentId,
      versionId,
      user.id,
      user.role,
    );
    return { data: content };
  }
}
```

**Step 3: Update content module**

Update `src/modules/content/content.module.ts`:

```typescript
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Content } from './entities/content.entity';
import { ContentVersion } from './entities/content-version.entity';
import { ContentService } from './content.service';
import { ContentController } from './content.controller';
import { VersionsService } from './versions.service';
import { VersionsController } from './versions.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Content, ContentVersion])],
  controllers: [ContentController, VersionsController],
  providers: [ContentService, VersionsService],
  exports: [TypeOrmModule, ContentService, VersionsService],
})
export class ContentModule {}
```

**Step 4: Commit**

Run:

```bash
git add src/modules/content/
git commit -m "feat(versions): implement content versions REST API with 3 endpoints

- Add VersionsService with version history operations
- Add VersionsController for version endpoints
- Implement GET /content/:id/versions (paginated list)
- Implement GET /content/:id/versions/:versionId (specific version)
- Implement POST /content/:id/versions/:versionId/restore (Admin-only rollback to DRAFT)"
```

---

---

## Phase 8: Media Module with RustFS (5 Endpoints)

### Task 20: Create RustFS Client Service

**Files:**

- Create: `src/modules/media/rustfs.client.ts`
- Create: `src/config/rustfs.config.ts`
- Modify: `.env.example`
- Modify: `package.json`

**Step 1: Install HTTP client**

Run:

```bash
npm install axios@^1.7.9
```

Expected: Axios installed

**Step 2: Create RustFS configuration**

Create `src/config/rustfs.config.ts`:

```typescript
import { registerAs } from '@nestjs/config';

export const rustfsConfig = registerAs('rustfs', () => ({
  apiUrl: process.env.RUSTFS_API_URL || 'http://localhost:8080',
  apiKey: process.env.RUSTFS_API_KEY || 'development-key',
  timeout: 30000,
  maxRetries: 3,
}));
```

**Step 3: Create RustFS client**

Create `src/modules/media/rustfs.client.ts`:

```typescript
import { Injectable, ServiceUnavailableException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance } from 'axios';
import { Readable } from 'stream';

export interface RustFSUploadResult {
  fileId: string;
  path: string;
  size: number;
}

@Injectable()
export class RustFSClient {
  private readonly logger = new Logger(RustFSClient.name);
  private readonly client: AxiosInstance;
  private readonly maxRetries: number;

  constructor(private configService: ConfigService) {
    const apiUrl = this.configService.get<string>('rustfs.apiUrl');
    const apiKey = this.configService.get<string>('rustfs.apiKey');
    const timeout = this.configService.get<number>('rustfs.timeout');
    this.maxRetries = this.configService.get<number>('rustfs.maxRetries') || 3;

    this.client = axios.create({
      baseURL: apiUrl,
      timeout,
      headers: {
        'X-API-Key': apiKey,
      },
    });
  }

  async upload(
    fileBuffer: Buffer,
    originalFilename: string,
    mimeType: string,
  ): Promise<RustFSUploadResult> {
    let lastError: Error | null = null;

    for (let attempt = 1; attempt <= this.maxRetries; attempt++) {
      try {
        const formData = new FormData();
        const blob = new Blob([fileBuffer], { type: mimeType });
        formData.append('file', blob, originalFilename);

        const response = await this.client.post('/files/upload', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });

        return {
          fileId: response.data.file_id,
          path: response.data.path,
          size: response.data.size,
        };
      } catch (error) {
        lastError = error as Error;
        this.logger.warn(
          `RustFS upload attempt ${attempt}/${this.maxRetries} failed: ${error.message}`,
        );

        if (attempt < this.maxRetries) {
          await this.delay(Math.pow(2, attempt) * 100);
        }
      }
    }

    throw new ServiceUnavailableException(
      `RustFS upload failed after ${this.maxRetries} attempts: ${lastError?.message}`,
    );
  }

  async download(fileId: string): Promise<Readable> {
    try {
      const response = await this.client.get(`/files/${fileId}/download`, {
        responseType: 'stream',
      });

      return response.data;
    } catch (error) {
      this.logger.error(`RustFS download failed: ${error.message}`);
      throw new ServiceUnavailableException('Failed to download file from RustFS');
    }
  }

  async delete(fileId: string): Promise<void> {
    try {
      await this.client.delete(`/files/${fileId}`);
    } catch (error) {
      this.logger.error(`RustFS delete failed: ${error.message}`);
      throw new ServiceUnavailableException('Failed to delete file from RustFS');
    }
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
```

**Step 4: Commit**

Run:

```bash
git add src/modules/media/ src/config/ package.json
git commit -m "feat(media): create RustFS client with retry logic

- Add RustFS HTTP client with axios
- Implement upload with exponential backoff retry (3 attempts)
- Implement download streaming
- Implement delete operation
- Add RustFS configuration with API URL and key"
```

---

### Task 21: Create Media Service and Controller

**Files:**

- Create: `src/modules/media/media.service.ts`
- Create: `src/modules/media/media.controller.ts`
- Modify: `src/modules/media/media.module.ts`
- Modify: `package.json`

**Step 1: Install file upload dependencies**

Run:

```bash
npm install @nestjs/platform-express multer
npm install -D @types/multer@^1.4.12
```

Expected: Multer installed

**Step 2: Create media service**

Create `src/modules/media/media.service.ts`:

```typescript
import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MediaFile } from './entities/media-file.entity';
import { RustFSClient } from './rustfs.client';
import { Role } from '../../common/constants';
import { Readable } from 'stream';

@Injectable()
export class MediaService {
  constructor(
    @InjectRepository(MediaFile)
    private mediaRepository: Repository<MediaFile>,
    private rustfsClient: RustFSClient,
  ) {}

  async upload(file: Express.Multer.File, userId: string, contentId?: string): Promise<MediaFile> {
    // Upload to RustFS
    const uploadResult = await this.rustfsClient.upload(
      file.buffer,
      file.originalname,
      file.mimetype,
    );

    // Generate unique filename
    const timestamp = Date.now();
    const filename = `${timestamp}-${file.originalname}`;

    // Save metadata to database
    const mediaFile = this.mediaRepository.create({
      filename,
      originalFilename: file.originalname,
      mimeType: file.mimetype,
      sizeBytes: uploadResult.size,
      rustfsPath: uploadResult.path,
      rustfsId: uploadResult.fileId,
      uploadedBy: userId,
      contentId: contentId || null,
    });

    return this.mediaRepository.save(mediaFile);
  }

  async findAll(page: number = 1, limit: number = 20, contentId?: string, mimeType?: string) {
    const query = this.mediaRepository.createQueryBuilder('media');

    if (contentId) {
      query.andWhere('media.contentId = :contentId', { contentId });
    }

    if (mimeType) {
      query.andWhere('media.mimeType LIKE :mimeType', { mimeType: `${mimeType}%` });
    }

    query
      .skip((page - 1) * limit)
      .take(limit)
      .orderBy('media.createdAt', 'DESC');

    const [mediaFiles, total] = await query.getManyAndCount();

    return {
      data: mediaFiles,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string): Promise<MediaFile> {
    const mediaFile = await this.mediaRepository.findOne({ where: { id } });

    if (!mediaFile) {
      throw new NotFoundException(`Media file with ID ${id} not found`);
    }

    return mediaFile;
  }

  async download(id: string): Promise<{ stream: Readable; mediaFile: MediaFile }> {
    const mediaFile = await this.findOne(id);
    const stream = await this.rustfsClient.download(mediaFile.rustfsId);

    return { stream, mediaFile };
  }

  async remove(id: string, userId: string, userRole: Role): Promise<void> {
    const mediaFile = await this.findOne(id);

    // Only uploader or admin can delete
    if (mediaFile.uploadedBy !== userId && userRole !== Role.ADMIN) {
      throw new ForbiddenException('You can only delete your own media files');
    }

    // Delete from RustFS
    await this.rustfsClient.delete(mediaFile.rustfsId);

    // Delete metadata from database
    await this.mediaRepository.remove(mediaFile);
  }
}
```

**Step 3: Create media controller**

Create `src/modules/media/media.controller.ts`:

```typescript
import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Query,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  ParseIntPipe,
  ParseUUIDPipe,
  DefaultValuePipe,
  Res,
  ParseFilePipe,
  MaxFileSizeValidator,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Response } from 'express';
import { MediaService } from './media.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Role } from '../../common/constants';
import { User } from '../users/entities/user.entity';

@Controller('media')
@UseGuards(JwtAuthGuard)
export class MediaController {
  constructor(private readonly mediaService: MediaService) {}

  @Post('upload')
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN, Role.EDITOR)
  @UseInterceptors(FileInterceptor('file'))
  async upload(
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 100 * 1024 * 1024 }), // 100MB max
        ],
      }),
    )
    file: Express.Multer.File,
    @CurrentUser() user: User,
    @Query('contentId') contentId?: string,
  ) {
    const mediaFile = await this.mediaService.upload(file, user.id, contentId);
    return { data: mediaFile };
  }

  @Get()
  async findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query('contentId') contentId?: string,
    @Query('mimeType') mimeType?: string,
  ) {
    return this.mediaService.findAll(page, limit, contentId, mimeType);
  }

  @Get(':id')
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    const mediaFile = await this.mediaService.findOne(id);
    return { data: mediaFile };
  }

  @Get(':id/download')
  async download(@Param('id', ParseUUIDPipe) id: string, @Res() res: Response) {
    const { stream, mediaFile } = await this.mediaService.download(id);

    res.set({
      'Content-Type': mediaFile.mimeType,
      'Content-Disposition': `attachment; filename="${mediaFile.originalFilename}"`,
      'Content-Length': mediaFile.sizeBytes,
    });

    stream.pipe(res);
  }

  @Delete(':id')
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN, Role.EDITOR)
  async remove(@Param('id', ParseUUIDPipe) id: string, @CurrentUser() user: User) {
    await this.mediaService.remove(id, user.id, user.role);
    return;
  }
}
```

**Step 4: Update media module**

Update `src/modules/media/media.module.ts`:

```typescript
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { MediaFile } from './entities/media-file.entity';
import { MediaService } from './media.service';
import { MediaController } from './media.controller';
import { RustFSClient } from './rustfs.client';
import { rustfsConfig } from '../../config/rustfs.config';

@Module({
  imports: [TypeOrmModule.forFeature([MediaFile]), ConfigModule.forFeature(rustfsConfig)],
  controllers: [MediaController],
  providers: [MediaService, RustFSClient],
  exports: [TypeOrmModule, MediaService],
})
export class MediaModule {}
```

**Step 5: Update app module config**

Update `src/app.module.ts` to include rustfsConfig:

```typescript
import { rustfsConfig } from './config/rustfs.config';

// In ConfigModule.forRoot
load: [databaseConfig, rustfsConfig],
```

**Step 6: Commit**

Run:

```bash
git add src/modules/media/ src/app.module.ts package.json
git commit -m "feat(media): implement Media REST API with 5 endpoints

- Add MediaService with upload, findAll, findOne, download, remove
- Add MediaController with multipart file upload
- Implement POST /media/upload (with RustFS integration)
- Implement GET /media (paginated list with filters)
- Implement GET /media/:id (metadata)
- Implement GET /media/:id/download (streaming from RustFS)
- Implement DELETE /media/:id (uploader or Admin only)
- Add 100MB file size limit"
```

---

## Phase 9: Search Module with Elasticsearch (2 Endpoints)

### Task 22: Setup Elasticsearch Client

**Files:**

- Create: `src/modules/search/elasticsearch.client.ts`
- Create: `src/config/elasticsearch.config.ts`
- Modify: `package.json`

**Step 1: Install Elasticsearch client**

Run:

```bash
npm install @elastic/elasticsearch@^8.17.0
```

Expected: Elasticsearch client installed

**Step 2: Create Elasticsearch configuration**

Create `src/config/elasticsearch.config.ts`:

```typescript
import { registerAs } from '@nestjs/config';

export const elasticsearchConfig = registerAs('elasticsearch', () => ({
  node: process.env.ELASTICSEARCH_NODE || 'http://localhost:9200',
  indexName: 'content',
}));
```

**Step 3: Create Elasticsearch client**

Create `src/modules/search/elasticsearch.client.ts`:

```typescript
import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Client } from '@elastic/elasticsearch';

@Injectable()
export class ElasticsearchClient implements OnModuleInit {
  private readonly logger = new Logger(ElasticsearchClient.name);
  public readonly client: Client;
  public readonly indexName: string;

  constructor(private configService: ConfigService) {
    const node = this.configService.get<string>('elasticsearch.node');
    this.indexName = this.configService.get<string>('elasticsearch.indexName') || 'content';

    this.client = new Client({ node });
  }

  async onModuleInit() {
    await this.createIndexIfNotExists();
  }

  private async createIndexIfNotExists() {
    try {
      const exists = await this.client.indices.exists({ index: this.indexName });

      if (!exists) {
        await this.client.indices.create({
          index: this.indexName,
          body: {
            mappings: {
              properties: {
                id: { type: 'keyword' },
                title: { type: 'text', analyzer: 'standard' },
                body: { type: 'text', analyzer: 'standard' },
                slug: { type: 'keyword' },
                authorId: { type: 'keyword' },
                status: { type: 'keyword' },
                publishedAt: { type: 'date' },
                metadata: { type: 'object', enabled: true },
              },
            },
          },
        });

        this.logger.log(`Created Elasticsearch index: ${this.indexName}`);
      }
    } catch (error) {
      this.logger.error(`Failed to create Elasticsearch index: ${error.message}`);
    }
  }

  async indexContent(content: {
    id: string;
    title: string;
    body: string;
    slug: string;
    authorId: string;
    status: string;
    publishedAt: Date;
    metadata: Record<string, any>;
  }) {
    try {
      await this.client.index({
        index: this.indexName,
        id: content.id,
        document: content,
      });
    } catch (error) {
      this.logger.error(`Failed to index content ${content.id}: ${error.message}`);
    }
  }

  async deleteContent(contentId: string) {
    try {
      await this.client.delete({
        index: this.indexName,
        id: contentId,
      });
    } catch (error) {
      this.logger.error(`Failed to delete content ${contentId} from index: ${error.message}`);
    }
  }
}
```

**Step 4: Commit**

Run:

```bash
git add src/modules/search/ src/config/ package.json
git commit -m "feat(search): setup Elasticsearch client with index creation

- Add Elasticsearch client with @elastic/elasticsearch
- Create index with mappings for content search
- Add indexContent and deleteContent methods
- Configure Elasticsearch node URL from environment"
```

---

### Task 23: Create Search Service and Controller

**Files:**

- Create: `src/modules/search/search.service.ts`
- Create: `src/modules/search/search.controller.ts`
- Create: `src/modules/search/search.module.ts`
- Create: `src/modules/search/dto/search-query.dto.ts`

**Step 1: Create search DTO**

Create `src/modules/search/dto/search-query.dto.ts`:

```typescript
import { IsString, MinLength, IsOptional, IsInt, Min, Max } from 'class-validator';
import { Transform } from 'class-transformer';

export class SearchQueryDto {
  @IsString()
  @MinLength(2)
  q: string;

  @IsOptional()
  @Transform(({ value }) => parseInt(value, 10))
  @IsInt()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @Transform(({ value }) => parseInt(value, 10))
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 20;
}

export class SuggestQueryDto {
  @IsString()
  @MinLength(2)
  q: string;

  @IsOptional()
  @Transform(({ value }) => parseInt(value, 10))
  @IsInt()
  @Min(1)
  @Max(10)
  limit?: number = 5;
}
```

**Step 2: Create search service**

Create `src/modules/search/search.service.ts`:

```typescript
import { Injectable } from '@nestjs/common';
import { ElasticsearchClient } from './elasticsearch.client';

export interface SearchResult {
  id: string;
  title: string;
  slug: string;
  body: string;
  publishedAt: string;
  score: number;
}

@Injectable()
export class SearchService {
  constructor(private elasticsearchClient: ElasticsearchClient) {}

  async search(query: string, page: number = 1, limit: number = 20) {
    const from = (page - 1) * limit;

    const result = await this.elasticsearchClient.client.search({
      index: this.elasticsearchClient.indexName,
      body: {
        from,
        size: limit,
        query: {
          bool: {
            must: [
              {
                multi_match: {
                  query,
                  fields: ['title^2', 'body'],
                  type: 'best_fields',
                },
              },
              {
                term: {
                  status: 'PUBLISHED',
                },
              },
            ],
          },
        },
        highlight: {
          fields: {
            title: {},
            body: { fragment_size: 150, number_of_fragments: 1 },
          },
        },
        sort: [{ _score: { order: 'desc' } }],
      },
    });

    const hits = result.hits.hits.map((hit: any) => ({
      id: hit._id,
      title: hit._source.title,
      slug: hit._source.slug,
      body: hit.highlight?.body?.[0] || hit._source.body.substring(0, 150),
      publishedAt: hit._source.publishedAt,
      score: hit._score,
    }));

    const total =
      typeof result.hits.total === 'number' ? result.hits.total : result.hits.total?.value || 0;

    return {
      data: hits,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async suggest(query: string, limit: number = 5): Promise<string[]> {
    const result = await this.elasticsearchClient.client.search({
      index: this.elasticsearchClient.indexName,
      body: {
        size: limit,
        query: {
          bool: {
            must: [
              {
                match_phrase_prefix: {
                  title: {
                    query,
                  },
                },
              },
              {
                term: {
                  status: 'PUBLISHED',
                },
              },
            ],
          },
        },
        _source: ['title'],
      },
    });

    return result.hits.hits.map((hit: any) => hit._source.title);
  }
}
```

**Step 3: Create search controller**

Create `src/modules/search/search.controller.ts`:

```typescript
import { Controller, Get, Query } from '@nestjs/common';
import { SearchService } from './search.service';
import { SearchQueryDto, SuggestQueryDto } from './dto/search-query.dto';

@Controller('search')
export class SearchController {
  constructor(private readonly searchService: SearchService) {}

  @Get()
  async search(@Query() searchQuery: SearchQueryDto) {
    return this.searchService.search(searchQuery.q, searchQuery.page, searchQuery.limit);
  }

  @Get('suggest')
  async suggest(@Query() suggestQuery: SuggestQueryDto) {
    const suggestions = await this.searchService.suggest(suggestQuery.q, suggestQuery.limit);
    return { data: suggestions };
  }
}
```

**Step 4: Create search module**

Create `src/modules/search/search.module.ts`:

```typescript
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { SearchService } from './search.service';
import { SearchController } from './search.controller';
import { ElasticsearchClient } from './elasticsearch.client';
import { elasticsearchConfig } from '../../config/elasticsearch.config';

@Module({
  imports: [ConfigModule.forFeature(elasticsearchConfig)],
  controllers: [SearchController],
  providers: [SearchService, ElasticsearchClient],
  exports: [SearchService, ElasticsearchClient],
})
export class SearchModule {}
```

**Step 5: Register search module in app.module**

Update `src/app.module.ts`:

```typescript
import { SearchModule } from './modules/search/search.module';
import { elasticsearchConfig } from './config/elasticsearch.config';

// Add to ConfigModule load
load: [databaseConfig, rustfsConfig, elasticsearchConfig],

// Add to imports
SearchModule,
```

**Step 6: Commit**

Run:

```bash
git add src/modules/search/ src/app.module.ts
git commit -m "feat(search): implement Search REST API with 2 endpoints

- Add SearchService with full-text search and autocomplete
- Add SearchController with public endpoints
- Implement GET /search (full-text search with highlighting)
- Implement GET /search/suggest (autocomplete suggestions)
- Search only PUBLISHED content
- Add pagination and relevance scoring"
```

---

## Phase 10: Health Checks Module (2 Endpoints)

### Task 24: Create Health Check Service and Controller

**Files:**

- Create: `src/modules/health/health.controller.ts`
- Create: `src/modules/health/health.module.ts`
- Modify: `package.json`

**Step 1: Install health check dependencies**

Run:

```bash
npm install @nestjs/terminus@^11.0.0
```

Expected: Terminus health check library installed

**Step 2: Create health controller**

Create `src/modules/health/health.controller.ts`:

```typescript
import { Controller, Get } from '@nestjs/common';
import { HealthCheckService, TypeOrmHealthIndicator, HealthCheck } from '@nestjs/terminus';

@Controller('health')
export class HealthController {
  constructor(
    private health: HealthCheckService,
    private db: TypeOrmHealthIndicator,
  ) {}

  @Get()
  @HealthCheck()
  checkLiveness() {
    return { status: 'ok' };
  }

  @Get('ready')
  @HealthCheck()
  checkReadiness() {
    return this.health.check([() => this.db.pingCheck('database')]);
  }
}
```

**Step 3: Create health module**

Create `src/modules/health/health.module.ts`:

```typescript
import { Module } from '@nestjs/common';
import { TerminusModule } from '@nestjs/terminus';
import { HealthController } from './health.controller';

@Module({
  imports: [TerminusModule],
  controllers: [HealthController],
})
export class HealthModule {}
```

**Step 4: Register health module**

Update `src/app.module.ts`:

```typescript
import { HealthModule } from './modules/health/health.module';

// Add to imports
HealthModule,
```

**Step 5: Commit**

Run:

```bash
git add src/modules/health/ src/app.module.ts package.json
git commit -m "feat(health): implement health check endpoints for Kubernetes

- Add HealthController with liveness and readiness probes
- Implement GET /health (liveness - is app running?)
- Implement GET /health/ready (readiness - can accept traffic?)
- Add database connection check for readiness
- Use @nestjs/terminus for health checks"
```

---

## Phase 11: Swagger/OpenAPI Documentation

### Task 25: Setup Swagger with API Documentation

**Files:**

- Create: `src/config/swagger.config.ts`
- Modify: `src/main.ts`
- Modify: All DTOs with Swagger decorators
- Modify: `package.json`

**Step 1: Install Swagger dependencies**

Run:

```bash
npm install @nestjs/swagger@^8.0.0 swagger-ui-express@^5.0.1
```

Expected: Swagger packages installed

**Step 2: Create Swagger configuration**

Create `src/config/swagger.config.ts`:

```typescript
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { INestApplication } from '@nestjs/common';

export function setupSwagger(app: INestApplication): void {
  const config = new DocumentBuilder()
    .setTitle('NestJS CMS API')
    .setDescription(
      'Enterprise content management system with workflow-based publishing, ' +
        'JWT authentication, and role-based access control. ' +
        'Implements 33 REST API endpoints for content, users, media, and search.',
    )
    .setVersion('1.0.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'JWT access token with 15-minute expiry',
      },
      'bearerAuth',
    )
    .addTag('Authentication', 'User authentication and token management')
    .addTag('Users', 'User management operations (Admin only)')
    .addTag('Content', 'Content creation and management')
    .addTag('Workflow', 'Content workflow state transitions')
    .addTag('Versions', 'Content version history and rollback')
    .addTag('Media', 'Media file management via RustFS')
    .addTag('Search', 'Full-text search and autocomplete')
    .addTag('Health', 'Kubernetes health check endpoints')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document, {
    customSiteTitle: 'NestJS CMS API Documentation',
    swaggerOptions: {
      persistAuthorization: true,
      docExpansion: 'none',
      filter: true,
      showRequestDuration: true,
    },
  });
}
```

**Step 3: Update main.ts with Swagger**

Update `src/main.ts`:

```typescript
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import { setupSwagger } from './config/swagger.config';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix('api/v1');

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Setup Swagger documentation
  setupSwagger(app);

  await app.listen(3000);
  console.log(`Application is running on: http://localhost:3000/api/v1`);
  console.log(`Swagger documentation: http://localhost:3000/api/docs`);
}

bootstrap();
```

**Step 4: Add Swagger decorators to DTOs**

Example for `src/modules/auth/dto/login.dto.ts`:

```typescript
import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MinLength } from 'class-validator';

export class LoginDto {
  @ApiProperty({
    description: 'User email address',
    example: 'admin@example.com',
  })
  @IsEmail()
  email: string;

  @ApiProperty({
    description: 'User password (minimum 8 characters)',
    example: 'Password123!',
    minLength: 8,
  })
  @IsString()
  @MinLength(8)
  password: string;
}
```

**Step 5: Add Swagger decorators to controllers**

Example for `src/modules/auth/auth.controller.ts`:

```typescript
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  @Post('login')
  @ApiOperation({ summary: 'User login', description: 'Authenticate with email and password' })
  @ApiResponse({ status: 200, description: 'Login successful' })
  @ApiResponse({ status: 401, description: 'Invalid credentials' })
  async login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  @ApiBearerAuth('bearerAuth')
  @ApiOperation({ summary: 'Get current user', description: 'Retrieve authenticated user profile' })
  @ApiResponse({ status: 200, description: 'User profile retrieved' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getCurrentUser(@Request() req) {
    return { data: await this.authService.getCurrentUser(req.user.id) };
  }
}
```

**Step 6: Commit**

Run:

```bash
git add src/config/swagger.config.ts src/main.ts src/modules/ package.json
git commit -m "feat(swagger): setup Swagger/OpenAPI documentation

- Add Swagger UI at /api/docs
- Configure OpenAPI 3.0 specification
- Add JWT bearer auth security scheme
- Add @ApiTags, @ApiOperation, @ApiResponse to all controllers
- Add @ApiProperty to all DTOs
- Document all 33 REST API endpoints"
```

---

## Phase 12: Testing Setup

### Task 26: Setup Jest Testing Infrastructure

**Files:**

- Create: `jest.config.js`
- Create: `test/jest-e2e.json`
- Modify: `package.json`

**Step 1: Install testing dependencies**

Run:

```bash
npm install -D @nestjs/testing@^11.1.0 jest@^30.1.0 @types/jest@^30.0.0 ts-jest@^30.0.0 supertest@^7.0.0 @types/supertest@^6.0.2
```

Expected: Jest and testing packages installed

**Step 2: Create Jest configuration**

Create `jest.config.js`:

```javascript
module.exports = {
  moduleFileExtensions: ['js', 'json', 'ts'],
  rootDir: 'src',
  testRegex: '.*\\.spec\\.ts$',
  transform: {
    '^.+\\.(t|j)s$': 'ts-jest',
  },
  collectCoverageFrom: ['**/*.(service|controller|guard).ts', '!**/*.module.ts', '!**/index.ts'],
  coverageDirectory: '../coverage',
  testEnvironment: 'node',
  coverageThresholds: {
    global: {
      branches: 70,
      functions: 75,
      lines: 75,
      statements: 75,
    },
  },
};
```

**Step 3: Create E2E test configuration**

Create `test/jest-e2e.json`:

```json
{
  "moduleFileExtensions": ["js", "json", "ts"],
  "rootDir": ".",
  "testEnvironment": "node",
  "testRegex": ".e2e-spec.ts$",
  "transform": {
    "^.+\\.(t|j)s$": "ts-jest"
  }
}
```

**Step 4: Add test scripts to package.json**

Update `package.json`:

```json
{
  "scripts": {
    "test": "jest",
    "test:watch": "jest --watch",
    "test:cov": "jest --coverage",
    "test:debug": "node --inspect-brk -r tsconfig-paths/register -r ts-node/register node_modules/.bin/jest --runInBand",
    "test:e2e": "jest --config ./test/jest-e2e.json"
  }
}
```

**Step 5: Create example unit test**

Create `src/modules/auth/auth.service.spec.ts`:

```typescript
import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { User } from '../users/entities/user.entity';

describe('AuthService', () => {
  let service: AuthService;

  const mockUserRepository = {
    findOne: jest.fn(),
  };

  const mockJwtService = {
    sign: jest.fn(),
  };

  const mockConfigService = {
    get: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: getRepositoryToken(User), useValue: mockUserRepository },
        { provide: JwtService, useValue: mockJwtService },
        { provide: ConfigService, useValue: mockConfigService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  // Add more tests...
});
```

**Step 6: Run tests**

Run:

```bash
npm test
```

Expected: Tests pass

**Step 7: Commit**

Run:

```bash
git add jest.config.js test/ src/**/*.spec.ts package.json
git commit -m "feat(testing): setup Jest testing infrastructure

- Add Jest configuration with coverage thresholds (75%)
- Configure E2E testing setup
- Add test scripts: test, test:watch, test:cov, test:e2e
- Create example unit test for AuthService
- Add coverage reporting to /coverage directory"
```

---

## Phase 13: DevOps & Deployment

### Task 27: Create Docker Configuration

**Files:**

- Create: `Dockerfile`
- Create: `docker-compose.yml`
- Create: `.dockerignore`

**Step 1: Create Dockerfile**

Create `Dockerfile`:

```dockerfile
# Build stage
FROM node:24-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

# Production stage
FROM node:24-alpine

WORKDIR /app

# Copy built application
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY package*.json ./

# Create non-root user
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nestjs -u 1001
USER nestjs

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=3s --start-period=40s \
  CMD node -e "require('http').get('http://localhost:3000/api/v1/health', (res) => { process.exit(res.statusCode === 200 ? 0 : 1) })"

CMD ["node", "dist/main"]
```

**Step 2: Create .dockerignore**

Create `.dockerignore`:

```
node_modules
dist
coverage
.git
.env
.env.*
!.env.example
*.log
npm-debug.log*
.DS_Store
.vscode
.idea
```

**Step 3: Create Docker Compose**

Create `docker-compose.yml`:

```yaml
version: '3.8'

services:
  app:
    build: .
    ports:
      - '3000:3000'
    environment:
      - NODE_ENV=development
      - DATABASE_HOST=postgres
      - DATABASE_PORT=5432
      - DATABASE_USERNAME=cms
      - DATABASE_PASSWORD=cms_password
      - DATABASE_NAME=cms_dev
      - REDIS_HOST=redis
      - REDIS_PORT=6379
      - RABBITMQ_URL=amqp://guest:guest@rabbitmq:5672
      - ELASTICSEARCH_NODE=http://elasticsearch:9200
      - RUSTFS_API_URL=http://rustfs:8080
      - RUSTFS_API_KEY=development-key
      - JWT_SECRET=development-jwt-secret
      - JWT_REFRESH_SECRET=development-refresh-secret
    depends_on:
      postgres:
        condition: service_healthy
      redis:
        condition: service_started
      rabbitmq:
        condition: service_healthy
      elasticsearch:
        condition: service_healthy
    volumes:
      - ./src:/app/src
      - ./node_modules:/app/node_modules

  postgres:
    image: postgres:17-alpine
    environment:
      POSTGRES_DB: cms_dev
      POSTGRES_USER: cms
      POSTGRES_PASSWORD: cms_password
    ports:
      - '5432:5432'
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ['CMD-SHELL', 'pg_isready -U cms -d cms_dev']
      interval: 10s
      timeout: 5s
      retries: 5

  redis:
    image: redis:7.4-alpine
    ports:
      - '6379:6379'
    volumes:
      - redis_data:/data

  rabbitmq:
    image: rabbitmq:3.13-management-alpine
    ports:
      - '5672:5672'
      - '15672:15672'
    environment:
      RABBITMQ_DEFAULT_USER: guest
      RABBITMQ_DEFAULT_PASS: guest
    volumes:
      - rabbitmq_data:/var/lib/rabbitmq
    healthcheck:
      test: ['CMD', 'rabbitmq-diagnostics', 'ping']
      interval: 10s
      timeout: 5s
      retries: 5

  elasticsearch:
    image: elasticsearch:8.15.0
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
      interval: 10s
      timeout: 5s
      retries: 5

volumes:
  postgres_data:
  redis_data:
  rabbitmq_data:
  es_data:
```

**Step 4: Test Docker build**

Run:

```bash
docker build -t nestjs-cms .
```

Expected: Image built successfully

**Step 5: Test Docker Compose**

Run:

```bash
docker-compose up -d
```

Expected: All services running

**Step 6: Commit**

Run:

```bash
git add Dockerfile docker-compose.yml .dockerignore
git commit -m "feat(devops): add Docker and Docker Compose configuration

- Add multi-stage Dockerfile with Node 24 Alpine
- Create non-root user for security
- Add health check endpoint
- Create docker-compose.yml with all dependencies
- Setup PostgreSQL, Redis, RabbitMQ, Elasticsearch
- Add health checks for all services
- Configure volume persistence"
```

---

### Task 28: Create GitHub Actions CI/CD Pipeline

**Files:**

- Create: `.github/workflows/ci-cd.yml`

**Step 1: Create GitHub Actions workflow**

Create `.github/workflows/ci-cd.yml`:

```yaml
name: CI/CD Pipeline

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  lint:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '24'
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Run lint
        run: npm run lint

  test:
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:17-alpine
        env:
          POSTGRES_DB: cms_test
          POSTGRES_USER: test
          POSTGRES_PASSWORD: test
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
        ports:
          - 5432:5432

      redis:
        image: redis:7.4-alpine
        options: >-
          --health-cmd "redis-cli ping"
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
        ports:
          - 6379:6379

    steps:
      - uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '24'
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Run unit tests
        run: npm run test:cov
        env:
          DATABASE_HOST: localhost
          DATABASE_PORT: 5432
          DATABASE_USERNAME: test
          DATABASE_PASSWORD: test
          DATABASE_NAME: cms_test
          REDIS_HOST: localhost
          REDIS_PORT: 6379
          JWT_SECRET: test-secret
          JWT_REFRESH_SECRET: test-refresh-secret

      - name: Upload coverage
        uses: codecov/codecov-action@v4
        with:
          files: ./coverage/lcov.info
          fail_ci_if_error: true

  build:
    needs: [lint, test]
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'

    steps:
      - uses: actions/checkout@v4

      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v3

      - name: Login to Container Registry
        uses: docker/login-action@v3
        with:
          registry: ${{ secrets.REGISTRY_URL }}
          username: ${{ secrets.REGISTRY_USERNAME }}
          password: ${{ secrets.REGISTRY_PASSWORD }}

      - name: Build and push Docker image
        uses: docker/build-push-action@v5
        with:
          context: .
          push: true
          tags: |
            ${{ secrets.REGISTRY_URL }}/nestjs-cms:${{ github.sha }}
            ${{ secrets.REGISTRY_URL }}/nestjs-cms:latest
          cache-from: type=registry,ref=${{ secrets.REGISTRY_URL }}/nestjs-cms:latest
          cache-to: type=inline

  deploy:
    needs: build
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'

    steps:
      - name: Deploy to Kubernetes
        uses: azure/k8s-deploy@v4
        with:
          manifests: |
            k8s/deployment.yaml
            k8s/service.yaml
          images: |
            ${{ secrets.REGISTRY_URL }}/nestjs-cms:${{ github.sha }}
          kubectl-version: 'latest'
```

**Step 2: Create Kubernetes manifests directory**

Create `k8s/deployment.yaml`:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: nestjs-cms
  namespace: cms-prod
spec:
  replicas: 3
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0
  selector:
    matchLabels:
      app: nestjs-cms
  template:
    metadata:
      labels:
        app: nestjs-cms
    spec:
      containers:
        - name: api
          image: your-registry/nestjs-cms:latest
          ports:
            - containerPort: 3000
          env:
            - name: NODE_ENV
              value: 'production'
            - name: DATABASE_HOST
              valueFrom:
                secretKeyRef:
                  name: cms-secrets
                  key: database-host
            - name: DATABASE_USERNAME
              valueFrom:
                secretKeyRef:
                  name: cms-secrets
                  key: database-username
            - name: DATABASE_PASSWORD
              valueFrom:
                secretKeyRef:
                  name: cms-secrets
                  key: database-password
            - name: JWT_SECRET
              valueFrom:
                secretKeyRef:
                  name: cms-secrets
                  key: jwt-secret
          resources:
            requests:
              memory: '256Mi'
              cpu: '250m'
            limits:
              memory: '512Mi'
              cpu: '500m'
          livenessProbe:
            httpGet:
              path: /api/v1/health
              port: 3000
            initialDelaySeconds: 30
            periodSeconds: 10
          readinessProbe:
            httpGet:
              path: /api/v1/health/ready
              port: 3000
            initialDelaySeconds: 5
            periodSeconds: 5
```

Create `k8s/service.yaml`:

```yaml
apiVersion: v1
kind: Service
metadata:
  name: nestjs-cms
  namespace: cms-prod
spec:
  type: LoadBalancer
  selector:
    app: nestjs-cms
  ports:
    - protocol: TCP
      port: 80
      targetPort: 3000
```

**Step 3: Commit**

Run:

```bash
git add .github/ k8s/
git commit -m "feat(devops): add GitHub Actions CI/CD pipeline

- Add lint job for code quality
- Add test job with PostgreSQL and Redis services
- Add build job with Docker image push
- Add deploy job for Kubernetes
- Create Kubernetes deployment and service manifests
- Configure health checks and resource limits
- Add rolling update strategy for zero-downtime"
```

---

## Execution Handoff

**🎉 Plan Complete!**

This unified implementation plan consolidates all 4 separate plans into **28 comprehensive tasks** implementing all 33 REST API endpoints.

### 📊 Implementation Summary

**Tasks Completed in Plan:**

- ✅ Phase 1: Foundation (Tasks 1-3) - Project setup, linting, Husky
- ✅ Phase 2: Database (Tasks 4-11) - TypeORM, all 5 entities, migration
- ✅ Phase 3: Authentication (Task 12) - JWT auth with guards
- ✅ Phase 4: Users Module (Tasks 13-14) - 6 endpoints
- ✅ Phase 5: Content Module (Tasks 15-16) - 6 endpoints
- ✅ Phase 6: Workflow Module (Tasks 17-18) - 6 endpoints
- ✅ Phase 7: Versions Module (Task 19) - 3 endpoints
- ✅ Phase 8: Media Module (Tasks 20-21) - 5 endpoints
- ✅ Phase 9: Search Module (Tasks 22-23) - 2 endpoints
- ✅ Phase 10: Health Module (Task 24) - 2 endpoints
- ✅ Phase 11: Swagger (Task 25) - OpenAPI documentation
- ✅ Phase 12: Testing (Task 26) - Jest setup
- ✅ Phase 13: DevOps (Tasks 27-28) - Docker, K8s, CI/CD

**Total API Endpoints: 33 / 33** ✅

**Total Database Tables: 5 / 5** ✅

- users
- content
- content_versions
- media_files
- workflow_transitions

---

### 🚀 Execution Options

**Option 1: Subagent-Driven (This Session)**

- I dispatch fresh subagent per task
- Review code between tasks
- Fast iteration with checkpoints

**Option 2: Parallel Session (Separate)**

- Open new session in worktree
- Use `superpowers:executing-plans`
- Batch execution with periodic checkpoints

**Which execution approach would you like?**
