# Project Research Summary

**Project:** Cashflow Analysis
**Domain:** Personal finance / expense tracking web app
**Researched:** 2026-01-16
**Confidence:** HIGH

## Executive Summary

Cashflow Analysis is a personal finance web app with a clear differentiation: users keep their data in Google Sheets while the app provides intelligent categorization and spending insights. The research confirms this is a well-understood domain with established patterns for rules-based categorization, but with specific pitfalls around Google OAuth token management and Sheets API rate limits that must be addressed early.

The recommended stack is **Next.js 16 + Auth.js v5 + google-spreadsheet + Supabase + Tailwind CSS v4**, all deployed on Vercel. This combination provides native Vercel optimization, proper Google OAuth refresh token handling (critical for sustained Sheets access), and a clean developer experience.

The key technical insight is that the **Rules Engine should be the central, well-isolated component**. Everything else (Google Sheets integration, user feedback, summaries) interacts through clear interfaces. Rules are data stored in Supabase, not hardcoded logic — enabling user customization and learning without code changes.

## Key Findings

### Recommended Stack

Next.js 16.1 with Turbopack, Auth.js v5 (beta) for Google OAuth with automatic refresh token management, google-spreadsheet npm package for clean Sheets API access, and Supabase for metadata storage. Tailwind CSS v4 for styling (CSS-first config, no config file needed).

**Core technologies:**
- **Next.js 16.1**: Vercel-native, Turbopack stable, React 19.2 features
- **Auth.js v5**: Google OAuth with refresh token management — required for sustained Sheets access
- **google-spreadsheet 5.x**: Clean Sheets API wrapper supporting OAuth tokens (not just service accounts)
- **Supabase**: Rules, categories, user preferences — NOT raw transaction data
- **Tailwind CSS v4**: CSS-first configuration, 5x faster builds

### Expected Features

**Must have (table stakes):**
- Google sign-in authentication
- Transaction import from Google Sheets
- Auto-categorization with manual override
- Monthly spending summaries by category
- Search/filter transactions

**Should have (competitive):**
- Hierarchical categories (category → subcategory)
- Learning from manual corrections (new rules generated)
- Uncategorized transaction highlighting
- Periodic payment detection (v1.x)

**Defer (v2+):**
- Scenario modeling / what-if projections
- Multiple Sheets support
- Budget targets and alerts

### Architecture Approach

Three-tier pattern: data ingestion (Sheets reader), rules engine (categorization), and presentation (React components). The Rules Engine is the core IP — it processes transactions against user-configurable rules stored in Supabase. Key pattern: when users manually categorize, extract stable merchant patterns to generate reusable rules.

**Major components:**
1. **Auth Service** — Google OAuth + token management
2. **Sheet Reader** — Google Sheets API integration, transaction normalization
3. **Rules Engine** — Categorization logic with priority-based rule matching
4. **Summary Generator** — Aggregation by category/time period
5. **Learning System** — Rule generation from user corrections

### Critical Pitfalls

1. **OAuth tokens expire in 7 days in Testing mode** — Must move to Production status (4-6 week verification) before real users. Implement `invalid_grant` error handling from day one.

2. **Google Sheets API rate limits (300/min/project, 60/min/user)** — Batch all operations, implement exponential backoff. Design for eventual consistency.

3. **RLS must never be disabled** — Financial data requires Row-Level Security from first table creation. No exceptions, no "temporary" disabling.

4. **Bank CSV formats have no standard** — Build a mapping UI where users define columns, not format detection magic. Support multiple date formats and amount patterns.

5. **Transaction deduplication is hard** — Same-day same-amount purchases break naive approaches. Use composite fingerprints (account + date-week + amount + normalized-description).

## Implications for Roadmap

Based on research, suggested phase structure:

### Phase 1: Foundation
**Rationale:** Everything depends on authentication and data layer. OAuth token handling is critical for Sheets access.
**Delivers:** Working auth, Supabase tables with RLS, basic UI shell
**Addresses:** Google sign-in, secure data storage
**Avoids:** OAuth token expiration pitfall, RLS security issues

### Phase 2: Categories & Rules Engine
**Rationale:** Core IP that can be built and tested in isolation before Google integration
**Delivers:** Category management (hierarchical), rules engine, default categories/rules
**Addresses:** Category customization, auto-categorization foundation
**Uses:** Supabase for rules storage, adjacency list pattern for hierarchy

### Phase 3: Google Sheets Integration
**Rationale:** Complex OAuth scope expansion + API rate limiting. Benefits from stable foundation.
**Delivers:** Sheet linking, transaction reading, CSV parsing
**Addresses:** Transaction import, Google Sheets connection
**Avoids:** Rate limit pitfall, CSV format chaos

### Phase 4: Categorization Flow
**Rationale:** Needs all previous phases working together
**Delivers:** Transaction list, manual categorization, learning system
**Addresses:** Auto-categorization, manual override, learning from corrections
**Avoids:** Regex catastrophic backtracking (use safe pattern matching)

### Phase 5: Summaries & Insights
**Rationale:** Pure computation on categorized data, can be added incrementally
**Delivers:** Monthly summaries, category breakdowns, spending trends
**Addresses:** Monthly spending summaries, periodic payment detection

### Phase Ordering Rationale

- **Auth before everything**: All features require knowing who the user is
- **Supabase setup early**: RLS policies must be in place before any user data
- **Rules engine before Sheets**: Core logic can be tested with mock data
- **Sheets integration is complex**: Extended OAuth scopes, rate limiting — needs stable foundation
- **Learning system after manual categorization**: Need baseline before improving
- **Summaries last**: Pure computation, no dependencies on later features

### Research Flags

Phases likely needing deeper research during planning:
- **Phase 3 (Google Sheets)**: OAuth scope expansion patterns, rate limit handling strategies
- **Phase 4 (Learning System)**: Merchant pattern extraction algorithms

Phases with standard patterns (skip research-phase):
- **Phase 1 (Foundation)**: Well-documented Next.js + Auth.js + Supabase patterns
- **Phase 2 (Categories)**: Standard CRUD with hierarchical data
- **Phase 5 (Summaries)**: Basic aggregation and charting

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | Official documentation, current versions verified |
| Features | HIGH | Multiple competitor analysis, user research sources |
| Architecture | HIGH | Well-established patterns (Rules Engine, adjacency list) |
| Pitfalls | HIGH | Verified with official Google/Supabase documentation |

**Overall confidence:** HIGH

### Gaps to Address

- **Exact Sheets format**: Need to decide expected column names, or build flexible mapping UI
- **Initial category list**: What 10-12 default categories to start with
- **Merchant pattern extraction**: How learning system identifies stable patterns from descriptions
- **Production OAuth verification**: Timeline planning for 4-6 week Google verification process

## Sources

### Primary (HIGH confidence)
- [Next.js 16 Release Notes](https://nextjs.org/blog/next-16)
- [Auth.js v5 Migration Guide](https://authjs.dev/getting-started/migrating-to-v5)
- [Google Sheets API Limits](https://developers.google.com/workspace/sheets/api/limits)
- [Google OAuth Best Practices](https://developers.google.com/identity/protocols/oauth2/resources/best-practices)
- [Supabase Production Checklist](https://supabase.com/docs/guides/deployment/going-into-prod)
- [google-spreadsheet npm](https://github.com/theoephraim/node-google-spreadsheet)

### Secondary (MEDIUM confidence)
- [NerdWallet Best Budget Apps 2026](https://www.nerdwallet.com/finance/learn/best-budget-apps)
- [Modern Treasury: Deduplication at Scale](https://www.moderntreasury.com/journal/deduplication-at-scale)
- [Rules Engine Design Pattern - Nected](https://www.nected.ai/blog/rules-engine-design-pattern)

### Tertiary (LOW confidence)
- Community discussions on Supabase security patterns

---
*Research completed: 2026-01-16*
*Ready for requirements: yes*
