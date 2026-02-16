# Husky Git Hooks Setup Design

**Date:** 2026-02-16
**Status:** Approved
**Approach:** Modern Standard Setup (Approach 1)

## Overview

Implement a comprehensive git hooks system using Husky v9, lint-staged, and commitlint to enforce code quality standards before commits and pushes. This design ensures all code meets formatting, linting, testing, and commit message standards before entering the repository.

## Goals

- Automate code quality checks at commit time
- Enforce consistent commit message format (conventional commits)
- Prevent broken code from being pushed to remote
- Maintain fast feedback loops (pre-commit should be quick)
- Ensure hooks are automatically installed for all team members

## Architecture Overview

### Three-Layer Hook System

```
Commit Workflow:
  ↓
Pre-commit (lint-staged)
  → Only staged files
  → Prettier format
  → ESLint fix
  ↓
Commit-msg (commitlint)
  → Validate format: type(scope): subject
  → Enforce conventional commits
  ↓
Pre-push (comprehensive validation)
  → Full test suite
  → TypeScript type check
  → Production build
  → Full codebase lint
```

### Package Structure

- **husky** (v9): Hook management, creates `.husky/` directory
- **lint-staged**: Runs commands on staged files only (performance)
- **@commitlint/cli** + **@commitlint/config-conventional**: Message validation

### Configuration Files

| File | Purpose |
|------|---------|
| `.husky/pre-commit` | Shell script calling lint-staged |
| `.husky/commit-msg` | Shell script calling commitlint |
| `.husky/pre-push` | Shell script running full validation |
| `.lintstagedrc.json` | Defines commands per file type |
| `commitlint.config.js` | Conventional commit rules |
| `package.json` | Scripts and prepare hook |

### Key Design Decision

Each hook has a single responsibility and can fail independently. Pre-commit is fast (staged files only), pre-push is thorough (full validation). This balances developer experience with code quality.

## Component Configuration

### 1. Husky Setup (v9)

**Installation:**
```bash
npm install --save-dev husky
npx husky init
```

**What it creates:**
- `.husky/` directory with initial `pre-commit` hook
- Adds `"prepare": "husky"` to package.json scripts
- Auto-installs hooks when anyone runs `npm install`

### 2. lint-staged Configuration

**File:** `.lintstagedrc.json`
```json
{
  "*.ts": [
    "prettier --write",
    "eslint --fix"
  ],
  "*.{json,md}": [
    "prettier --write"
  ]
}
```

**Behavior:**
- Only runs on staged files matching patterns
- Prettier formats first, then ESLint fixes issues
- Modified files are automatically re-staged
- Fails if ESLint finds unfixable errors

### 3. commitlint Configuration

**File:** `commitlint.config.js`
```javascript
export default {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'type-enum': [2, 'always', [
      'feat', 'fix', 'docs', 'style', 'refactor',
      'perf', 'test', 'build', 'ci', 'chore'
    ]],
    'subject-case': [2, 'never', ['upper-case']]
  }
};
```

**Enforces:** `type(scope): subject` format

**Valid Examples:**
- ✅ `feat(auth): add JWT validation`
- ✅ `fix(api): handle null user error`
- ✅ `docs: update API documentation`
- ✅ `refactor(database): optimize query performance`

**Invalid Examples:**
- ❌ `updated files` (no type)
- ❌ `feat: Add Feature` (uppercase subject)
- ❌ `fixing bug` (wrong type)

### 4. Hook Scripts

**`.husky/pre-commit`**
```bash
#!/usr/bin/env sh
npx lint-staged
```

**`.husky/commit-msg`**
```bash
#!/usr/bin/env sh
npx --no -- commitlint --edit $1
```

**`.husky/pre-push`**
```bash
#!/usr/bin/env sh
npm run test
npm run build
npm run lint
npx tsc --noEmit
```

### 5. Package.json Updates

**Scripts to add:**
```json
{
  "scripts": {
    "prepare": "husky"
  }
}
```

**Existing scripts used by hooks:**
- `npm run test` - Jest test suite
- `npm run build` - NestJS build
- `npm run lint` - ESLint on all files
- `npm run format` - Prettier on all files (optional, not in hooks)

## Execution Flow & Error Handling

### Scenario 1: Successful Commit

```
Developer: git add src/user.service.ts
Developer: git commit -m "feat(user): add email validation"

1. Pre-commit hook triggered
   → lint-staged runs
   → Prettier formats src/user.service.ts
   → ESLint checks src/user.service.ts
   → Files auto-staged if modified
   → ✅ Exit 0

2. Commit-msg hook triggered
   → commitlint validates message
   → Matches "feat(user): add email validation"
   → ✅ Exit 0

3. Commit created successfully
```

### Scenario 2: Failed Pre-commit (Linting Error)

```
Developer: git commit -m "feat: add feature"

1. Pre-commit hook triggered
   → lint-staged runs
   → ESLint finds unused variable
   → ❌ Exit 1 (non-zero)

2. Commit BLOCKED
   → Error message shown
   → Developer fixes issue
   → Tries commit again
```

### Scenario 3: Failed Commit-msg (Invalid Format)

```
Developer: git commit -m "updated user service"

1. Pre-commit hook triggered
   → ✅ Passes

2. Commit-msg hook triggered
   → commitlint validates message
   → ❌ Fails (no type prefix)
   → Error: "type must be one of [feat, fix, ...]"

3. Commit BLOCKED
   → Developer amends message: "fix(user): update user service"
   → Tries again
```

### Scenario 4: Pre-push Validation

```
Developer: git push origin feature/auth

1. Pre-push hook triggered
   → Runs test suite (jest)
   → ✅ All tests pass
   → Runs build (nest build)
   → ✅ Build succeeds
   → Runs full lint
   → ✅ No errors
   → Runs type check (tsc --noEmit)
   → ✅ No type errors

2. Push proceeds to remote
```

### Error Handling Strategy

- Each hook fails fast (first error stops execution)
- Clear error messages indicate which tool failed
- Exit codes: 0 = success, non-zero = failure
- Failed hooks prevent the git action (commit/push blocked)
- Developers fix issues and retry
- No partial commits (atomic operations)

### Performance Considerations

| Hook | Expected Duration | Reason |
|------|------------------|--------|
| Pre-commit | ~1-3 seconds | Only checks staged files |
| Commit-msg | ~100 milliseconds | Simple regex validation |
| Pre-push | ~10-30 seconds | Full test suite + build |

## Testing & Validation

### Verify Installation

```bash
# Check .husky directory exists
ls -la .husky/

# Should show:
# pre-commit
# commit-msg
# pre-push

# Verify hooks are executable
ls -l .husky/pre-commit
# Should show: -rwxr-xr-x (executable)
```

### Test Pre-commit Hook

```bash
# Create intentionally malformed file
echo "const x=1;const y=2;" > test-file.ts
git add test-file.ts
git commit -m "test: verify hooks"

# Expected: Prettier formats it, ESLint checks it
# Should auto-fix and commit successfully
```

### Test Commit-msg Hook

```bash
# Try invalid commit message
git commit --allow-empty -m "bad commit message"

# Expected: ❌ Blocked with error:
# "subject may not be empty"
# "type may not be empty"

# Try valid message
git commit --allow-empty -m "test: verify commitlint works"

# Expected: ✅ Succeeds
```

### Test Pre-push Hook

```bash
# With passing tests
git push origin feature-branch

# Expected:
# → Running tests... ✅
# → Building project... ✅
# → Linting... ✅
# → Type checking... ✅
# → Push proceeds

# Simulate failing test
# (Temporarily break a test)
git push origin feature-branch

# Expected: ❌ Blocked, push cancelled
```

### Validation Checklist

- [ ] Husky hooks installed in `.husky/`
- [ ] `prepare` script in package.json
- [ ] lint-staged config exists (`.lintstagedrc.json`)
- [ ] commitlint config exists (`commitlint.config.js`)
- [ ] All hooks are executable (`chmod +x .husky/*`)
- [ ] Pre-commit runs on staged files only
- [ ] Commit-msg validates format
- [ ] Pre-push runs full validation
- [ ] Hooks block on failure
- [ ] Team members see hooks after `npm install`

## Rollback Plan

If hooks cause issues:

```bash
# Temporarily bypass hooks (emergencies only)
git commit --no-verify -m "emergency fix"
git push --no-verify

# Or disable entirely
rm -rf .husky
# Remove "prepare" from package.json
npm uninstall husky lint-staged @commitlint/cli @commitlint/config-conventional
```

## Documentation Needs

### README.md Updates

Add section:
```markdown
## Git Hooks

This project uses Husky for automated quality checks:

- **Pre-commit**: Formats and lints staged files
- **Commit-msg**: Enforces conventional commit format
- **Pre-push**: Runs tests, build, and full lint

### Commit Message Format

Use conventional commits:
- `feat(scope): description` - New feature
- `fix(scope): description` - Bug fix
- `docs(scope): description` - Documentation
- `refactor(scope): description` - Code refactoring
- `test(scope): description` - Tests

### Bypassing Hooks (Emergency Only)

```bash
git commit --no-verify
git push --no-verify
```
```

## Dependencies

```json
{
  "devDependencies": {
    "husky": "^9.0.0",
    "lint-staged": "^15.0.0",
    "@commitlint/cli": "^18.0.0",
    "@commitlint/config-conventional": "^18.0.0"
  }
}
```

## Success Criteria

- ✅ Hooks installed and executable
- ✅ Pre-commit runs in <3 seconds for typical changes
- ✅ Invalid commit messages are blocked
- ✅ Broken code cannot be pushed to remote
- ✅ All team members get hooks automatically on `npm install`
- ✅ Developers can bypass in emergencies with `--no-verify`

## Trade-offs Considered

### Why lint-staged over full checks?

**Decision:** Use lint-staged for pre-commit

**Reasoning:**
- Faster feedback (1-3s vs 10-30s)
- Scales with codebase size
- Developers more likely to commit frequently
- Pre-push still validates entire codebase

### Why strict commitlint over optional?

**Decision:** Strict enforcement

**Reasoning:**
- Consistent commit history enables automated changelogs
- Forces good habits early
- Easy to learn format
- Can bypass with `--no-verify` if needed

### Why comprehensive pre-push checks?

**Decision:** Run tests + build + lint + types

**Reasoning:**
- Last line of defense before remote
- Catches integration issues
- CI builds will pass (saves time)
- Slower execution acceptable at push time

## Next Steps

1. Create detailed implementation plan
2. Install dependencies
3. Configure each tool
4. Test hooks thoroughly
5. Document in README
6. Communicate changes to team

---

**Approved by:** User
**Design Date:** 2026-02-16
**Ready for Implementation:** Yes
