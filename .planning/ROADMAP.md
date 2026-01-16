# Roadmap: Cashflow Analysis

## Overview

A personal cash flow analysis web app that connects to users' Google Sheets to auto-categorize transactions and reveal spending patterns. The journey progresses from authentication foundation through data import, categorization, and finally spending insights — each phase building on the previous to deliver a complete self-serve expense tracking experience.

## Phases

**Phase Numbering:**
- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions (marked with INSERTED)

- [ ] **Phase 1: Foundation** - Google auth, Supabase setup, UI shell
- [ ] **Phase 2: Categories & Rules Engine** - Hierarchical categories and rule-based matching
- [ ] **Phase 3: Google Sheets Integration** - OAuth sheet connection and transaction import
- [ ] **Phase 4: Transaction Management** - Auto-categorization, search, filter, manual override
- [ ] **Phase 5: Summaries & Insights** - Monthly summaries and periodic payment detection

## Phase Details

### Phase 1: Foundation
**Goal**: Working auth with Google sign-in and secure data storage
**Depends on**: Nothing (first phase)
**Requirements**: AUTH-01, AUTH-02
**Success Criteria** (what must be TRUE):
  1. User can sign in with their Google account
  2. User session persists across browser refresh
  3. Protected routes redirect unauthenticated users to sign-in
**Research**: Unlikely (well-documented Next.js + Auth.js + Supabase patterns)
**Plans**: TBD

Plans:
- [ ] 01-01: TBD

### Phase 2: Categories & Rules Engine
**Goal**: Category hierarchy and rules engine ready for categorization
**Depends on**: Phase 1
**Requirements**: CAT-02, CAT-03
**Success Criteria** (what must be TRUE):
  1. System has default categories with subcategories
  2. User can create/edit/delete categories
  3. Categories display in hierarchy (parent → children)
  4. Rules are stored and can be evaluated against transaction descriptions
**Research**: Unlikely (standard CRUD with hierarchical data)
**Plans**: TBD

Plans:
- [ ] 02-01: TBD

### Phase 3: Google Sheets Integration
**Goal**: Users can connect and import transactions from their Google Sheet
**Depends on**: Phase 2
**Requirements**: IMPORT-01, IMPORT-02
**Success Criteria** (what must be TRUE):
  1. User can connect their Google Sheet via OAuth
  2. User can import transactions from connected sheet
  3. Transactions are stored with deduplication (no double-imports)
**Research**: Likely (OAuth scope expansion, rate limit handling strategies)
**Plans**: TBD

Plans:
- [ ] 03-01: TBD

### Phase 4: Transaction Management
**Goal**: Transactions are auto-categorized and users can search/filter/override
**Depends on**: Phase 3
**Requirements**: CAT-01, CAT-04, CAT-05, IMPORT-03, IMPORT-04
**Success Criteria** (what must be TRUE):
  1. Imported transactions are auto-categorized by rules engine
  2. Uncategorized transactions are visually highlighted
  3. User can manually assign/change any transaction's category
  4. User can search transactions by description, category, or date
  5. User can filter transactions by date range, category, or amount
**Research**: Likely (merchant pattern extraction algorithms for learning)
**Plans**: TBD

Plans:
- [ ] 04-01: TBD

### Phase 5: Summaries & Insights
**Goal**: Users see spending patterns through summaries and periodic payment detection
**Depends on**: Phase 4
**Requirements**: SUM-01, SUM-02, SUM-03
**Success Criteria** (what must be TRUE):
  1. User can view monthly spending summary by category
  2. System detects recurring/periodic payments (subscriptions, bills)
  3. Periodic payments show averaged cost view
**Research**: Unlikely (basic aggregation and charting)
**Plans**: TBD

Plans:
- [ ] 05-01: TBD

## Progress

**Execution Order:**
Phases execute in numeric order: 1 → 2 → 3 → 4 → 5

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Foundation | 0/? | Not started | - |
| 2. Categories & Rules Engine | 0/? | Not started | - |
| 3. Google Sheets Integration | 0/? | Not started | - |
| 4. Transaction Management | 0/? | Not started | - |
| 5. Summaries & Insights | 0/? | Not started | - |
