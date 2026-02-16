# Task Completion Workflow

When a development task is completed, follow this workflow to ensure code quality and consistency.

## Automated Git Hooks (Husky)

The project has three automatic git hooks that run during the git workflow:

### 1. Pre-commit Hook (1-3 seconds)

**Triggered**: When you run `git commit`

**Actions**:

- Runs Prettier on staged TypeScript, JSON, and Markdown files
- Runs ESLint with auto-fix on staged TypeScript files
- Only processes staged files (via lint-staged)

**Files affected**: Only staged files

### 2. Commit-msg Hook (~100ms)

**Triggered**: After writing commit message

**Actions**:

- Validates commit message format against conventional commits
- Ensures proper type prefix (feat, fix, docs, etc.)
- Prevents uppercase subject lines

**Format required**:

```
type(scope): subject

Examples:
✅ feat(users): add email validation
✅ fix(auth): handle null tokens
✅ docs: update README
❌ Add feature (missing type)
❌ feat: Add Feature (uppercase subject)
```

### 3. Pre-push Hook (10-30 seconds)

**Triggered**: Before pushing to remote

**Actions**:

- Runs full Jest test suite
- Builds the NestJS application
- Runs ESLint on entire codebase
- Performs TypeScript type checking

**Will fail if**:

- Any test fails
- Build fails
- Linting errors exist
- Type errors exist

## Manual Verification Steps

### Before Committing

```bash
# 1. Run tests
npm test

# 2. Run linter
npm run lint

# 3. Check formatting
npm run format

# 4. Verify build
npm run build
```

### After Implementation

1. **Update DTOs** if entities were changed
2. **Write/update tests** for new features
3. **Update documentation** if public API changed
4. **Check for unused imports** and remove them
5. **Verify type safety** - no `any` types

## Commit Message Guidelines

### Types

| Type       | Usage                                   |
| ---------- | --------------------------------------- |
| `feat`     | New feature                             |
| `fix`      | Bug fix                                 |
| `docs`     | Documentation only                      |
| `style`    | Code formatting (no logic change)       |
| `refactor` | Code restructuring (no behavior change) |
| `perf`     | Performance improvement                 |
| `test`     | Adding/updating tests                   |
| `build`    | Build system changes                    |
| `ci`       | CI/CD changes                           |
| `chore`    | Maintenance tasks                       |

### Scope (Optional but Recommended)

- Module name: `users`, `auth`, `posts`
- Area: `api`, `database`, `config`

### Examples

```bash
# Feature
git commit -m "feat(users): implement user search endpoint"

# Bug fix
git commit -m "fix(auth): prevent token expiry race condition"

# Documentation
git commit -m "docs(api): add OpenAPI specifications"

# Refactor
git commit -m "refactor(database): extract query builder utility"

# Test
git commit -m "test(users): add integration tests for CRUD operations"
```

## When to Bypass Hooks

**⚠️ Emergency situations only**:

- Critical production hotfix
- Fixing broken build in CI/CD
- Reverting a commit

```bash
# Skip hooks (use sparingly)
git commit --no-verify -m "emergency: fix critical security issue"
git push --no-verify
```

**Note**: Bypassing hooks can introduce bugs and break the build. Always run validation manually afterward.

## Testing Checklist

Before marking a task complete:

- [ ] Unit tests pass (`npm test`)
- [ ] E2E tests pass (if applicable) (`npm run test:e2e`)
- [ ] Code coverage is adequate (`npm run test:cov`)
- [ ] Manual testing completed
- [ ] Edge cases considered
- [ ] Error scenarios handled

## Code Review Checklist

Before requesting code review:

- [ ] Code follows project conventions
- [ ] No unnecessary console.logs
- [ ] No commented-out code
- [ ] No TODO comments (or documented in issue tracker)
- [ ] Secrets not committed (.env.example updated if needed)
- [ ] Dependencies justified and documented
- [ ] Migration created if database schema changed

## Database Changes

If entity changes require migration:

```bash
# 1. Generate migration
npm run migration:generate -- src/migrations/DescriptiveName

# 2. Review generated SQL
cat src/migrations/[timestamp]-DescriptiveName.ts

# 3. Test migration
npm run migration:run

# 4. Test rollback
npm run migration:revert

# 5. Re-run migration
npm run migration:run
```

## Definition of Done

A task is complete when:

1. ✅ Feature/fix implemented
2. ✅ Tests written and passing
3. ✅ Code linted and formatted
4. ✅ Type checking passes
5. ✅ Build succeeds
6. ✅ Documentation updated
7. ✅ Commit message follows conventions
8. ✅ Pre-push hook passes
9. ✅ Code reviewed (if team workflow)
10. ✅ Merged to main branch
