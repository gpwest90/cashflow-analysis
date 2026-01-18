# Complete Skill Examples

## Example 1: Simple Instruction Skill

```yaml
---
name: writing-commits
description: Generates conventional commit messages from git diffs. Use when committing code, writing commit messages, or reviewing staged changes.
---

# Writing Commit Messages

## Format

type(scope): brief description

Body explaining the "why" (optional)

## Types
- feat: New feature
- fix: Bug fix
- docs: Documentation
- refactor: Code restructuring
- test: Adding tests
- chore: Maintenance

## Examples

**Input**: Fixed null pointer when user has no avatar
**Output**:
fix(profile): handle missing avatar gracefully

Check for null before accessing avatar URL
```

## Example 2: Skill with Reference Files

```
data-analysis/
├── SKILL.md
├── SCHEMAS.md
└── QUERIES.md
```

**SKILL.md:**
```yaml
---
name: data-analysis
description: Analyzes company data using BigQuery. Use when querying data, generating reports, or analyzing metrics.
---

# Data Analysis

## Quick Start

Query data using the schemas in [SCHEMAS.md](SCHEMAS.md).

Common query patterns in [QUERIES.md](QUERIES.md).

## Rules
- Always filter `WHERE is_test = FALSE`
- Use UTC timestamps
- Aggregate by day unless specified otherwise
```

## Example 3: Skill with Scripts

```
pdf-processing/
├── SKILL.md
└── scripts/
    ├── extract_text.py
    └── validate.py
```

**SKILL.md:**
```yaml
---
name: pdf-processing
description: Extracts and processes PDF content. Use when working with PDFs, extracting text, or analyzing documents.
---

# PDF Processing

## Extract Text

python scripts/extract_text.py input.pdf > output.txt

## Validate Output

python scripts/validate.py output.txt

Returns "OK" or lists issues to fix.
```

## Example 4: Domain-Specific Skill

```yaml
---
name: supabase-queries
description: Writes Supabase database queries and RLS policies. Use when creating tables, writing queries, or configuring row-level security.
---

# Supabase Database Patterns

## Creating Tables

Always include:
- `id uuid primary key default gen_random_uuid()`
- `created_at timestamptz default now()`
- `updated_at timestamptz default now()`

## RLS Policies

Enable RLS on every table:

alter table my_table enable row level security;

create policy "Users see own data"
  on my_table for select
  using (auth.uid() = user_id);

## Common Patterns

### Soft Deletes
Add `deleted_at timestamptz` instead of deleting rows.

### Audit Trail
Use triggers to populate `updated_at` automatically.
```

## Example 5: Workflow Skill

```yaml
---
name: code-review
description: Performs structured code reviews with checklists. Use when reviewing PRs, auditing code, or checking for issues.
---

# Code Review Process

## Checklist

Copy and complete:

- [ ] No security vulnerabilities (SQL injection, XSS)
- [ ] Error handling is appropriate
- [ ] No hardcoded secrets or credentials
- [ ] Tests cover new functionality
- [ ] No console.log/print statements
- [ ] Types are correct (if TypeScript)

## Review Steps

1. Read PR description and linked issues
2. Review changed files for logic errors
3. Check test coverage
4. Run tests locally if complex changes
5. Provide actionable feedback

## Feedback Format

**File**: `path/to/file.ts:42`
**Issue**: Description of problem
**Suggestion**: How to fix it
```
