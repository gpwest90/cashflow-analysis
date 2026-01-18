---
name: creating-skills
description: Creates new Claude Code skills with proper structure, YAML frontmatter, and best practices. Use when the user asks to create a skill, make a new skill, build a skill, or wants to package instructions for reuse.
---

# Creating Claude Code Skills

## Quick Start

Create a new skill by making a directory with a `SKILL.md` file:

```
.claude/skills/your-skill-name/
└── SKILL.md
```

Skills can be stored in:
- **Project**: `.claude/skills/` (shared with project)
- **Personal**: `~/.claude/skills/` (available everywhere)

## SKILL.md Structure

Every skill requires YAML frontmatter with `name` and `description`:

```yaml
---
name: your-skill-name
description: Brief description of what this skill does and when to use it. Include trigger words.
---

# Your Skill Name

## Instructions
[Clear, step-by-step guidance]

## Examples
[Concrete input/output examples]
```

## Field Requirements

### name
- Maximum 64 characters
- Lowercase letters, numbers, and hyphens only
- No XML tags
- Cannot contain "anthropic" or "claude"
- Use gerund form: `processing-pdfs`, `analyzing-data`, `creating-reports`

### description
- Maximum 1024 characters
- Must be non-empty
- No XML tags
- **Write in third person** (not "I can help" or "You can use")
- Include both what the skill does AND when to use it
- Include trigger keywords for discovery

**Good description:**
```yaml
description: Generates SQL queries for BigQuery analytics. Use when analyzing data, creating reports, or querying the data warehouse.
```

**Bad description:**
```yaml
description: Helps with queries
```

## Core Principles

### 1. Be Concise
Only include information Claude doesn't already know. Challenge each paragraph:
- "Does Claude really need this explanation?"
- "Can I assume Claude knows this?"

### 2. Progressive Disclosure
Keep SKILL.md under 500 lines. Split into separate files for detailed content:

```
my-skill/
├── SKILL.md              # Main instructions (loaded when triggered)
├── REFERENCE.md          # Detailed reference (loaded as needed)
├── EXAMPLES.md           # Extended examples (loaded as needed)
└── scripts/
    └── helper.py         # Utility script (executed, not loaded)
```

Reference additional files from SKILL.md:
```markdown
For advanced configuration, see [REFERENCE.md](REFERENCE.md)
```

### 3. Set Appropriate Freedom

**High freedom** (multiple valid approaches):
```markdown
## Code Review
1. Analyze structure and organization
2. Check for bugs or edge cases
3. Suggest improvements
```

**Low freedom** (fragile operations):
```markdown
## Database Migration
Run exactly: `python scripts/migrate.py --verify --backup`
Do not modify flags.
```

## Common Patterns

### Template Pattern
```markdown
## Output Format
Use this structure:

# [Title]

## Summary
[Overview]

## Details
[Content]
```

### Examples Pattern
```markdown
## Commit Messages

**Input**: Added user auth with JWT
**Output**:
feat(auth): implement JWT authentication

Add login endpoint and token validation
```

### Workflow Pattern
```markdown
## Processing Workflow

1. Analyze input: `python scripts/analyze.py input.pdf`
2. Review output in `fields.json`
3. If errors, fix and re-run step 1
4. Apply changes: `python scripts/apply.py`
5. Verify: `python scripts/verify.py`
```

### Conditional Pattern
```markdown
## Document Handling

**Creating new?** → Use template in TEMPLATES.md
**Editing existing?** → Follow editing workflow below
```

## Anti-Patterns to Avoid

1. **Vague descriptions**: "Helps with documents"
2. **Too many options**: Pick a default, mention alternatives only if needed
3. **Time-sensitive info**: Don't say "after August 2025, use new API"
4. **Inconsistent terminology**: Pick one term ("endpoint" not "URL/route/path")
5. **Windows paths**: Always use forward slashes (`scripts/helper.py`)
6. **Deeply nested references**: Keep references one level deep from SKILL.md
7. **Magic numbers**: Document why constants have specific values

## Checklist Before Finishing

- [ ] `name` follows format (lowercase, hyphens, under 64 chars)
- [ ] `description` is specific and includes trigger words
- [ ] Written in third person
- [ ] SKILL.md under 500 lines
- [ ] No time-sensitive information
- [ ] Consistent terminology
- [ ] Forward slashes in all paths
- [ ] Examples are concrete, not abstract
