# Code Review Standard

## Purpose

Code reviews catch defects, share knowledge, and maintain quality. Effective reviews improve both code and developers.

## Reviewer Responsibilities

### Review Within 24 Hours

Respond to review requests within one business day. Faster reviews maintain momentum.

### Understand the Context

Read the linked issue or task description. Understand what problem the code solves.

### Test the Changes

Pull the branch and run the code locally. Verify that tests pass and features work.

```bash
git checkout feature-branch
npm install
npm test
npm run start:dev
```

### Provide Actionable Feedback

Write specific suggestions. Explain why changes improve the code.

```markdown
# Good: Specific and actionable
Consider extracting this validation logic into a separate method.
This would make the controller easier to test and the validation reusable.

# Bad: Vague
This could be better.
```

## What to Review

### Correctness

Verify that the code solves the stated problem. Check for logic errors and edge cases.

**Questions to ask:**
- Does this implement the requirements?
- Will this work with boundary values (empty arrays, null, zero)?
- Could race conditions occur?
- Are errors handled properly?

### Architecture

Assess whether the solution fits the codebase architecture.

**Questions to ask:**
- Does this follow existing patterns?
- Is code in the right layer (controller, service, repository)?
- Are dependencies injected correctly?
- Does this maintain separation of concerns?

### Code Quality

Check adherence to coding standards.

**Review for:**
- Type safety (no `any` types)
- Function length (under 50 lines)
- Meaningful names
- Single responsibility
- Error handling
- Proper validation

### Tests

Ensure adequate test coverage.

**Verify:**
- Tests exist for new code
- Tests cover happy paths
- Tests cover error cases
- Tests pass locally
- Coverage meets 80% target

### Security

Identify security vulnerabilities.

**Check for:**
- SQL injection risks
- XSS vulnerabilities
- Exposed secrets or API keys
- Missing authentication checks
- Insufficient input validation
- Unencrypted sensitive data

### Performance

Consider performance implications.

**Watch for:**
- N+1 query patterns
- Missing database indexes
- Unbounded loops or recursion
- Large object creation in loops
- Missing pagination
- Inefficient algorithms

## Feedback Guidelines

### Be Specific

Point to exact lines. Suggest concrete improvements.

```markdown
# Good
Line 45: Extract this into a `validateEmail()` method for reusability.

# Bad
Validation needs work.
```

### Be Respectful

Focus on code, not the person. Frame suggestions constructively.

```markdown
# Good
This approach works, though using a Set here would improve lookup performance from O(n) to O(1).

# Bad
You're doing this wrong. Everyone knows Sets are faster.
```

### Distinguish Severity

Mark feedback as blocking or optional.

```markdown
**Required:** Add error handling for the database call.

**Suggestion:** Consider renaming `data` to `userData` for clarity.
```

### Praise Good Work

Acknowledge clever solutions and improvements.

```markdown
Nice use of generics here—makes this function much more flexible.
```

## Author Responsibilities

### Prepare for Review

Review your own code first. Run tests and formatters before requesting review.

```bash
npm run lint
npm run format
npm test
```

### Write Clear Descriptions

Explain what changed and why. Link to related issues.

```markdown
## Changes
- Add email validation to user creation endpoint
- Implement rate limiting for authentication routes

## Why
Prevent spam account creation and brute force attacks.

Fixes #123
```

### Respond to Feedback

Address all comments. Either make the suggested change or explain why you chose not to.

```markdown
# Addressing feedback
✅ Extracted validation into separate method
✅ Added test for null case
❓ Kept the current error message format to match existing endpoints
```

### Keep Pull Requests Small

Aim for changes under 400 lines. Split large features into smaller PRs.

## Approval Criteria

Approve when:
- Code solves the stated problem
- Tests pass and cover new code
- Code follows standards
- Security issues are addressed
- Performance is acceptable
- Documentation is updated

Block merging when:
- Tests fail
- Security vulnerabilities exist
- Breaking changes lack migration plan
- Code significantly degrades performance

## After Approval

### Merge Promptly

Merge approved PRs within one day. Delays cause merge conflicts.

### Delete Feature Branches

Remove merged branches to keep the repository clean.

```bash
git branch -d feature-branch
git push origin --delete feature-branch
```

## Review Checklist

Use this checklist for every review:

**Functionality**
- [ ] Implements stated requirements
- [ ] Handles edge cases
- [ ] Manages errors properly

**Code Quality**
- [ ] Follows coding standard
- [ ] Names are clear
- [ ] Functions are focused
- [ ] Types are specific

**Tests**
- [ ] Tests exist and pass
- [ ] Coverage meets target
- [ ] Tests verify behavior

**Security**
- [ ] Input validated
- [ ] Authentication checked
- [ ] Secrets not exposed

**Performance**
- [ ] Queries optimized
- [ ] Pagination implemented
- [ ] Resources released

**Documentation**
- [ ] API changes documented
- [ ] Complex logic explained
- [ ] README updated if needed

Thorough reviews prevent bugs and improve code quality.
