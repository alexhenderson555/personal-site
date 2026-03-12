---
name: project-health-check
description: "Run automated code quality checks: linting, type checking, and build verification"
---

# Project Health Check

Run all automated quality checks and report results.

## Steps

1. Run the health check script:
```bash
node .cursor/skills/project-health-check/scripts/check.mjs
```

2. Report results in this format:

```markdown
## Health Check Results

| Check        | Status | Details          |
|-------------|--------|------------------|
| TypeScript  | PASS/FAIL | error count   |
| Lint        | PASS/FAIL | warning count |
| Build       | PASS/FAIL | error details |

**Overall: HEALTHY / NEEDS ATTENTION**
```

3. If any check fails, list specific files and errors that need fixing.

## When to Use
- After implementing a new feature
- Before committing code
- When something seems broken
