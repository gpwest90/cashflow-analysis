---
name: creating-plans
description: Creates structured implementation plans for multi-step tasks. Use when starting new features, complex changes, or any work requiring coordination across multiple files or sessions.
---

# Creating Effective Plans

## When to Create a Plan

Create a plan when:
- Task spans multiple files or components
- Work may continue across context windows
- Requirements need validation criteria
- Multiple steps must be coordinated

## Plan Structure

### 1. Feature List (JSON format)

Create a structured JSON file documenting all requirements:

```json
{
  "features": [
    {
      "id": "feature-1",
      "category": "authentication",
      "description": "User login with email/password",
      "validation": [
        "Login form accepts email and password",
        "Invalid credentials show error message",
        "Successful login redirects to dashboard"
      ],
      "passes": false
    }
  ]
}
```

**Why JSON?** Models are less likely to inappropriately modify JSON compared to Markdown.

### 2. Progress Tracking

Maintain a progress file with:
- Current session goals
- Completed work summary
- Known issues or blockers
- Next steps

### 3. Session Startup Protocol

Each work session should:
1. Confirm working directory
2. Read progress notes and git history
3. Select highest-priority incomplete feature
4. Verify existing functionality before new work

## Core Principles

### Incremental Approach

Break work into small, verifiable steps. Avoid doing too much at once.

### Structured Updates

After each completed step:
- Commit to git with clear message
- Update progress file
- Mark feature status in plan

### Explicit Verification

Before marking any feature complete:
- Run relevant tests
- Verify end-to-end functionality
- Confirm validation criteria pass

## Plan Template

```markdown
# Implementation Plan: [Feature Name]

## Overview
[Brief description of what will be built]

## Features

### Feature 1: [Name]
**Status**: pending | in-progress | complete
**Validation**:
- [ ] Criterion 1
- [ ] Criterion 2

### Feature 2: [Name]
...

## Progress Log

### Session [Date]
- Completed: [items]
- Issues: [blockers]
- Next: [priorities]
```

## Common Failure Modes

| Problem | Prevention |
|---------|------------|
| Premature completion | Comprehensive feature list with pass/fail states |
| Lost progress | Git commits + progress file updates after each step |
| Incomplete testing | Explicit verification before marking complete |
| Scope confusion | Clear validation criteria for each feature |
