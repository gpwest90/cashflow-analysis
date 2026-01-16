# Cashflow Analysis

## What This Is

A web app for personal cash flow analysis. Users sign in with Google, link their own Google Sheet containing bank transaction exports, and the app auto-categorizes transactions to reveal spending patterns. Designed for a small group (friends, family, colleagues) where each person controls their own data.

## Core Value

Turn raw bank transaction data into clear, categorized spending summaries so users understand where their money goes.

## Requirements

### Validated

(None yet — ship to validate)

### Active

- [ ] Google sign-in authentication
- [ ] Google Sheets integration (OAuth or URL paste — whichever is simpler)
- [ ] Import transactions from user's linked Google Sheet
- [ ] Auto-categorize transactions using regex-based rules
- [ ] Default category set with subcategories (hierarchical)
- [ ] Manual categorization for uncategorized transactions
- [ ] Manual categorization teaches the system (updates matching rules)
- [ ] Monthly spending summaries by category
- [ ] Periodic payment detection and averaging across time periods

### Out of Scope

- AI/LLM-based categorization — keeping it rule-based and deterministic
- Community-shared categorization patterns — each user's rules are their own
- Real-time bank connections (Plaid, etc.) — users manage their own exports
- Mobile app — web-first

## Context

The creator already built this as a Google Sheet using regex matching and manual categorization. It works but is hard to maintain and share. This app productizes that approach.

The motivation is scenario planning: understanding historical spend patterns to answer questions like "how much can my income drop before cash flow goes negative?" V1 focuses on the foundation (import + categorize + summarize). Projections and what-if modeling are future phases.

Users are comfortable with spreadsheets. They export CSVs from their bank, import into Google Sheets. The app reads from that sheet — users keep their data in their own Google account.

## Constraints

- **Tech stack**: Node.js, Supabase (if persistence needed), deployed on Vercel
- **Auth**: Google sign-in (natural fit for Sheets integration)
- **Data ownership**: User data stays in their Google Sheet — app reads, doesn't store raw transactions
- **Categorization**: Regex/rule-based only, no AI inference

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Rule-based categorization over AI | Deterministic, no API costs, user has full control | — Pending |
| Google Sheets as data source | Users keep their data, familiar format, no bank integrations needed | — Pending |
| Hierarchical categories | Enables granular tracking (Groceries → Whole Foods) without losing high-level view | — Pending |

---
*Last updated: 2026-01-16 after initialization*
