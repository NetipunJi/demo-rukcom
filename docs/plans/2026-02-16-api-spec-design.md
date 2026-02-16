# API Specification Design

**Date:** 2026-02-16
**Status:** Approved
**Specification File:** `/specs/cms-api-v1.yaml`

## Overview

Complete OpenAPI 3.0 specification for the NestJS CMS REST API. The specification defines all endpoints, request/response schemas, authentication mechanisms, and error handling for the content management system with workflow-based publishing.

## Specification Details

### Format & Standards

- **Format:** OpenAPI 3.0.3 (YAML)
- **Base Path:** `/api/v1`
- **Versioning:** URL-based versioning
- **Content Type:** `application/json`
- **Authentication:** JWT Bearer tokens
- **Security:** Role-based access control (RBAC)

### API Structure

The API is organized into 8 logical endpoint groups:

1. **Authentication** (`/auth`) - 4 endpoints
   - Login, logout, token refresh, current user profile
   - JWT access tokens (15min) + refresh tokens (7 days)

2. **Users** (`/users`) - 5 endpoints
   - CRUD operations for user management
   - Role management (Admin-only)
   - Self-service profile updates

3. **Content** (`/content`) - 6 endpoints
   - Create, read, update, delete content
   - Public slug-based access
   - Permission-based filtering

4. **Workflow** (`/content/{id}/[action]`) - 6 endpoints
   - Submit for review, approve, reject
   - Schedule and publish content
   - Workflow transition history

5. **Versions** (`/content/{id}/versions`) - 3 endpoints
   - List all versions
   - View specific version
   - Restore previous version (rollback)

6. **Media** (`/media`) - 5 endpoints
   - Upload files to RustFS
   - Download files (streaming)
   - List and delete media

7. **Search** (`/search`) - 2 endpoints
   - Full-text search via Elasticsearch
   - Autocomplete suggestions

8. **Health** (`/health`) - 2 endpoints
   - Liveness probe for Kubernetes
   - Readiness probe with dependency checks

**Total Endpoints:** 33 endpoints

### Data Models

#### Core Entities

**User**

- UUID identifier
- Email (unique), password (bcrypt hashed)
- First name, last name
- Role enum (ADMIN, EDITOR, VIEWER)
- Active status flag
- Timestamps

**Content**

- UUID identifier
- Title, slug (URL-friendly, unique)
- Body text (nullable)
- JSONB metadata (flexible attributes)
- Status enum (DRAFT, IN_REVIEW, APPROVED, SCHEDULED, PUBLISHED)
- Author, reviewer, approver references
- Published version reference
- Scheduled publish timestamp
- Published timestamp
- Timestamps

**ContentVersion**

- UUID identifier
- Content reference
- Version number (sequential)
- Title, body, metadata snapshot
- Complete content snapshot (JSONB)
- Created by (user reference)
- Timestamp

**MediaFile**

- UUID identifier
- Filenames (system + original)
- MIME type, file size
- RustFS path and identifier
- Uploaded by (user reference)
- Content reference (optional)
- Timestamp

**WorkflowTransition**

- UUID identifier
- Content reference
- From/to status
- Performed by (user reference)
- Comment (nullable)
- Timestamp

### Authentication & Authorization

#### JWT Authentication

**Access Token:**

- Expiry: 15 minutes
- Payload: `{ sub: userId, email, role }`
- Header: `Authorization: Bearer <token>`

**Refresh Token:**

- Expiry: 7 days
- Stored in Redis with user mapping
- Rotation on refresh for security

**Endpoints:**

- `POST /auth/login` - Email/password authentication
- `POST /auth/refresh` - Token refresh
- `POST /auth/logout` - Token invalidation
- `GET /auth/me` - Current user profile

#### Role-Based Access Control

**ADMIN Permissions:**

- Full access to all endpoints
- User management (CRUD)
- Content management (all content)
- Workflow control (approve, publish, schedule)
- Version rollback
- Media management (all files)

**EDITOR Permissions:**

- Create and edit own content
- Submit content for review
- Approve content (except own)
- Upload and manage own media
- View all published content

**VIEWER Permissions:**

- View published content only
- View own profile
- Update own profile (limited)

**Public Access:**

- `GET /content/slug/{slug}` - Published content
- `GET /search` - Search published content
- `GET /search/suggest` - Autocomplete
- `GET /health` - Health checks

### Request/Response Patterns

#### Success Response Format

```json
{
  "data": { ...entity or array... },
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 150,
    "totalPages": 8
  }
}
```

#### Error Response Format

```json
{
  "statusCode": 400,
  "message": "Validation failed",
  "errors": [
    { "field": "title", "message": "Title is required" },
    { "field": "slug", "message": "Slug must be unique" }
  ],
  "timestamp": "2026-02-16T10:30:00Z",
  "path": "/api/v1/content"
}
```

#### HTTP Status Codes

- **200 OK** - Successful GET, PUT, PATCH
- **201 Created** - Successful POST
- **204 No Content** - Successful DELETE
- **400 Bad Request** - Validation errors
- **401 Unauthorized** - Missing/invalid authentication
- **403 Forbidden** - Insufficient permissions
- **404 Not Found** - Resource doesn't exist
- **422 Unprocessable Entity** - Business logic errors
- **500 Internal Server Error** - Server errors

### Pagination

All list endpoints support pagination:

**Query Parameters:**

- `page` - Page number (default: 1, minimum: 1)
- `limit` - Items per page (default: 20, minimum: 1, maximum: 100)

**Response Meta:**

- `page` - Current page
- `limit` - Items per page
- `total` - Total items
- `totalPages` - Total pages

### Filtering & Sorting

**Filtering:**

- Query parameters match resource properties
- Example: `?status=PUBLISHED&author=uuid`

**Sorting:**

- Query parameter: `sort`
- Descending: prefix with `-`
- Example: `?sort=-created_at` (newest first)

### Content Workflow Specification

#### State Machine

```
DRAFT → IN_REVIEW → APPROVED → SCHEDULED → PUBLISHED
  ↑         ↑           ↑           ↑
  └─────────┴───────────┴───────────┘ (reject)
```

#### Allowed Transitions

| From      | To        | Endpoint                         | Who          | Conditions                  |
| --------- | --------- | -------------------------------- | ------------ | --------------------------- |
| DRAFT     | IN_REVIEW | POST /content/{id}/submit-review | Editor/Admin | -                           |
| IN_REVIEW | APPROVED  | POST /content/{id}/approve       | Editor/Admin | Cannot approve own          |
| IN_REVIEW | DRAFT     | POST /content/{id}/reject        | Editor/Admin | Requires comment            |
| APPROVED  | SCHEDULED | POST /content/{id}/schedule      | Admin        | Requires future timestamp   |
| APPROVED  | PUBLISHED | POST /content/{id}/publish       | Admin        | -                           |
| SCHEDULED | PUBLISHED | (cron job)                       | System       | Automatic at scheduled time |
| ANY       | DRAFT     | POST /content/{id}/reject        | Admin        | Emergency rollback          |

#### Workflow Rules

1. Authors cannot approve their own content
2. Scheduled publish time must be in the future
3. Each transition creates a version snapshot
4. All transitions logged in audit trail
5. Events emitted to RabbitMQ for side effects

### Validation Rules

#### User Validation

- Email: Valid email format, unique
- Password: Minimum 8 characters
- First/Last Name: 1-100 characters, required
- Role: Must be ADMIN, EDITOR, or VIEWER

#### Content Validation

- Title: 1-500 characters, required
- Slug: 1-500 characters, lowercase alphanumeric + hyphens, unique, required
- Body: Text, nullable
- Metadata: Valid JSON object
- Scheduled publish time: Future timestamp

#### Media Validation

- File upload: Multipart form data
- File size: Limited by RustFS configuration
- MIME type: Validated and stored
- Content association: Valid content UUID (optional)

### Media File Handling

#### Upload Process

1. Client sends `multipart/form-data` to `POST /media/upload`
2. Server streams file to RustFS API
3. RustFS returns file ID and path
4. Server stores metadata in PostgreSQL
5. Returns media metadata to client

#### Download Process

1. Client requests `GET /media/{id}/download`
2. Server retrieves RustFS path from database
3. Server streams file from RustFS
4. Binary stream returned to client

#### File Metadata

Stored in PostgreSQL for quick queries:

- File IDs (system + RustFS)
- Filenames (original + system-generated)
- MIME type, size, timestamps
- User references (uploader, associated content)

### Search Functionality

#### Full-Text Search

**Endpoint:** `GET /search?q=query`

**Implementation:**

- Powered by Elasticsearch
- Indexes published content only
- Searches: title + body fields
- Returns: Highlighted excerpts
- Sorted by relevance score

**Query Parameters:**

- `q` - Search query (required, min 2 chars)
- `page`, `limit` - Pagination

#### Autocomplete

**Endpoint:** `GET /search/suggest?q=partial`

**Implementation:**

- Returns up to 10 suggestions
- Based on content titles
- Real-time suggestions
- No authentication required

### Error Handling

#### Validation Errors (400)

Returned when request data fails validation:

- Invalid field formats
- Missing required fields
- Out-of-range values
- Pattern mismatches

Example: Invalid email format, missing title

#### Authentication Errors (401)

Returned when authentication fails:

- Missing Authorization header
- Invalid/expired JWT token
- Token signature verification fails

Example: Token expired after 15 minutes

#### Authorization Errors (403)

Returned when user lacks permissions:

- Insufficient role privileges
- Resource ownership mismatch
- Role-specific restrictions

Example: Viewer attempting to create content

#### Not Found Errors (404)

Returned when resource doesn't exist:

- Invalid UUID
- Resource deleted
- Wrong resource type

Example: Content ID doesn't exist

#### Business Logic Errors (422)

Returned when operation violates business rules:

- Invalid workflow transition
- Approving own content
- Scheduled time in past

Example: Cannot approve content in DRAFT status

### Health Checks

#### Liveness Probe

**Endpoint:** `GET /health`

**Purpose:** Kubernetes liveness probe

**Checks:**

- Application process running
- No crashes or deadlocks

**Response:**

```json
{ "status": "ok" }
```

#### Readiness Probe

**Endpoint:** `GET /health/ready`

**Purpose:** Kubernetes readiness probe

**Checks:**

- Database connection
- Redis connection
- RabbitMQ connection

**Success Response (200):**

```json
{
  "status": "ok",
  "checks": {
    "database": "up",
    "redis": "up",
    "rabbitmq": "up"
  }
}
```

**Failure Response (503):**

```json
{
  "status": "error",
  "checks": {
    "database": "up",
    "redis": "down",
    "rabbitmq": "up"
  }
}
```

## API Documentation

### Interactive Documentation

When implemented, the API will provide:

**Swagger UI:**

- URL: `/api/docs`
- Interactive API explorer
- Request/response examples
- Schema definitions
- Try-it-out functionality

**ReDoc:**

- URL: `/api/redoc`
- Clean, responsive documentation
- Three-panel layout
- Search functionality
- Downloadable OpenAPI spec

### Code Generation

The OpenAPI spec enables client generation:

**Supported Languages:**

- TypeScript/JavaScript (axios, fetch)
- Python (requests)
- Java (OkHttp, RestTemplate)
- Go (net/http)
- Swift (URLSession)

**Tools:**

- `openapi-generator`
- `swagger-codegen`
- Language-specific OpenAPI generators

## Implementation Checklist

### Phase 1: Core API

- [ ] Authentication endpoints (login, refresh, logout)
- [ ] User CRUD endpoints
- [ ] Content CRUD endpoints
- [ ] Basic validation and error handling

### Phase 2: Workflow

- [ ] Workflow transition endpoints
- [ ] State validation logic
- [ ] Audit logging
- [ ] Version creation on transitions

### Phase 3: Advanced Features

- [ ] Content versioning endpoints
- [ ] Media upload/download endpoints
- [ ] Search endpoints (Elasticsearch)
- [ ] Health check endpoints

### Phase 4: Documentation

- [ ] Swagger UI integration
- [ ] ReDoc integration
- [ ] Example requests/responses
- [ ] Postman collection export

## Validation Against Standards

This API specification adheres to the project's API spec standard:

✅ **Format:** OpenAPI 3.0 YAML in `/specs` directory
✅ **Endpoints:** All documented with method, path, purpose
✅ **Parameters:** Typed with constraints and validation rules
✅ **Responses:** All status codes documented
✅ **Authentication:** Security schemes defined
✅ **Examples:** Request/response examples provided
✅ **Validation Rules:** Min/max values, enums, patterns specified
✅ **Error Cases:** All error codes (400, 401, 403, 404, 422, 500) covered
✅ **Versioning:** URL-based versioning (`/api/v1`)

## Next Steps

1. **Implementation:** Use `superpowers:writing-plans` skill to create implementation plan
2. **Development:** Implement endpoints following the specification
3. **Testing:** Validate API responses match specification
4. **Documentation:** Deploy Swagger UI and ReDoc
5. **Client Generation:** Generate SDK clients for frontend teams

## References

- OpenAPI Specification: `/specs/cms-api-v1.yaml`
- Design Document: `/docs/plans/2026-02-16-nestjs-cms-backend-design.md`
- Implementation Plan: `/docs/plans/2026-02-16-nestjs-cms-backend-implementation.md`
- API Spec Standard: `/docs/standards/api-spec-standard.md`

---

**Status:** Ready for Implementation
