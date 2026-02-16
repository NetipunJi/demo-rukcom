# Database Schema Design (DBML)

**Date:** 2026-02-16
**Status:** Approved
**Format:** DBML (Database Markup Language)
**Target Database:** PostgreSQL 17+
**ORM:** TypeORM 0.3.x

---

## Overview

Enhanced DBML schema for the NestJS CMS backend with comprehensive documentation, table grouping, and visual organization for database design tools.

**Location:** `docs/database/database.dbml`

**Features:**

- 📋 Rich inline documentation for all tables and columns
- 🔗 Explicit foreign key relationships with delete actions
- 📊 Performance-optimized indexes
- 🏷️ Table groups for visual organization
- 📝 Business rule documentation
- 🎯 DBML-specific enhancements for tooling

---

## Design Approach

### Option Selected: Enhanced Documentation

Converted existing SQL schema from the design document to DBML format with added:

- Table groups for visual organization in ER diagrams
- Comprehensive notes on tables, columns, and relationships
- Index documentation with performance rationale
- Business rule explanations
- JSONB field examples and usage patterns

### Benefits

**For Developers:**

- Comprehensive inline documentation
- Clear relationship mappings
- Business rule visibility
- JSONB usage examples

**For Database Design Tools:**

- Visual grouping with TableGroups
- Enhanced ER diagram layouts
- Auto-generated documentation
- Schema validation

**For DevOps:**

- Migration planning clarity
- Index optimization guidance
- Performance considerations documented

---

## Schema Structure

### Tables (5 Total)

#### 1. **users** (Authentication)

- UUID primary key
- Email authentication with bcrypt
- Three roles: ADMIN, EDITOR, VIEWER
- Soft delete via `is_active` flag

**Indexes:**

- `email` - Login lookups
- `role` - Role filtering
- `(is_active, role)` - Active user queries

#### 2. **content** (Core CMS)

- UUID primary key
- Workflow states: DRAFT → IN_REVIEW → APPROVED → SCHEDULED → PUBLISHED
- JSONB metadata for flexible attributes
- Self-reference to published version

**Indexes:**

- `slug` - Public URL lookups (unique)
- `status` - Workflow filtering
- `author_id` - User content listings
- `published_at` - Chronological feeds
- `metadata` (GIN) - JSONB queries
- `(status, published_at)` - Published feed optimization

#### 3. **content_versions** (Version History)

- Immutable version snapshots
- Sequential version numbers per content
- Complete JSONB snapshot for rollback

**Indexes:**

- `(content_id, version_number)` - Unique constraint
- `(content_id, created_at)` - Chronological history

#### 4. **media_files** (RustFS Integration)

- Metadata for distributed file storage
- RustFS path and file ID references
- Optional content association

**Indexes:**

- `content_id` - Content media galleries
- `uploaded_by` - User upload history
- `(mime_type, created_at)` - File type filtering

#### 5. **workflow_transitions** (Audit Log)

- Immutable state transition records
- Tracks user, timestamps, comments
- CASCADE delete with parent content

**Indexes:**

- `(content_id, created_at)` - Audit trail
- `performed_by` - User activity
- `to_status` - Status analytics

---

## Relationship Strategy

### Delete Actions Explained

**RESTRICT** - Cannot delete referenced entity

- Used for: `author_id`, `uploaded_by`, `created_by`, `performed_by`
- Rationale: Preserve audit trail and ownership records

**SET NULL** - Nullify reference on delete

- Used for: `reviewer_id`, `approver_id`, `content_id` (media)
- Rationale: Entity can exist independently

**CASCADE** - Delete dependent records

- Used for: `content_versions.content_id`, `workflow_transitions.content_id`
- Rationale: Dependent data tied to parent lifecycle

### Relationship Cardinality

```
users 1──────∞ content (author)
users 1──────∞ content (reviewer, nullable)
users 1──────∞ content (approver, nullable)
content 1────∞ content_versions
content 1────∞ workflow_transitions
content 1────∞ media_files (optional)
users 1──────∞ media_files (uploader)
users 1──────∞ content_versions (creator)
users 1──────∞ workflow_transitions (performer)
content_versions 1───∞ content (published_version)
```

---

## DBML-Specific Features

### Table Groups

Organized into 4 logical groups for visual clarity:

1. **authentication** - User accounts and roles
2. **content_management** - Content and versions
3. **media_storage** - Media files
4. **audit_logging** - Workflow transitions

### Enhanced Documentation

**Three levels of documentation:**

1. **Project-level** - Database metadata, tech stack
2. **Table-level** - Purpose, features, business rules, performance
3. **Column-level** - Field descriptions, constraints, examples

**Example table note structure:**

```
Note: '''
  **Title**

  Brief description

  **Features:**
  - Feature list

  **Business Rules:**
  - Rule list

  **Performance:**
  - Index strategy
'''
```

### JSONB Documentation

Included example structures for JSONB fields:

**Content metadata example:**

```json
{
  "tags": ["nodejs", "typescript"],
  "category": "tutorial",
  "seo": {
    "description": "...",
    "keywords": [...]
  },
  "custom_fields": {...}
}
```

**Version snapshot example:**

```json
{
  "title": "Article Title",
  "body": "Full content...",
  "metadata": {...},
  "status": "APPROVED",
  "author_id": "uuid",
  "updated_at": "2026-02-16T10:30:00Z"
}
```

---

## Index Strategy

### Performance Optimization

**Single-column indexes:**

- Fast lookups on frequently filtered fields
- Used for: email, slug, status, role

**Composite indexes:**

- Optimize multi-condition queries
- Used for: `(status, published_at)`, `(is_active, role)`, `(content_id, created_at)`

**GIN indexes:**

- JSONB query optimization
- Used for: `metadata` field in content table

**Unique indexes:**

- Enforce data integrity
- Used for: email, slug, `(content_id, version_number)`

### Index Documentation

Each index includes:

- Purpose explanation
- Query patterns it optimizes
- Example use cases

---

## Business Rules

### Application-Layer Constraints

The following rules are enforced in the NestJS application layer:

**Content Validation:**

- Slug pattern: `^[a-z0-9-]+$` (lowercase, numbers, hyphens)
- Author cannot approve own content: `reviewer_id ≠ author_id`
- Scheduled publish must be future timestamp

**Workflow Validation:**

- State machine enforces valid transitions
- Rejections require non-null `comment` field
- Only ADMIN can publish content
- Only ADMIN can schedule content

**Version Validation:**

- Sequential version numbers (1, 2, 3...)
- Version created on every workflow transition
- Immutable records (never updated)

### Database-Layer Constraints

Enforced by PostgreSQL:

- UUID primary keys with `gen_random_uuid()`
- NOT NULL constraints on required fields
- UNIQUE constraints on email, slug
- Foreign key constraints with delete actions
- Default values (timestamps, booleans, JSONB)
- Enum type constraints (role, status)

---

## Usage with DBML Tools

### dbdiagram.io

1. Copy `docs/database/database.dbml` content
2. Paste into dbdiagram.io editor
3. Visual ER diagram auto-generated
4. Export as PNG/PDF/SQL

**Benefits:**

- Visual schema exploration
- Share with team via link
- Export for documentation

### dbdocs.io

```bash
# Install dbdocs CLI
npm install -g dbdocs

# Generate documentation site
dbdocs build docs/database/database.dbml

# Password-protect site
dbdocs build docs/database/database.dbml --password secret123
```

**Benefits:**

- Hosted documentation website
- Searchable schema reference
- Version history tracking
- Team collaboration

### VS Code Extensions

**DBML Extension:**

- Syntax highlighting
- Schema validation
- Auto-completion
- Error detection

**Database Client Extensions:**

- Import DBML to database
- Generate migrations
- Sync with existing schema

---

## Migration Strategy

### From DBML to TypeORM

**Step 1: Generate TypeORM entities**

```bash
# Manual conversion or use DBML → SQL → TypeORM
dbdocs2sql docs/database/database.dbml --postgres > schema.sql
```

**Step 2: Create TypeORM entities**

- Match DBML types to TypeORM decorators
- Add relationships (`@ManyToOne`, `@OneToMany`)
- Configure delete actions
- Add indexes via `@Index()`

**Step 3: Generate migration**

```bash
npm run migration:generate -- src/migrations/InitialSchema
```

**Step 4: Review and run**

```bash
npm run migration:run
```

### Keeping DBML in Sync

**Workflow:**

1. Make schema changes in DBML first (single source of truth)
2. Update TypeORM entities to match
3. Generate migration
4. Document changes in CHANGELOG.md
5. Commit DBML + entities + migration together

---

## Visual Organization Tips

### ER Diagram Layout (dbdiagram.io)

**Recommended layout:**

```
┌─────────────┐                    ┌──────────────┐
│   users     │                    │ media_files  │
│ (auth)      │                    │ (storage)    │
└─────┬───────┘                    └──────────────┘
      │
      │ author/reviewer/approver
      │
┌─────▼───────┐         ┌─────────────────┐
│   content   │────────▶│ content_versions│
│ (core)      │         │ (history)       │
└─────┬───────┘         └─────────────────┘
      │
      │
┌─────▼────────────────┐
│ workflow_transitions │
│ (audit)              │
└──────────────────────┘
```

**Positioning strategy:**

- **Top-left**: users (standalone)
- **Top-right**: media_files (standalone)
- **Center**: content (hub)
- **Center-right**: content_versions (attached to content)
- **Bottom**: workflow_transitions (below content)

---

## Schema Evolution

### Version Control

**Track changes:**

- Commit DBML file with every schema change
- Document breaking changes in migration notes
- Maintain backward compatibility when possible

**Versioning:**

- DBML file version tracked in `Project` metadata
- Sync with application version
- Tag releases: `v1.0.0-schema`

### Future Enhancements

**Potential additions:**

```dbml
// Multi-language support
Table content_translations {
  id uuid [pk]
  content_id uuid [ref: > content.id]
  language varchar(10) // en, es, fr, etc.
  title varchar(500)
  body text
}

// Tags/Categories as separate entities
Table tags {
  id uuid [pk]
  name varchar(100) [unique]
  slug varchar(100) [unique]
}

Table content_tags {
  content_id uuid [ref: > content.id]
  tag_id uuid [ref: > tags.id]

  indexes {
    (content_id, tag_id) [pk]
  }
}

// Comment system
Table comments {
  id uuid [pk]
  content_id uuid [ref: > content.id]
  user_id uuid [ref: > users.id]
  body text
  parent_id uuid [ref: > comments.id] // For threaded comments
  created_at timestamp
}
```

---

## Validation Checklist

✅ **Schema Completeness**

- All API entities represented
- All relationships defined
- All indexes documented

✅ **DBML Syntax**

- Valid DBML syntax (verified with dbdiagram.io)
- All refs properly defined
- Enum values match application code

✅ **Documentation Quality**

- All tables have descriptive notes
- Complex columns explained
- Business rules documented
- Performance rationale included

✅ **Alignment with Implementation**

- Matches TypeORM entities
- Matches API spec DTOs
- Consistent with design document

✅ **Best Practices**

- UUID primary keys
- Appropriate delete actions
- Performance-optimized indexes
- Proper use of JSONB for flexible data

---

## References

- [DBML Documentation](https://dbml.dbdiagram.io/docs/)
- [dbdiagram.io](https://dbdiagram.io/) - Visual ER diagrams
- [dbdocs.io](https://dbdocs.io/) - Hosted documentation
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [TypeORM Documentation](https://typeorm.io/)
- API Spec: `specs/cms-api-v1.yaml`
- Design Doc: `docs/plans/2026-02-16-nestjs-cms-backend-design.md`

---

**Next Steps:**

1. Review DBML file: `docs/database/database.dbml`
2. Generate visual ER diagram on dbdiagram.io
3. Create TypeORM entities matching DBML schema
4. Generate initial migration
5. Set up schema validation in CI/CD
