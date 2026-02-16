# Husky Git Hooks Setup Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Implement comprehensive git hooks using Husky v9, lint-staged, and commitlint to enforce code quality and commit message standards.

**Architecture:** Three-layer hook system: (1) pre-commit runs lint-staged on staged files for fast formatting/linting feedback, (2) commit-msg validates conventional commit format with commitlint, (3) pre-push runs comprehensive validation (tests, build, lint, type-check) before pushing to remote.

**Tech Stack:** Husky v9, lint-staged, @commitlint/cli, @commitlint/config-conventional, existing Prettier/ESLint/Jest setup

---

## Task 1: Install Dependencies

**Files:**
- Modify: `package.json`

**Step 1: Install Husky**

Run: `npm install --save-dev husky`

Expected: Package added to devDependencies

**Step 2: Install lint-staged**

Run: `npm install --save-dev lint-staged`

Expected: Package added to devDependencies

**Step 3: Install commitlint packages**

Run: `npm install --save-dev @commitlint/cli @commitlint/config-conventional`

Expected: Both packages added to devDependencies

**Step 4: Verify installation**

Run: `npm list husky lint-staged @commitlint/cli @commitlint/config-conventional`

Expected: All packages listed with version numbers

**Step 5: Commit dependency changes**

```bash
git add package.json package-lock.json
git commit -m "build: add husky, lint-staged, and commitlint dependencies"
```

---

## Task 2: Initialize Husky

**Files:**
- Create: `.husky/` directory
- Modify: `package.json` (prepare script)
- Create: `.husky/pre-commit`

**Step 1: Run Husky initialization**

Run: `npx husky init`

Expected: Creates `.husky/` directory with pre-commit hook, adds `"prepare": "husky"` to package.json scripts

**Step 2: Verify .husky directory created**

Run: `ls -la .husky/`

Expected: Shows `.husky/` directory with `pre-commit` file

**Step 3: Verify prepare script added**

Run: `grep -A 1 '"prepare"' package.json`

Expected: Shows `"prepare": "husky"`

**Step 4: Verify hooks are executable**

Run: `ls -l .husky/pre-commit`

Expected: Shows `-rwxr-xr-x` (executable permissions)

**Step 5: Commit Husky initialization**

```bash
git add .husky/ package.json
git commit -m "build: initialize husky for git hooks"
```

---

## Task 3: Configure lint-staged

**Files:**
- Create: `.lintstagedrc.json`

**Step 1: Create lint-staged configuration**

Create `.lintstagedrc.json`:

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

**Step 2: Verify configuration file created**

Run: `cat .lintstagedrc.json`

Expected: Shows the JSON configuration

**Step 3: Test lint-staged manually**

```bash
# Create a test file with bad formatting
echo "const x=1;const y=2;" > test-lint-staged.ts
git add test-lint-staged.ts
npx lint-staged
```

Expected: Prettier formats the file, ESLint checks it, file is modified

**Step 4: Clean up test file**

Run: `git rm --cached test-lint-staged.ts && rm test-lint-staged.ts`

Expected: Test file removed

**Step 5: Commit lint-staged configuration**

```bash
git add .lintstagedrc.json
git commit -m "build: add lint-staged configuration for pre-commit checks"
```

---

## Task 4: Configure commitlint

**Files:**
- Create: `commitlint.config.js`

**Step 1: Create commitlint configuration**

Create `commitlint.config.js`:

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

**Step 2: Verify configuration file created**

Run: `cat commitlint.config.js`

Expected: Shows the JavaScript configuration

**Step 3: Test commitlint manually with valid message**

Run: `echo "feat: test commitlint" | npx commitlint`

Expected: No errors, exits with code 0

**Step 4: Test commitlint manually with invalid message**

Run: `echo "bad message" | npx commitlint`

Expected: Shows error: "type may not be empty", exits with non-zero code

**Step 5: Commit commitlint configuration**

```bash
git add commitlint.config.js
git commit -m "build: add commitlint configuration for conventional commits"
```

---

## Task 5: Update Pre-commit Hook

**Files:**
- Modify: `.husky/pre-commit`

**Step 1: Update pre-commit hook to use lint-staged**

Update `.husky/pre-commit`:

```bash
#!/usr/bin/env sh
npx lint-staged
```

**Step 2: Verify hook content**

Run: `cat .husky/pre-commit`

Expected: Shows the updated script

**Step 3: Ensure hook is executable**

Run: `chmod +x .husky/pre-commit`

Expected: Hook has executable permissions

**Step 4: Test pre-commit hook with malformed file**

```bash
# Create test file with bad formatting
echo "const x=1;const y=2;" > test-precommit.ts
git add test-precommit.ts
git commit -m "test: verify pre-commit hook"
```

Expected: Hook runs, prettier formats file, commit succeeds

**Step 5: Clean up and commit hook changes**

```bash
git rm test-precommit.ts
git add .husky/pre-commit
git commit -m "build: configure pre-commit hook to run lint-staged"
```

---

## Task 6: Create Commit-msg Hook

**Files:**
- Create: `.husky/commit-msg`

**Step 1: Create commit-msg hook**

Create `.husky/commit-msg`:

```bash
#!/usr/bin/env sh
npx --no -- commitlint --edit $1
```

**Step 2: Make hook executable**

Run: `chmod +x .husky/commit-msg`

Expected: Hook has executable permissions

**Step 3: Verify hook content**

Run: `cat .husky/commit-msg`

Expected: Shows the hook script

**Step 4: Verify hook is executable**

Run: `ls -l .husky/commit-msg`

Expected: Shows `-rwxr-xr-x` (executable permissions)

**Step 5: Commit commit-msg hook**

```bash
git add .husky/commit-msg
git commit -m "build: add commit-msg hook for conventional commit validation"
```

---

## Task 7: Create Pre-push Hook

**Files:**
- Create: `.husky/pre-push`

**Step 1: Create pre-push hook**

Create `.husky/pre-push`:

```bash
#!/usr/bin/env sh
npm run test
npm run build
npm run lint
npx tsc --noEmit
```

**Step 2: Make hook executable**

Run: `chmod +x .husky/pre-push`

Expected: Hook has executable permissions

**Step 3: Verify hook content**

Run: `cat .husky/pre-push`

Expected: Shows all four validation commands

**Step 4: Verify hook is executable**

Run: `ls -l .husky/pre-push`

Expected: Shows `-rwxr-xr-x` (executable permissions)

**Step 5: Commit pre-push hook**

```bash
git add .husky/pre-push
git commit -m "build: add pre-push hook for comprehensive validation"
```

---

## Task 8: Test Pre-commit Hook

**Files:**
- Create: `test-hooks/test-precommit.ts` (temporary)

**Step 1: Create test directory**

Run: `mkdir -p test-hooks`

Expected: Directory created

**Step 2: Create malformed TypeScript file**

Create `test-hooks/test-precommit.ts`:

```typescript
const x=1;const y=2;function test(){return x+y;}
```

**Step 3: Stage and attempt commit**

```bash
git add test-hooks/test-precommit.ts
git commit -m "test: verify pre-commit formatting"
```

Expected:
- Prettier formats the file
- ESLint checks the file
- Commit succeeds

**Step 4: Verify file was formatted**

Run: `cat test-hooks/test-precommit.ts`

Expected: File is now properly formatted with line breaks and spacing

**Step 5: Clean up test files**

```bash
git rm -r test-hooks
git commit -m "chore: remove pre-commit test files"
```

---

## Task 9: Test Commit-msg Hook

**Files:**
- None (testing only)

**Step 1: Test with invalid commit message**

Run: `git commit --allow-empty -m "bad commit message"`

Expected:
- commitlint blocks the commit
- Error: "subject may not be empty" or "type may not be empty"
- Commit fails

**Step 2: Test with uppercase subject (invalid)**

Run: `git commit --allow-empty -m "feat: Add Feature"`

Expected:
- commitlint blocks the commit
- Error about subject-case
- Commit fails

**Step 3: Test with missing scope but valid format**

Run: `git commit --allow-empty -m "test: verify commitlint validation"`

Expected:
- commitlint accepts the message
- Commit succeeds

**Step 4: Test with scope included**

Run: `git commit --allow-empty -m "test(hooks): verify commitlint with scope"`

Expected:
- commitlint accepts the message
- Commit succeeds

**Step 5: Reset test commits**

Run: `git reset --hard HEAD~2`

Expected: Last two empty test commits are removed

---

## Task 10: Test Pre-push Hook

**Files:**
- None (testing only)

**Step 1: Verify all tests pass**

Run: `npm run test`

Expected: All tests pass

**Step 2: Verify build succeeds**

Run: `npm run build`

Expected: Build completes successfully

**Step 3: Verify lint passes**

Run: `npm run lint`

Expected: No linting errors

**Step 4: Verify type check passes**

Run: `npx tsc --noEmit`

Expected: No type errors

**Step 5: Test pre-push hook (if remote configured)**

Run: `git push --dry-run origin main` (or current branch)

Expected:
- Pre-push hook runs
- All validations pass (test, build, lint, type-check)
- Dry-run completes (no actual push)

Note: If no remote is configured, skip this step. The hook will be tested when pushing for the first time.

---

## Task 11: Update README Documentation

**Files:**
- Modify: `README.md`

**Step 1: Check if README exists**

Run: `test -f README.md && echo "README exists" || echo "Create README"`

Expected: Shows whether README.md exists

**Step 2: Add Git Hooks section to README**

Add to `README.md` (or create if doesn't exist):

```markdown
## Git Hooks

This project uses Husky for automated quality checks:

- **Pre-commit**: Formats and lints staged files using lint-staged
  - Runs Prettier on all staged TypeScript, JSON, and Markdown files
  - Runs ESLint with auto-fix on TypeScript files
  - Typically completes in 1-3 seconds

- **Commit-msg**: Enforces conventional commit format
  - Validates commit messages follow the pattern: `type(scope): subject`
  - Blocks commits that don't follow the convention
  - Completes in ~100ms

- **Pre-push**: Runs comprehensive validation before pushing
  - Executes full test suite (Jest)
  - Builds the project (NestJS)
  - Runs ESLint on entire codebase
  - Performs TypeScript type checking
  - Typically completes in 10-30 seconds

### Commit Message Format

Use conventional commits for all commit messages:

- `feat(scope): description` - New feature
- `fix(scope): description` - Bug fix
- `docs(scope): description` - Documentation changes
- `style(scope): description` - Code style changes (formatting, etc.)
- `refactor(scope): description` - Code refactoring
- `perf(scope): description` - Performance improvements
- `test(scope): description` - Adding or updating tests
- `build(scope): description` - Build system changes
- `ci(scope): description` - CI/CD changes
- `chore(scope): description` - Other changes (dependencies, etc.)

**Examples:**
- ✅ `feat(auth): add JWT token validation`
- ✅ `fix(api): handle null pointer in user service`
- ✅ `docs: update installation instructions`
- ✅ `refactor(database): optimize query performance`

**Scope is optional but recommended.**

### Bypassing Hooks (Emergency Only)

In rare emergencies, you can bypass hooks:

```bash
git commit --no-verify -m "emergency: critical hotfix"
git push --no-verify
```

**⚠️ Use sparingly!** Bypassing hooks may introduce formatting issues, linting errors, or broken code.

### Hook Installation

Hooks are automatically installed when you run:

```bash
npm install
```

This happens via the `prepare` script in package.json. All team members will have hooks installed automatically.
```

**Step 3: Verify README content**

Run: `grep -A 5 "## Git Hooks" README.md`

Expected: Shows the added Git Hooks section

**Step 4: Format README with Prettier**

Run: `npx prettier --write README.md`

Expected: README is formatted

**Step 5: Commit README changes**

```bash
git add README.md
git commit -m "docs: add git hooks documentation to README"
```

---

## Task 12: Final Verification and Documentation Commit

**Files:**
- All configuration files

**Step 1: Verify all hooks exist**

Run: `ls -la .husky/`

Expected: Shows `pre-commit`, `commit-msg`, `pre-push` files

**Step 2: Verify all configuration files exist**

Run: `ls -la .lintstagedrc.json commitlint.config.js`

Expected: Both configuration files exist

**Step 3: Verify package.json has prepare script**

Run: `grep '"prepare"' package.json`

Expected: Shows `"prepare": "husky"`

**Step 4: Run full validation manually**

```bash
npm run test
npm run build
npm run lint
npx tsc --noEmit
```

Expected: All commands succeed

**Step 5: Create final documentation commit**

```bash
git add -A
git commit -m "docs: complete husky git hooks setup

- Installed husky v9, lint-staged, and commitlint
- Configured pre-commit hook with lint-staged for fast checks
- Configured commit-msg hook with commitlint for conventional commits
- Configured pre-push hook with comprehensive validation
- Updated README with hooks documentation and usage examples
- All hooks tested and verified working

Closes: husky setup task"
```

---

## Validation Checklist

After completing all tasks, verify:

- [ ] `.husky/` directory exists with three hooks: pre-commit, commit-msg, pre-push
- [ ] All hooks are executable (`ls -l .husky/`)
- [ ] `.lintstagedrc.json` configuration exists
- [ ] `commitlint.config.js` configuration exists
- [ ] `package.json` has `"prepare": "husky"` script
- [ ] All four packages installed: husky, lint-staged, @commitlint/cli, @commitlint/config-conventional
- [ ] Pre-commit hook formats and lints staged files
- [ ] Commit-msg hook blocks invalid commit messages
- [ ] Pre-push hook runs tests, build, lint, and type-check
- [ ] README.md documents git hooks usage
- [ ] Team members will get hooks on `npm install`

## Testing Scenarios

### Test 1: Pre-commit with formatting issues

```bash
echo "const x=1;const y=2;" > test.ts
git add test.ts
git commit -m "test: formatting"
# Expected: File gets formatted, commit succeeds
git rm test.ts && rm test.ts
git commit -m "chore: cleanup"
```

### Test 2: Commit-msg with invalid message

```bash
git commit --allow-empty -m "bad message"
# Expected: Blocked with error
git commit --allow-empty -m "test: valid message"
# Expected: Succeeds
git reset --hard HEAD~1
```

### Test 3: Pre-push validation

```bash
git push --dry-run
# Expected: Runs test, build, lint, type-check
```

---

## Rollback Instructions

If hooks cause issues:

```bash
# Disable hooks temporarily
export HUSKY=0

# Or remove completely
rm -rf .husky
npm uninstall husky lint-staged @commitlint/cli @commitlint/config-conventional
# Remove "prepare" script from package.json manually
```

---

## Success Criteria

✅ All git hooks installed and functional
✅ Pre-commit runs in <3 seconds
✅ Invalid commit messages blocked
✅ Comprehensive pre-push validation
✅ Documentation complete
✅ Team can use `--no-verify` in emergencies
✅ Hooks auto-install on `npm install`

---

**Implementation Time Estimate:** 30-45 minutes
**Testing Time Estimate:** 15-20 minutes
**Total:** ~1 hour

**Dependencies:** Requires existing Prettier, ESLint, Jest, and TypeScript configuration
**Branch Recommendation:** Implement on `main` or create `feature/husky-setup` branch
