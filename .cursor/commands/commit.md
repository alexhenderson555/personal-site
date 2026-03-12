---
name: commit
description: "Stage all changes and create a conventional commit"
---

Review all current changes (git diff and git status). Then:

1. Stage all relevant files (skip .env or secrets)
2. Write a commit message following conventional commits:
   - `feat:` for new features
   - `fix:` for bug fixes
   - `refactor:` for code restructuring
   - `style:` for visual/CSS changes
   - `docs:` for documentation
   - `chore:` for tooling/config
3. Keep the subject line under 72 characters
4. Add a brief body if the change is non-trivial
5. Execute the commit

Do NOT push to remote unless I explicitly ask.
