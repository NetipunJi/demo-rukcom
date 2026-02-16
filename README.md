# NestJS CMS Phase 1 Foundation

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
