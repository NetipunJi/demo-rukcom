# DBML Database Schema Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Implement TypeORM entities matching the DBML schema with enums, relationships, indexes, and generate database migration.

**Architecture:** Create TypeORM entities for all 5 tables (users, content, content_versions, media_files, workflow_transitions) with proper decorators, relationships, and indexes matching the DBML specification. Generate and run migration to create database schema.

**Tech Stack:** TypeORM 0.3.x, PostgreSQL 17, NestJS 11.x, Jest 30.x

---

## Task 1: Create Enums

**Files:**

- Modify: `src/common/constants/roles.enum.ts` (already exists)
- Create: `src/common/constants/content-status.enum.ts`

**Step 1: Verify roles enum exists**

Run:

```bash
cat src/common/constants/roles.enum.ts
```

Expected: File exists with ADMIN, EDITOR, VIEWER values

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

**Step 3: Verify enum exports**

Run:

```bash
node -e "console.log(require('./dist/common/constants/roles.enum').Role)"
```

Expected: Compile error (need to build first - that's fine)

**Step 4: Commit**

Run:

```bash
git add src/common/constants/content-status.enum.ts
git commit -m "feat(schema): add ContentStatus enum for workflow states

- Add DRAFT, IN_REVIEW, APPROVED, SCHEDULED, PUBLISHED
- Matches DBML schema specification"
```

---

## Task 2: Create User Entity (Already Exists - Verify Only)

**Files:**

- Verify: `src/modules/users/entities/user.entity.ts`

**Step 1: Verify User entity matches DBML**

Run:

```bash
cat src/modules/users/entities/user.entity.ts
```

Expected fields:

- id (uuid, primary)
- email (unique, varchar 255)
- password_hash (varchar 255)
- first_name (varchar 100)
- last_name (varchar 100)
- role (enum)
- is_active (boolean, default true)
- created_at (timestamp)
- updated_at (timestamp)

Expected indexes:

- email index
- role index
- (is_active, role) composite index (may need to add)

**Step 2: Add missing composite index if needed**

If composite index missing, modify `src/modules/users/entities/user.entity.ts`:

Add before the class definition:

```typescript
@Index('idx_users_active_role', ['isActive', 'role'])
```

**Step 3: Verify and commit if changes made**

If changes made:

```bash
git add src/modules/users/entities/user.entity.ts
git commit -m "feat(schema): add composite index for active users by role"
```

---

## Task 3: Create Content Entity

**Files:**

- Create: `src/modules/content/entities/content.entity.ts`

**Step 1: Write entity test**

Create `src/modules/content/entities/content.entity.spec.ts`:

```typescript
import { Content } from './content.entity';
import { ContentStatus } from '../../../common/constants/content-status.enum';

describe('Content Entity', () => {
  it('should create content instance with metadata', () => {
    const content = new Content();
    content.title = 'Test Article';
    content.slug = 'test-article';
    content.body = 'Content body';
    content.status = ContentStatus.DRAFT;
    content.metadata = { tags: ['test'], category: 'tutorial' };

    expect(content.title).toBe('Test Article');
    expect(content.slug).toBe('test-article');
    expect(content.status).toBe(ContentStatus.DRAFT);
    expect(content.metadata.tags).toEqual(['test']);
  });

  it('should have default metadata as empty object', () => {
    const content = new Content();
    expect(content.metadata).toEqual({});
  });
});
```

**Step 2: Run test to verify it fails**

Run:

```bash
npm test -- content.entity.spec.ts
```

Expected: FAIL - "Cannot find module './content.entity'"

**Step 3: Create Content entity**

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
import { User } from '../../users/entities/user.entity';
import { ContentVersion } from './content-version.entity';
import { ContentStatus } from '../../../common/constants/content-status.enum';

@Entity('content')
@Index('idx_content_slug', ['slug'], { unique: true })
@Index('idx_content_status', ['status'])
@Index('idx_content_author', ['authorId'])
@Index('idx_content_published_at', ['publishedAt'])
@Index('idx_content_status_published', ['status', 'publishedAt'])
export class Content {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 500, nullable: false })
  title: string;

  @Column({ type: 'varchar', length: 500, nullable: false, unique: true })
  slug: string;

  @Column({ type: 'text', nullable: true })
  body: string;

  @Column({ type: 'jsonb', default: {} })
  metadata: Record<string, any>;

  @Column({
    type: 'enum',
    enum: ContentStatus,
    nullable: false,
  })
  status: ContentStatus;

  @Column({ name: 'published_version_id', type: 'uuid', nullable: true })
  publishedVersionId: string;

  @ManyToOne(() => ContentVersion, { nullable: true })
  @JoinColumn({ name: 'published_version_id' })
  publishedVersion: ContentVersion;

  @Column({ name: 'author_id', type: 'uuid', nullable: false })
  authorId: string;

  @ManyToOne(() => User, { onDelete: 'RESTRICT', nullable: false })
  @JoinColumn({ name: 'author_id' })
  author: User;

  @Column({ name: 'reviewer_id', type: 'uuid', nullable: true })
  reviewerId: string;

  @ManyToOne(() => User, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'reviewer_id' })
  reviewer: User;

  @Column({ name: 'approver_id', type: 'uuid', nullable: true })
  approverId: string;

  @ManyToOne(() => User, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'approver_id' })
  approver: User;

  @Column({ name: 'scheduled_publish_at', type: 'timestamp', nullable: true })
  scheduledPublishAt: Date;

  @Column({ name: 'published_at', type: 'timestamp', nullable: true })
  publishedAt: Date;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
```

**Step 4: Run test to verify it passes**

Run:

```bash
npm test -- content.entity.spec.ts
```

Expected: PASS (2 tests)

**Step 5: Commit**

Run:

```bash
git add src/modules/content/entities/content.entity.ts src/modules/content/entities/content.entity.spec.ts
git commit -m "feat(schema): add Content entity with workflow support

- Add Content entity matching DBML schema
- Include JSONB metadata field
- Add ContentStatus enum column
- Define relationships: author, reviewer, approver, publishedVersion
- Add indexes: slug, status, author, published_at, composite
- Add entity tests for metadata handling"
```

---

## Task 4: Create ContentVersion Entity

**Files:**

- Create: `src/modules/content/entities/content-version.entity.ts`

**Step 1: Write entity test**

Create `src/modules/content/entities/content-version.entity.spec.ts`:

```typescript
import { ContentVersion } from './content-version.entity';

describe('ContentVersion Entity', () => {
  it('should create version with snapshot', () => {
    const version = new ContentVersion();
    version.versionNumber = 1;
    version.title = 'Version Title';
    version.body = 'Version body';
    version.metadata = { tags: ['v1'] };
    version.snapshot = {
      title: 'Snapshot title',
      body: 'Snapshot body',
      status: 'DRAFT',
    };

    expect(version.versionNumber).toBe(1);
    expect(version.snapshot.status).toBe('DRAFT');
  });
});
```

**Step 2: Run test to verify it fails**

Run:

```bash
npm test -- content-version.entity.spec.ts
```

Expected: FAIL - "Cannot find module './content-version.entity'"

**Step 3: Create ContentVersion entity**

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
@Index('idx_content_versions_unique', ['contentId', 'versionNumber'], {
  unique: true,
})
@Index('idx_versions_content_time', ['contentId', 'createdAt'])
export class ContentVersion {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'content_id', type: 'uuid', nullable: false })
  contentId: string;

  @ManyToOne(() => Content, { onDelete: 'CASCADE', nullable: false })
  @JoinColumn({ name: 'content_id' })
  content: Content;

  @Column({ name: 'version_number', type: 'integer', nullable: false })
  versionNumber: number;

  @Column({ type: 'varchar', length: 500, nullable: false })
  title: string;

  @Column({ type: 'text', nullable: true })
  body: string;

  @Column({ type: 'jsonb', default: {} })
  metadata: Record<string, any>;

  @Column({ type: 'jsonb', nullable: false })
  snapshot: Record<string, any>;

  @Column({ name: 'created_by', type: 'uuid', nullable: false })
  createdBy: string;

  @ManyToOne(() => User, { onDelete: 'RESTRICT', nullable: false })
  @JoinColumn({ name: 'created_by' })
  creator: User;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
```

**Step 4: Run test to verify it passes**

Run:

```bash
npm test -- content-version.entity.spec.ts
```

Expected: PASS

**Step 5: Commit**

Run:

```bash
git add src/modules/content/entities/content-version.entity.ts src/modules/content/entities/content-version.entity.spec.ts
git commit -m "feat(schema): add ContentVersion entity for version history

- Add immutable version history support
- Unique constraint on (content_id, version_number)
- JSONB snapshot field for complete content state
- Relationship to Content (CASCADE delete)
- Relationship to User creator (RESTRICT delete)
- Composite indexes for version queries"
```

---

## Task 5: Create MediaFile Entity

**Files:**

- Create: `src/modules/media/entities/media-file.entity.ts`

**Step 1: Create media module directory**

Run:

```bash
mkdir -p src/modules/media/entities
```

**Step 2: Write entity test**

Create `src/modules/media/entities/media-file.entity.spec.ts`:

```typescript
import { MediaFile } from './media-file.entity';

describe('MediaFile Entity', () => {
  it('should create media file with RustFS references', () => {
    const media = new MediaFile();
    media.filename = 'abc123.jpg';
    media.originalFilename = 'photo.jpg';
    media.mimeType = 'image/jpeg';
    media.sizeBytes = 102400;
    media.rustfsPath = '/uploads/2026/02/abc123.jpg';
    media.rustfsId = 'rustfs-file-id-123';

    expect(media.filename).toBe('abc123.jpg');
    expect(media.originalFilename).toBe('photo.jpg');
    expect(media.mimeType).toBe('image/jpeg');
    expect(media.sizeBytes).toBe(102400);
  });
});
```

**Step 3: Run test to verify it fails**

Run:

```bash
npm test -- media-file.entity.spec.ts
```

Expected: FAIL - "Cannot find module './media-file.entity'"

**Step 4: Create MediaFile entity**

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

  @Column({ type: 'varchar', length: 255, nullable: false })
  filename: string;

  @Column({ name: 'original_filename', type: 'varchar', length: 255, nullable: false })
  originalFilename: string;

  @Column({ name: 'mime_type', type: 'varchar', length: 100, nullable: false })
  mimeType: string;

  @Column({ name: 'size_bytes', type: 'bigint', nullable: false })
  sizeBytes: number;

  @Column({ name: 'rustfs_path', type: 'varchar', length: 500, nullable: false })
  rustfsPath: string;

  @Column({ name: 'rustfs_id', type: 'varchar', length: 255, nullable: false })
  rustfsId: string;

  @Column({ name: 'uploaded_by', type: 'uuid', nullable: false })
  uploadedBy: string;

  @ManyToOne(() => User, { onDelete: 'RESTRICT', nullable: false })
  @JoinColumn({ name: 'uploaded_by' })
  uploader: User;

  @Column({ name: 'content_id', type: 'uuid', nullable: true })
  contentId: string;

  @ManyToOne(() => Content, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'content_id' })
  content: Content;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
```

**Step 5: Run test to verify it passes**

Run:

```bash
npm test -- media-file.entity.spec.ts
```

Expected: PASS

**Step 6: Commit**

Run:

```bash
git add src/modules/media/entities/media-file.entity.ts src/modules/media/entities/media-file.entity.spec.ts
git commit -m "feat(schema): add MediaFile entity for RustFS integration

- Add media file metadata entity
- RustFS path and ID references
- Relationships: uploader (RESTRICT), content (SET NULL)
- Indexes for content, uploader, and mime type queries
- Support for distributed file storage"
```

---

## Task 6: Create WorkflowTransition Entity

**Files:**

- Create: `src/modules/content/entities/workflow-transition.entity.ts`

**Step 1: Write entity test**

Create `src/modules/content/entities/workflow-transition.entity.spec.ts`:

```typescript
import { WorkflowTransition } from './workflow-transition.entity';
import { ContentStatus } from '../../../common/constants/content-status.enum';

describe('WorkflowTransition Entity', () => {
  it('should create workflow transition audit record', () => {
    const transition = new WorkflowTransition();
    transition.fromStatus = ContentStatus.DRAFT;
    transition.toStatus = ContentStatus.IN_REVIEW;
    transition.comment = 'Ready for review';

    expect(transition.fromStatus).toBe(ContentStatus.DRAFT);
    expect(transition.toStatus).toBe(ContentStatus.IN_REVIEW);
    expect(transition.comment).toBe('Ready for review');
  });
});
```

**Step 2: Run test to verify it fails**

Run:

```bash
npm test -- workflow-transition.entity.spec.ts
```

Expected: FAIL - "Cannot find module './workflow-transition.entity'"

**Step 3: Create WorkflowTransition entity**

Create `src/modules/content/entities/workflow-transition.entity.ts`:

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
import { ContentStatus } from '../../../common/constants/content-status.enum';

@Entity('workflow_transitions')
@Index('idx_transitions_content_time', ['contentId', 'createdAt'])
@Index('idx_transitions_user', ['performedBy'])
@Index('idx_transitions_to_status', ['toStatus'])
export class WorkflowTransition {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'content_id', type: 'uuid', nullable: false })
  contentId: string;

  @ManyToOne(() => Content, { onDelete: 'CASCADE', nullable: false })
  @JoinColumn({ name: 'content_id' })
  content: Content;

  @Column({
    name: 'from_status',
    type: 'enum',
    enum: ContentStatus,
    nullable: false,
  })
  fromStatus: ContentStatus;

  @Column({
    name: 'to_status',
    type: 'enum',
    enum: ContentStatus,
    nullable: false,
  })
  toStatus: ContentStatus;

  @Column({ name: 'performed_by', type: 'uuid', nullable: false })
  performedBy: string;

  @ManyToOne(() => User, { onDelete: 'RESTRICT', nullable: false })
  @JoinColumn({ name: 'performed_by' })
  performer: User;

  @Column({ type: 'text', nullable: true })
  comment: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
```

**Step 4: Run test to verify it passes**

Run:

```bash
npm test -- workflow-transition.entity.spec.ts
```

Expected: PASS

**Step 5: Commit**

Run:

```bash
git add src/modules/content/entities/workflow-transition.entity.ts src/modules/content/entities/workflow-transition.entity.spec.ts
git commit -m "feat(schema): add WorkflowTransition entity for audit trail

- Add immutable workflow transition audit log
- Track status changes with user and timestamp
- Relationships: content (CASCADE), performer (RESTRICT)
- Indexes for audit queries and analytics
- Support for compliance and tracking"
```

---

## Task 7: Update TypeORM Configuration

**Files:**

- Modify: `src/config/typeorm.config.ts`

**Step 1: Add GIN index support for JSONB**

Modify `src/config/typeorm.config.ts`:

Find the current configuration and add the metadata index creation for PostgreSQL:

```typescript
import { DataSource } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { config } from 'dotenv';
import { User } from '../modules/users/entities/user.entity';
import { Content } from '../modules/content/entities/content.entity';
import { ContentVersion } from '../modules/content/entities/content-version.entity';
import { MediaFile } from '../modules/media/entities/media-file.entity';
import { WorkflowTransition } from '../modules/content/entities/workflow-transition.entity';

config();

const configService = new ConfigService();

export default new DataSource({
  type: 'postgres',
  host: configService.get('DATABASE_HOST'),
  port: configService.get('DATABASE_PORT'),
  username: configService.get('DATABASE_USER'),
  password: configService.get('DATABASE_PASSWORD'),
  database: configService.get('DATABASE_NAME'),
  entities: [User, Content, ContentVersion, MediaFile, WorkflowTransition],
  migrations: ['src/migrations/*.ts'],
  synchronize: false,
});
```

**Step 2: Add GIN index to Content entity**

Modify `src/modules/content/entities/content.entity.ts`:

Add GIN index for metadata (PostgreSQL specific):

```typescript
@Index('idx_content_metadata', ['metadata'], { synchronize: false })
```

Note: Add `{ synchronize: false }` because TypeORM doesn't auto-create GIN indexes. We'll create it manually in migration.

**Step 3: Verify configuration**

Run:

```bash
npm run build
```

Expected: Build succeeds

**Step 4: Commit**

Run:

```bash
git add src/config/typeorm.config.ts src/modules/content/entities/content.entity.ts
git commit -m "feat(schema): update TypeORM config with all entities

- Add Content, ContentVersion, MediaFile, WorkflowTransition to entities
- Prepare for GIN index on JSONB metadata field
- Update imports for all schema entities"
```

---

## Task 8: Generate Initial Migration

**Files:**

- Create: `src/migrations/[timestamp]-InitialSchema.ts`

**Step 1: Ensure database is running**

Run:

```bash
docker-compose up -d postgres
```

Expected: PostgreSQL container running

**Step 2: Generate migration from entities**

Run:

```bash
npm run migration:generate -- src/migrations/InitialSchema
```

Expected: Migration file created in `src/migrations/`

**Step 3: Review generated migration**

Run:

```bash
ls -la src/migrations/
```

Expected: File like `1708099200000-InitialSchema.ts` exists

**Step 4: Add GIN index to migration manually**

Edit the generated migration file, add in the `up` method after table creation:

```typescript
// Add GIN index for JSONB metadata
await queryRunner.query(`
  CREATE INDEX idx_content_metadata ON content USING GIN (metadata);
`);
```

Add in the `down` method:

```typescript
// Drop GIN index
await queryRunner.query(`DROP INDEX IF EXISTS idx_content_metadata;`);
```

**Step 5: Commit migration**

Run:

```bash
git add src/migrations/
git commit -m "feat(schema): add initial database migration

- Generate migration from TypeORM entities
- Create all 5 tables: users, content, content_versions, media_files, workflow_transitions
- Add all foreign key relationships with delete actions
- Add all indexes including composite and GIN
- Add role_enum and content_status_enum types"
```

---

## Task 9: Run Migration and Verify Schema

**Files:**

- Test: Database schema validation

**Step 1: Run migration**

Run:

```bash
npm run migration:run
```

Expected: Migration runs successfully, tables created

**Step 2: Verify tables exist**

Run:

```bash
docker-compose exec postgres psql -U cms -d cms_dev -c "\dt"
```

Expected: Lists 5 tables:

- users
- content
- content_versions
- media_files
- workflow_transitions

**Step 3: Verify indexes exist**

Run:

```bash
docker-compose exec postgres psql -U cms -d cms_dev -c "\d content"
```

Expected: Shows all indexes including:

- idx_content_slug (unique)
- idx_content_status
- idx_content_author
- idx_content_published_at
- idx_content_metadata (gin)
- idx_content_status_published (composite)

**Step 4: Verify foreign keys**

Run:

```bash
docker-compose exec postgres psql -U cms -d cms_dev -c "\d content" | grep FOREIGN
```

Expected: Shows foreign keys to users table

**Step 5: Verify enums**

Run:

```bash
docker-compose exec postgres psql -U cms -d cms_dev -c "\dT+"
```

Expected: Shows role_enum and content_status_enum types

**Step 6: Document verification**

Create verification note:

```bash
echo "Schema verification passed on $(date)" >> docs/database/migration-log.md
```

**Step 7: Commit verification log**

Run:

```bash
git add docs/database/migration-log.md
git commit -m "docs(schema): add migration verification log

- Verified all tables created
- Verified all indexes including GIN
- Verified foreign key relationships
- Verified enum types"
```

---

## Task 10: Create Schema Diagram from DBML

**Files:**

- Create: `docs/database/schema-diagram.png`

**Step 1: Visit dbdiagram.io**

Open browser: https://dbdiagram.io/

**Step 2: Load DBML schema**

Copy contents of `docs/database/database.dbml` and paste into dbdiagram.io editor

**Step 3: Generate diagram**

Click "Export" → "PNG Image"

Expected: ER diagram generated with all tables and relationships

**Step 4: Save diagram**

Save to: `docs/database/schema-diagram.png`

**Step 5: Add diagram to README**

Modify `README.md`:

Add in "Project Structure" section:

```markdown
## 📊 Database Schema

See the complete ER diagram: [Schema Diagram](docs/database/schema-diagram.png)

**Tables:**

- `users` - Authentication and RBAC
- `content` - CMS with workflow states
- `content_versions` - Version history
- `media_files` - RustFS file metadata
- `workflow_transitions` - Audit trail

**Format:** DBML specification in `docs/database/database.dbml`
```

**Step 6: Commit diagram**

Run:

```bash
git add docs/database/schema-diagram.png README.md
git commit -m "docs(schema): add ER diagram from DBML

- Generate visual schema diagram from dbdiagram.io
- Add diagram reference to README
- Provide visual overview of database structure"
```

---

## Task 11: Add Schema Validation Tests

**Files:**

- Create: `test/schema-validation.e2e-spec.ts`

**Step 1: Write schema validation test**

Create `test/schema-validation.e2e-spec.ts`:

```typescript
import { Test, TestingModule } from '@nestjs/testing';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { User } from '../src/modules/users/entities/user.entity';
import { Content } from '../src/modules/content/entities/content.entity';
import { ContentVersion } from '../src/modules/content/entities/content-version.entity';
import { MediaFile } from '../src/modules/media/entities/media-file.entity';
import { WorkflowTransition } from '../src/modules/content/entities/workflow-transition.entity';

describe('Database Schema Validation (e2e)', () => {
  let dataSource: DataSource;
  let module: TestingModule;

  beforeAll(async () => {
    module = await Test.createTestingModule({
      imports: [
        TypeOrmModule.forRoot({
          type: 'postgres',
          host: process.env.DATABASE_HOST || 'localhost',
          port: parseInt(process.env.DATABASE_PORT) || 5432,
          username: process.env.DATABASE_USER || 'cms',
          password: process.env.DATABASE_PASSWORD || 'cms_password',
          database: process.env.DATABASE_NAME || 'cms_test',
          entities: [User, Content, ContentVersion, MediaFile, WorkflowTransition],
          synchronize: false,
        }),
      ],
    }).compile();

    dataSource = module.get<DataSource>(DataSource);
  });

  afterAll(async () => {
    await dataSource.destroy();
    await module.close();
  });

  it('should have users table', async () => {
    const result = await dataSource.query(
      `SELECT table_name FROM information_schema.tables WHERE table_name = 'users'`,
    );
    expect(result.length).toBe(1);
  });

  it('should have content table', async () => {
    const result = await dataSource.query(
      `SELECT table_name FROM information_schema.tables WHERE table_name = 'content'`,
    );
    expect(result.length).toBe(1);
  });

  it('should have content_versions table', async () => {
    const result = await dataSource.query(
      `SELECT table_name FROM information_schema.tables WHERE table_name = 'content_versions'`,
    );
    expect(result.length).toBe(1);
  });

  it('should have media_files table', async () => {
    const result = await dataSource.query(
      `SELECT table_name FROM information_schema.tables WHERE table_name = 'media_files'`,
    );
    expect(result.length).toBe(1);
  });

  it('should have workflow_transitions table', async () => {
    const result = await dataSource.query(
      `SELECT table_name FROM information_schema.tables WHERE table_name = 'workflow_transitions'`,
    );
    expect(result.length).toBe(1);
  });

  it('should have GIN index on content metadata', async () => {
    const result = await dataSource.query(
      `SELECT indexname FROM pg_indexes WHERE tablename = 'content' AND indexname = 'idx_content_metadata'`,
    );
    expect(result.length).toBe(1);
  });

  it('should have composite index on content status and published_at', async () => {
    const result = await dataSource.query(
      `SELECT indexname FROM pg_indexes WHERE tablename = 'content' AND indexname = 'idx_content_status_published'`,
    );
    expect(result.length).toBe(1);
  });

  it('should have role_enum type', async () => {
    const result = await dataSource.query(
      `SELECT typname FROM pg_type WHERE typname = 'role_enum'`,
    );
    expect(result.length).toBe(1);
  });

  it('should have content_status_enum type', async () => {
    const result = await dataSource.query(
      `SELECT typname FROM pg_type WHERE typname = 'content_status_enum'`,
    );
    expect(result.length).toBe(1);
  });
});
```

**Step 2: Run schema validation tests**

Run:

```bash
npm run test:e2e -- schema-validation.e2e-spec.ts
```

Expected: All tests pass (10 tests)

**Step 3: Commit schema validation tests**

Run:

```bash
git add test/schema-validation.e2e-spec.ts
git commit -m "test(schema): add database schema validation tests

- Validate all 5 tables exist
- Verify GIN index on metadata
- Verify composite indexes
- Verify enum types created
- E2E tests for schema integrity"
```

---

## Completion Checklist

✅ **Enums Created**

- ContentStatus enum added
- Roles enum verified

✅ **Entities Created**

- User entity verified
- Content entity with JSONB metadata
- ContentVersion with version snapshots
- MediaFile with RustFS references
- WorkflowTransition for audit trail

✅ **Relationships Defined**

- All foreign keys with proper delete actions
- RESTRICT for audit trail preservation
- SET NULL for optional relationships
- CASCADE for dependent data

✅ **Indexes Created**

- Single-column indexes
- Composite indexes
- GIN index for JSONB queries
- Unique constraints

✅ **Migration Generated**

- Initial migration created
- All tables and relationships
- Manual GIN index addition
- Migration successfully run

✅ **Validation Complete**

- Schema validation tests pass
- All tables exist in database
- All indexes created
- All enums defined

✅ **Documentation**

- DBML schema maintained
- ER diagram generated
- README updated
- Migration log created

---

## Next Steps

After completing this plan:

1. **Test entity relationships** - Create integration tests for entity operations
2. **Add seed data** - Create seed migration for development data
3. **Implement services** - Build services using these entities
4. **Add DTOs** - Create DTOs matching entity structure
5. **Implement API endpoints** - Build controllers using entities

---

## Rollback Procedure

If migration fails or needs rollback:

```bash
# Revert last migration
npm run migration:revert

# Drop all tables and start fresh
docker-compose exec postgres psql -U cms -d cms_dev -c "DROP SCHEMA public CASCADE; CREATE SCHEMA public;"

# Re-run migration
npm run migration:run
```
