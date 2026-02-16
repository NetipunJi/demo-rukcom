# NestJS CMS Backend Design

**Date:** 2026-02-16
**Status:** Approved
**Architecture:** Clean Modular Monolith

## Overview

Enterprise content management system with complex publishing workflow, built on NestJS with TypeORM, PostgreSQL, Redis, RabbitMQ, and RustFS for distributed file storage. Deployed on Kubernetes.

## Requirements Summary

- **Domain:** Content management with documents, media, and publishing workflows
- **Scale:** Small (<100 concurrent users, <10K documents)
- **Workflow:** Draft → Review → Approval → Scheduled → Published with version history
- **Roles:** Admin, Editor, Viewer
- **Auth:** JWT-based authentication
- **Architecture:** Single-tenant monolithic API with modular structure
- **API:** REST only
- **Search:** External search engine (Elasticsearch/MeiliSearch)
- **Media:** Basic upload/download via RustFS distributed file system

## Technology Stack

- **Framework:** NestJS (Node.js 24 LTS)
- **ORM:** TypeORM with PostgreSQL 17
- **Logging:** Pino (structured JSON logs)
- **Testing:** Jest (unit, integration, e2e)
- **Cache:** Redis 7.4
- **Message Queue:** RabbitMQ 3.13
- **File Storage:** RustFS (high-performance distributed file system)
- **Search:** Elasticsearch 8.15 (or MeiliSearch alternative)
- **Deployment:** Kubernetes (self-hosted)
- **CI/CD:** GitHub Actions

---

## 1. Project Structure

```
src/
├── main.ts                          # Bootstrap application
├── app.module.ts                    # Root module
├── config/                          # Configuration
│   ├── database.config.ts
│   ├── redis.config.ts
│   ├── rabbitmq.config.ts
│   └── rustfs.config.ts
├── common/                          # Shared utilities
│   ├── decorators/
│   ├── filters/                     # Global exception filters
│   ├── guards/
│   ├── interceptors/
│   ├── pipes/
│   └── constants/
├── modules/
│   ├── auth/                        # JWT authentication
│   │   ├── auth.controller.ts
│   │   ├── auth.service.ts
│   │   ├── jwt.strategy.ts
│   │   ├── guards/
│   │   └── decorators/
│   ├── users/                       # User management & roles
│   │   ├── entities/user.entity.ts
│   │   ├── users.controller.ts
│   │   ├── users.service.ts
│   │   └── dto/
│   ├── content/                     # Core content management
│   │   ├── entities/
│   │   │   ├── content.entity.ts
│   │   │   └── content-version.entity.ts
│   │   ├── content.controller.ts
│   │   ├── content.service.ts
│   │   └── dto/
│   ├── media/                       # RustFS file operations
│   │   ├── media.controller.ts
│   │   ├── media.service.ts
│   │   ├── rustfs.client.ts
│   │   └── dto/
│   ├── workflow/                    # State machine for publishing
│   │   ├── workflow.service.ts
│   │   ├── state-machine.ts
│   │   └── events/
│   ├── search/                      # Elasticsearch integration
│   │   ├── search.service.ts
│   │   ├── indexing.service.ts
│   │   └── dto/
│   ├── notifications/               # Email & system notifications
│   │   ├── notifications.service.ts
│   │   ├── templates/
│   │   └── dto/
│   └── jobs/                        # RabbitMQ consumers
│       ├── jobs.module.ts
│       ├── email.consumer.ts
│       ├── indexing.consumer.ts
│       └── media-upload.consumer.ts
└── database/
    └── migrations/                  # TypeORM migrations
```

**Architectural Decisions:**
- **Module isolation:** Each module owns its domain logic, entities, and DTOs
- **Shared common layer:** Guards, filters, interceptors used across modules
- **Configuration-driven:** All external services configured via environment variables
- **Jobs as consumers:** Background workers in dedicated module, scale independently in k8s

---

## 2. Data Model

### Core Entities

**Users Table:**
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  role VARCHAR(20) NOT NULL CHECK (role IN ('ADMIN', 'EDITOR', 'VIEWER')),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
```

**Content Table:**
```sql
CREATE TABLE content (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(500) NOT NULL,
  slug VARCHAR(500) UNIQUE NOT NULL,
  body TEXT,
  metadata JSONB DEFAULT '{}',
  status VARCHAR(20) NOT NULL CHECK (status IN ('DRAFT', 'IN_REVIEW', 'APPROVED', 'SCHEDULED', 'PUBLISHED')),
  published_version_id UUID REFERENCES content_versions(id),
  author_id UUID NOT NULL REFERENCES users(id),
  reviewer_id UUID REFERENCES users(id),
  approver_id UUID REFERENCES users(id),
  scheduled_publish_at TIMESTAMP,
  published_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_content_status ON content(status);
CREATE INDEX idx_content_author ON content(author_id);
CREATE INDEX idx_content_published_at ON content(published_at);
CREATE INDEX idx_content_slug ON content(slug);
CREATE INDEX idx_content_metadata ON content USING GIN(metadata);
```

**Content Versions Table (Immutable History):**
```sql
CREATE TABLE content_versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  content_id UUID NOT NULL REFERENCES content(id) ON DELETE CASCADE,
  version_number INTEGER NOT NULL,
  title VARCHAR(500) NOT NULL,
  body TEXT,
  metadata JSONB DEFAULT '{}',
  snapshot JSONB NOT NULL,
  created_by UUID NOT NULL REFERENCES users(id),
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(content_id, version_number)
);

CREATE INDEX idx_versions_content ON content_versions(content_id, version_number DESC);
```

**Media Files Table:**
```sql
CREATE TABLE media_files (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  filename VARCHAR(255) NOT NULL,
  original_filename VARCHAR(255) NOT NULL,
  mime_type VARCHAR(100) NOT NULL,
  size_bytes BIGINT NOT NULL,
  rustfs_path VARCHAR(500) NOT NULL,
  rustfs_id VARCHAR(255) NOT NULL,
  uploaded_by UUID NOT NULL REFERENCES users(id),
  content_id UUID REFERENCES content(id),
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_media_content ON media_files(content_id);
CREATE INDEX idx_media_uploader ON media_files(uploaded_by);
```

**Workflow Transitions Table (Audit Log):**
```sql
CREATE TABLE workflow_transitions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  content_id UUID NOT NULL REFERENCES content(id) ON DELETE CASCADE,
  from_status VARCHAR(20) NOT NULL,
  to_status VARCHAR(20) NOT NULL,
  performed_by UUID NOT NULL REFERENCES users(id),
  comment TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_transitions_content ON workflow_transitions(content_id, created_at DESC);
```

**Design Rationale:**
- **Immutable versions:** Every save creates new version, supports rollback
- **JSONB metadata:** Flexible content attributes without schema changes
- **Audit trail:** workflow_transitions tracks all state changes
- **UUID primary keys:** Distributed-friendly, no collision risk

---

## 3. Authentication & Authorization

### JWT Authentication Flow

**1. Login:**
- `POST /api/v1/auth/login` → email/password
- Returns: `{ access_token, refresh_token, user }`
- **Access token:** 15min expiry, payload: `{ userId, email, role }`
- **Refresh token:** 7 days, stored in Redis with user mapping

**2. Token Refresh:**
- `POST /api/v1/auth/refresh` → refresh_token
- Validates against Redis, issues new access_token
- Refresh token rotation for security

**3. Logout:**
- `POST /api/v1/auth/logout` → invalidates refresh token in Redis

### Authorization Strategy

**Role-Based Access Control (RBAC):**

| Action | ADMIN | EDITOR | VIEWER |
|--------|-------|--------|--------|
| Create content | ✅ | ✅ | ❌ |
| Edit own content | ✅ | ✅ | ❌ |
| Edit any content | ✅ | ❌ | ❌ |
| Review content | ✅ | ✅ | ❌ |
| Approve content | ✅ | ❌ | ❌ |
| Publish content | ✅ | ❌ | ❌ |
| View content | ✅ | ✅ | ✅ |
| Manage users | ✅ | ❌ | ❌ |

**Implementation:**
```typescript
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN', 'EDITOR')
@Post('content')
createContent() { ... }

// Resource-level authorization
@IsOwner('content')  // Checks content.author_id === currentUser.id or isAdmin
@Put('content/:id')
updateContent() { ... }
```

**Redis Token Storage:**
```
Key: refresh_token:{token_hash}
Value: { userId, issuedAt, expiresAt }
TTL: 7 days
```

**Security Measures:**
- Passwords hashed with bcrypt (rounds: 10)
- Refresh tokens hashed before Redis storage
- Rate limiting on login endpoint (5 attempts/15min via Redis)
- JWT secret from environment variable (never hardcoded)

---

## 4. Content Workflow Engine

### State Machine

```
DRAFT ──────→ IN_REVIEW ──────→ APPROVED ──────→ SCHEDULED ──────→ PUBLISHED
  ↑              ↑                  ↑                ↑
  └──────────────┴──────────────────┴────────────────┘
                (reject transitions back to DRAFT)
```

### Allowed Transitions

| From | To | Who | Conditions |
|------|-------|-----|------------|
| DRAFT | IN_REVIEW | Editor/Admin | - |
| IN_REVIEW | APPROVED | Editor/Admin | Cannot approve own content |
| IN_REVIEW | DRAFT | Editor/Admin | Rejection with comment |
| APPROVED | SCHEDULED | Admin only | Requires `scheduled_publish_at` |
| APPROVED | PUBLISHED | Admin only | Immediate publish |
| SCHEDULED | PUBLISHED | System cron | Automated at scheduled time |
| ANY | DRAFT | Admin only | Emergency rollback |

### Transition Logic

1. **Validate:** Check user permissions + current state
2. **Create version:** Snapshot current content to `content_versions`
3. **Update status:** Atomic database transaction
4. **Log transition:** Record in `workflow_transitions` table
5. **Emit event:** Publish to RabbitMQ for side effects

### Side Effects (via RabbitMQ)

- `content.published` → Index in Elasticsearch + Send notifications
- `content.scheduled` → Create scheduled job
- `content.reviewed` → Notify author
- `content.approved` → Notify author + notify admin

### Scheduled Publishing

- **Cron job:** Runs every minute via NestJS `@Cron('* * * * *')`
- **Query:** `status = SCHEDULED AND scheduled_publish_at <= NOW()`
- **Action:** Transition each to PUBLISHED
- **Events:** Emit publish events for indexing/notifications

### Version History

- Every transition creates immutable snapshot in `content_versions`
- `GET /api/v1/content/:id/versions` - List all versions
- `GET /api/v1/content/:id/versions/:versionId` - View specific version
- `POST /api/v1/content/:id/versions/:versionId/restore` - Rollback (Admin only, creates new DRAFT)

### Validation Rules

- Cannot approve your own content (`reviewer_id ≠ author_id`)
- Cannot transition from PUBLISHED back to DRAFT (except Admin emergency)
- Scheduled date must be future timestamp

---

## 5. External Service Integration

### RustFS Client

**Interface:**
```typescript
class RustFSClient {
  async upload(file: Buffer, metadata: FileMetadata): Promise<RustFSFile>
  async download(fileId: string): Promise<Stream>
  async delete(fileId: string): Promise<void>
  async getMetadata(fileId: string): Promise<FileMetadata>
}
```

**Integration:**
- HTTP REST client to RustFS API endpoints
- Configuration: `RUSTFS_API_URL`, `RUSTFS_API_KEY` from env
- Retry logic with exponential backoff (3 attempts, 100ms → 200ms → 400ms)
- Stream uploads/downloads for large files
- Store RustFS file ID + path in PostgreSQL `media_files` table

---

### Redis Usage

**1. Session/Token Storage:**
```
refresh_token:{hash} → { userId, expiresAt }
TTL: 7 days
```

**2. Caching (Cache-Aside Pattern):**
```
content:published → List of published content IDs (TTL: 5min)
content:{id} → Cached content entity (TTL: 5min)
user:{id} → Cached user entity (TTL: 5min)
```

**3. Rate Limiting:**
```
rate_limit:login:{ip} → attempt count (TTL: 15min)
```

**Strategy:**
- Check cache → Miss → Load from DB → Store in cache
- Invalidate on write operations
- Library: `ioredis` for Redis client

---

### RabbitMQ Architecture

**Exchanges & Queues:**
```
Exchange: content.events (topic exchange)
├── Queue: search.indexing
│   └── Routing key: content.published
├── Queue: email.notifications
│   └── Routing keys: content.*, user.*
└── Queue: media.processing
    └── Routing key: media.uploaded
```

**Message Format:**
```json
{
  "eventType": "content.published",
  "timestamp": "2026-02-16T10:30:00Z",
  "payload": {
    "contentId": "uuid",
    "userId": "uuid",
    "title": "Article Title"
  },
  "metadata": {
    "correlationId": "uuid"
  }
}
```

**Consumer Configuration:**
- Prefetch: 10 messages
- Manual acknowledgment (ack after successful processing)
- Dead letter queue for failed messages
- Retry with exponential backoff (max 3 attempts)

**Job Types:**
- **Email jobs:** Send notifications to users (via SendGrid/SES/SMTP)
- **Indexing jobs:** Update Elasticsearch with content changes
- **Scheduled publish:** Cron-triggered workflow transitions

---

### Elasticsearch Integration

**Index Structure:**
```json
{
  "index": "content",
  "mappings": {
    "properties": {
      "id": { "type": "keyword" },
      "title": { "type": "text", "analyzer": "standard" },
      "body": { "type": "text", "analyzer": "standard" },
      "slug": { "type": "keyword" },
      "author": { "type": "keyword" },
      "status": { "type": "keyword" },
      "published_at": { "type": "date" },
      "metadata": { "type": "object", "enabled": true }
    }
  }
}
```

**Indexing Strategy:**
- Only PUBLISHED content indexed in Elasticsearch
- Async indexing via RabbitMQ event consumers
- Bulk indexing for initial data load (`_bulk` API)
- Full-text search on `title` + `body` fields

**Search Features:**
- Full-text search with relevance scoring
- Faceted filtering (by author, date range, metadata fields)
- Pagination with `search_after` for deep paging (better than offset)
- Highlighting matched terms in results

**Alternative:** MeiliSearch for simpler setup and instant search UX

---

## 6. REST API Design

### API Conventions

- **Base path:** `/api/v1`
- **Versioning:** URL-based for future compatibility
- **Methods:** GET, POST, PUT, PATCH, DELETE
- **Format:** JSON request/response
- **Pagination:** `?page=1&limit=20` (default: 20, max: 100)
- **Filtering:** `?status=PUBLISHED&author=uuid`
- **Sorting:** `?sort=-created_at` (- prefix for descending)

### Endpoints

**Authentication:**
```
POST   /api/v1/auth/register          # Register new user (Admin only)
POST   /api/v1/auth/login             # Login, get tokens
POST   /api/v1/auth/refresh           # Refresh access token
POST   /api/v1/auth/logout            # Invalidate refresh token
GET    /api/v1/auth/me                # Get current user profile
```

**Users:**
```
GET    /api/v1/users                  # List users (Admin only)
GET    /api/v1/users/:id              # Get user by ID
PUT    /api/v1/users/:id              # Update user (Admin or self)
DELETE /api/v1/users/:id              # Delete user (Admin only)
PATCH  /api/v1/users/:id/role         # Change role (Admin only)
```

**Content:**
```
GET    /api/v1/content                # List content (filtered by permissions)
POST   /api/v1/content                # Create new content
GET    /api/v1/content/:id            # Get content by ID
PUT    /api/v1/content/:id            # Update content
DELETE /api/v1/content/:id            # Delete content (Admin or owner)
GET    /api/v1/content/slug/:slug     # Get content by slug (public)
```

**Content Workflow:**
```
POST   /api/v1/content/:id/submit-review       # DRAFT → IN_REVIEW
POST   /api/v1/content/:id/approve             # IN_REVIEW → APPROVED
POST   /api/v1/content/:id/reject              # IN_REVIEW → DRAFT
POST   /api/v1/content/:id/schedule            # APPROVED → SCHEDULED
POST   /api/v1/content/:id/publish             # APPROVED/SCHEDULED → PUBLISHED
GET    /api/v1/content/:id/transitions         # Get workflow history
```

**Content Versions:**
```
GET    /api/v1/content/:id/versions            # List all versions
GET    /api/v1/content/:id/versions/:versionId # Get specific version
POST   /api/v1/content/:id/versions/:versionId/restore  # Restore version
```

**Media:**
```
POST   /api/v1/media/upload           # Upload file to RustFS
GET    /api/v1/media/:id              # Get media metadata
GET    /api/v1/media/:id/download     # Download file from RustFS
DELETE /api/v1/media/:id              # Delete file (Admin or uploader)
GET    /api/v1/media                  # List media files
```

**Search:**
```
GET    /api/v1/search?q=query         # Full-text search
GET    /api/v1/search/suggest?q=query # Search suggestions/autocomplete
```

### Response Formats

**Success (200/201):**
```json
{
  "data": { ...entity or array... },
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 150
  }
}
```

**Error (4xx/5xx):**
```json
{
  "statusCode": 400,
  "message": "Validation failed",
  "errors": [
    { "field": "title", "message": "Title is required" }
  ],
  "timestamp": "2026-02-16T10:30:00Z",
  "path": "/api/v1/content"
}
```

---

## 7. Error Handling & Logging

### Pino Logger Configuration

```typescript
{
  level: process.env.LOG_LEVEL || 'info',
  transport: {
    target: 'pino-pretty',  // Development only
    options: { colorize: true }
  },
  serializers: {
    req: pino.stdSerializers.req,
    res: pino.stdSerializers.res,
    err: pino.stdSerializers.err
  }
}
```

**Log Levels:**
- `error` - Application errors, exceptions
- `warn` - Degraded functionality, retries
- `info` - Important business events (content published, user registered)
- `debug` - Detailed diagnostic info
- `trace` - Very verbose, disabled in production

**Contextual Logging:**
```typescript
constructor(private readonly logger: PinoLogger) {
  this.logger.setContext(ContentService.name);
}

this.logger.info({ contentId, userId }, 'Content published');
```

**Request Logging:**
- Auto-log all HTTP requests: method, url, status, duration, userId
- Request ID in headers (`X-Request-ID`) for distributed tracing
- Sensitive data filtering (passwords, tokens) in logs

---

### Exception Handling

**Global Exception Filter:**
```typescript
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    // Log error with stack trace
    // Return standardized error response
    // Different handling for HttpException vs unknown errors
  }
}
```

**Custom Exceptions:**
```typescript
ContentNotFoundException extends NotFoundException
WorkflowTransitionException extends BadRequestException
InsufficientPermissionsException extends ForbiddenException
RustFSConnectionException extends ServiceUnavailableException
```

**Retry Logic:**
- RustFS operations: 3 attempts with exponential backoff
- Elasticsearch indexing: Queue to dead letter if fails after retries
- RabbitMQ: Automatic requeue with max attempts
- Database deadlocks: Automatic retry in TypeORM

**Monitoring Integration:**
- Structured JSON logs → stdout (captured by k8s)
- Error rate metrics exposed via `/metrics` endpoint (Prometheus format)
- Health check endpoints:
  - `GET /health` - Liveness probe (is app running?)
  - `GET /health/ready` - Readiness probe (can accept traffic? checks DB, Redis, RabbitMQ)

---

## 8. Testing Strategy

### Test Pyramid

```
        E2E Tests (10%)
           /\
          /  \
    Integration (30%)
        /      \
       /________\
    Unit Tests (60%)
```

### 1. Unit Tests

**Coverage Targets:**
- Services: 80%+ (business logic)
- Controllers: 70%+ (request handling)
- Utilities: 90%+ (pure functions)

**Approach:**
```typescript
describe('ContentService', () => {
  let service: ContentService;
  let mockRepository: MockType<Repository<Content>>;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        ContentService,
        { provide: getRepositoryToken(Content), useFactory: mockRepository }
      ]
    }).compile();

    service = module.get<ContentService>(ContentService);
  });

  it('should create content with DRAFT status', async () => { ... });
  it('should throw when user lacks permission', async () => { ... });
});
```

**Focus Areas:**
- Business logic correctness
- Validation rules
- Permission checks
- Error handling
- Edge cases

---

### 2. Integration Tests

**Database Integration:**
```typescript
beforeAll(async () => {
  testModule = await Test.createTestingModule({
    imports: [
      TypeOrmModule.forRoot({ ...testDbConfig }),
      ContentModule
    ]
  }).compile();

  await testModule.get(Connection).runMigrations();
});

afterEach(async () => {
  await testModule.get(Connection).synchronize(true);
});
```

**Test Scenarios:**
- Workflow state transitions with real DB
- Content versioning creates correct snapshots
- Complex queries with joins
- Transaction rollback on errors
- Concurrent update handling

**External Service Mocking:**
- RustFS: Mock HTTP client responses
- RabbitMQ: Use memory transport for tests
- Redis: Use `ioredis-mock`
- Elasticsearch: Mock client or use testcontainers

---

### 3. E2E Tests

**Full API Testing:**
```typescript
describe('Content Publishing Flow (e2e)', () => {
  let app: INestApplication;
  let editorToken: string;
  let adminToken: string;

  it('should complete full publishing workflow', async () => {
    // 1. Editor creates content
    const created = await request(app.getHttpServer())
      .post('/api/v1/content')
      .set('Authorization', `Bearer ${editorToken}`)
      .send({ title: 'Test', body: 'Content' })
      .expect(201);

    // 2. Submit for review
    await request(app.getHttpServer())
      .post(`/api/v1/content/${created.body.data.id}/submit-review`)
      .set('Authorization', `Bearer ${editorToken}`)
      .expect(200);

    // 3. Admin approves and publishes
    await request(app.getHttpServer())
      .post(`/api/v1/content/${created.body.data.id}/approve`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);

    const published = await request(app.getHttpServer())
      .post(`/api/v1/content/${created.body.data.id}/publish`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);

    expect(published.body.data.status).toBe('PUBLISHED');
  });
});
```

---

### Test Configuration

**Jest Config:**
```javascript
{
  moduleFileExtensions: ['js', 'json', 'ts'],
  rootDir: 'src',
  testRegex: '.*\\.spec\\.ts$',
  transform: { '^.+\\.(t|j)s$': 'ts-jest' },
  collectCoverageFrom: ['**/*.(service|controller|guard).ts'],
  coverageDirectory: '../coverage',
  coverageThresholds: {
    global: {
      branches: 70,
      functions: 75,
      lines: 75,
      statements: 75
    }
  },
  testEnvironment: 'node'
}
```

**CI Pipeline:**
- Run unit tests on every commit
- Run integration tests on PR
- Run E2E tests before merge to main
- Fail build if coverage drops below thresholds

---

## 9. DevOps & Deployment

### Docker Setup

**Multi-Stage Dockerfile:**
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
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY package*.json ./
USER node
EXPOSE 3000
CMD ["node", "dist/main"]
```

**Docker Compose (Local Development):**
```yaml
version: '3.8'
services:
  app:
    build: .
    ports: ["3000:3000"]
    environment:
      - DATABASE_URL=postgresql://cms:cms_password@postgres:5432/cms_dev
      - REDIS_URL=redis://redis:6379
      - RABBITMQ_URL=amqp://guest:guest@rabbitmq:5672
    depends_on:
      - postgres
      - redis
      - rabbitmq
      - elasticsearch

  postgres:
    image: postgres:17-alpine
    environment:
      POSTGRES_DB: cms_dev
      POSTGRES_USER: cms
      POSTGRES_PASSWORD: cms_password
    volumes:
      - postgres_data:/var/lib/postgresql/data

  redis:
    image: redis:7.4-alpine

  rabbitmq:
    image: rabbitmq:3.13-management-alpine
    ports: ["5672:5672", "15672:15672"]

  elasticsearch:
    image: elasticsearch:8.15.0
    environment:
      - discovery.type=single-node
      - xpack.security.enabled=false
    volumes:
      - es_data:/usr/share/elasticsearch/data

volumes:
  postgres_data:
  es_data:
```

---

### Kubernetes Deployment

**Architecture:**
```
                    ┌─────────────────┐
                    │   Ingress       │
                    │  (nginx/traefik)│
                    └────────┬────────┘
                             │
                    ┌────────▼────────┐
                    │   Service       │
                    │  (LoadBalancer) │
                    └────────┬────────┘
                             │
          ┌──────────────────┼──────────────────┐
          │                  │                  │
    ┌─────▼─────┐      ┌─────▼─────┐     ┌─────▼─────┐
    │  API Pod  │      │  API Pod  │     │  API Pod  │
    │ (NestJS)  │      │ (NestJS)  │     │ (NestJS)  │
    └───────────┘      └───────────┘     └───────────┘
```

**Key Manifests:**

**Deployment (api-deployment.yaml):**
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: cms-api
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
      app: cms-api
  template:
    metadata:
      labels:
        app: cms-api
    spec:
      containers:
      - name: api
        image: your-registry/cms-api:latest
        ports:
        - containerPort: 3000
        env:
        - name: DATABASE_URL
          valueFrom:
            secretKeyRef:
              name: cms-secrets
              key: database-url
        - name: REDIS_URL
          valueFrom:
            configMapKeyRef:
              name: cms-config
              key: redis-url
        resources:
          requests:
            memory: "256Mi"
            cpu: "250m"
          limits:
            memory: "512Mi"
            cpu: "500m"
        livenessProbe:
          httpGet:
            path: /health
            port: 3000
          initialDelaySeconds: 30
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /health/ready
            port: 3000
          initialDelaySeconds: 5
          periodSeconds: 5
```

**ConfigMap & Secrets:**
- **ConfigMap:** Non-sensitive config (service URLs, feature flags)
- **Secrets:** Database credentials, JWT secret, API keys (RustFS, Elasticsearch)
- Mounted as environment variables

**Persistent Storage:**
- PostgreSQL: PersistentVolumeClaim (10Gi, ReadWriteOnce)
- Redis: Ephemeral or small PVC (2Gi) for AOF persistence
- RabbitMQ: PVC for message durability (5Gi)

---

### CI/CD Pipeline (GitHub Actions)

**Workflow (.github/workflows/ci-cd.yml):**

```yaml
name: CI/CD Pipeline

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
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
      redis:
        image: redis:7.4-alpine

    steps:
      - uses: actions/checkout@v4

      - name: Setup Node
        uses: actions/setup-node@v4
        with:
          node-version: '24'
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Lint
        run: npm run lint

      - name: Unit tests
        run: npm run test:cov

      - name: Integration tests
        run: npm run test:integration
        env:
          DATABASE_URL: postgresql://test:test@localhost:5432/cms_test
          REDIS_URL: redis://localhost:6379

      - name: Upload coverage
        uses: codecov/codecov-action@v3

  build:
    needs: test
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'

    steps:
      - uses: actions/checkout@v4

      - name: Build Docker image
        run: docker build -t your-registry/cms-api:${{ github.sha }} .

      - name: Push to registry
        run: |
          docker login -u ${{ secrets.REGISTRY_USERNAME }} -p ${{ secrets.REGISTRY_PASSWORD }}
          docker push your-registry/cms-api:${{ github.sha }}
          docker tag your-registry/cms-api:${{ github.sha }} your-registry/cms-api:latest
          docker push your-registry/cms-api:latest

  deploy:
    needs: build
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'

    steps:
      - name: Setup kubectl
        uses: azure/setup-kubectl@v3

      - name: Configure kubeconfig
        run: |
          echo "${{ secrets.KUBECONFIG }}" | base64 -d > kubeconfig
          export KUBECONFIG=./kubeconfig

      - name: Deploy to k8s
        run: |
          kubectl set image deployment/cms-api api=your-registry/cms-api:${{ github.sha }} -n cms-prod
          kubectl rollout status deployment/cms-api -n cms-prod
```

**Deployment Strategy:**
- **Rolling update:** Zero-downtime deployments
- **Health checks:** Readiness probes prevent traffic to unhealthy pods
- **Rollback:** `kubectl rollout undo deployment/cms-api` if deployment fails

---

### Environment Configuration

**Development (Local Docker Compose):**
- Hot reload enabled
- Detailed logging (debug level)
- Mock external services when possible
- Test data seeding

**Staging (k8s namespace: cms-staging):**
- Mirrors production setup
- Separate databases
- Integration testing environment
- 2 replicas

**Production (k8s namespace: cms-prod):**
- 3+ replicas for HA
- Resource limits enforced
- Production logging (info level, JSON to stdout)
- Metrics exposed for Prometheus
- Alerts configured (via Alertmanager)

**Database Migrations:**
- Run migrations as k8s Job before deployment
- Job runs: `npm run migration:run`
- Deployment waits for migration completion

---

### Monitoring & Observability

**Health Checks:**
- `/health` - Liveness (is app running?)
- `/health/ready` - Readiness (can accept traffic? checks DB, Redis, RabbitMQ connections)

**Metrics Endpoint:**
- `/metrics` - Prometheus format
- Metrics: Request rate, error rate, latency (p50, p95, p99), active connections
- Scraped by Prometheus in k8s cluster

**Logging:**
- Structured JSON logs to stdout
- Captured by k8s → Centralized logging (Loki, ELK, or cloud provider)
- Include: `requestId`, `userId`, `correlationId` for distributed tracing

**Recommended Additions (Future):**
- Grafana dashboards for visualization
- Sentry for error tracking and alerting
- Distributed tracing (Jaeger/Tempo) for complex request flows

---

## Implementation Phases

### Phase 1: Foundation (Week 1-2)
- Project scaffolding with NestJS CLI
- Database setup (PostgreSQL + TypeORM)
- Configuration module (env variables)
- Basic auth module (JWT)
- User module with RBAC
- Global exception filters and logging

### Phase 2: Core CMS (Week 3-4)
- Content module (CRUD operations)
- Content versioning
- Workflow state machine
- Media module with RustFS integration
- Basic REST API endpoints

### Phase 3: External Services (Week 5-6)
- Redis caching integration
- RabbitMQ setup and job consumers
- Elasticsearch indexing
- Search API endpoints
- Notification service

### Phase 4: DevOps & Testing (Week 7-8)
- Docker containerization
- Kubernetes manifests
- CI/CD pipeline (GitHub Actions)
- Comprehensive test suite (unit, integration, e2e)
- Monitoring and observability setup

---

## Success Criteria

- ✅ All workflow transitions function correctly with proper permission checks
- ✅ Content versioning creates immutable history
- ✅ JWT authentication with refresh token rotation
- ✅ RustFS integration for file upload/download
- ✅ Elasticsearch full-text search on published content
- ✅ Background jobs process via RabbitMQ consumers
- ✅ Redis caching reduces database load
- ✅ Test coverage >75% (unit + integration)
- ✅ Zero-downtime deployments on k8s
- ✅ Health checks and metrics exposed for monitoring

---

## Open Questions & Future Enhancements

### Open Questions
1. Which CI/CD tool specifically? (GitHub Actions assumed, but could be GitLab CI or Jenkins)
2. Email service provider? (SendGrid, SES, or SMTP?)
3. RustFS API specification and authentication method?
4. Elasticsearch vs MeiliSearch final choice?

### Future Enhancements (Out of Scope)
- GraphQL API layer
- Real-time notifications (WebSocket)
- Multi-language content support (i18n)
- Advanced media processing (image optimization, video transcoding)
- AI-powered content recommendations
- Content moderation and approval workflows
- Audit log viewer UI
- Advanced analytics and reporting

---

## References

- [NestJS Documentation](https://docs.nestjs.com/)
- [TypeORM Documentation](https://typeorm.io/)
- [Pino Logger](https://getpino.io/)
- [Redis Documentation](https://redis.io/docs/)
- [RabbitMQ Documentation](https://www.rabbitmq.com/documentation.html)
- [Elasticsearch Documentation](https://www.elastic.co/guide/en/elasticsearch/reference/current/index.html)
- [Kubernetes Documentation](https://kubernetes.io/docs/)
- [CNCF Landscape](https://landscape.cncf.io/)
