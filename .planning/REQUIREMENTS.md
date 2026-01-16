# Requirements: Cashflow Analysis

**Defined:** 2026-01-16
**Core Value:** Turn raw bank transaction data into clear, categorized spending summaries so users understand where their money goes.

## v1 Requirements

Requirements for initial release. Each maps to roadmap phases.

### Authentication

- [ ] **AUTH-01**: User can sign in with Google account
- [ ] **AUTH-02**: User session persists across browser refresh (via Supabase Auth)

### Data Import

- [ ] **IMPORT-01**: User can connect their Google Sheet via OAuth
- [ ] **IMPORT-02**: User can import transactions from their linked Google Sheet
- [ ] **IMPORT-03**: User can search transactions by description, category, or date
- [ ] **IMPORT-04**: User can filter transactions by date range, category, or amount

### Categorization

- [ ] **CAT-01**: Transactions are auto-categorized using regex-based rules
- [ ] **CAT-02**: User can create and manage category hierarchy (categories with subcategories)
- [ ] **CAT-03**: System provides default category set with subcategories
- [ ] **CAT-04**: User can manually assign/change a transaction's category
- [ ] **CAT-05**: Uncategorized transactions are highlighted for user attention

### Summaries & Insights

- [ ] **SUM-01**: User can view monthly spending summary by category
- [ ] **SUM-02**: System detects periodic/recurring payments (subscriptions, bills)
- [ ] **SUM-03**: Periodic payments are averaged across time periods for "true cost" view

## v2 Requirements

Deferred to future release. Tracked but not in current roadmap.

### Categorization

- **CAT-V2-01**: Manual categorization edits generate new rules for future transactions (learning system)
- **CAT-V2-02**: Categorization shows confidence/which rule matched

### Summaries & Insights

- **SUM-V2-01**: User can view month-over-month spending comparison
- **SUM-V2-02**: User can view category spending trends over time

### Data Export

- **EXPORT-V2-01**: User can export transactions and summaries as CSV

### UI/UX

- **UI-V2-01**: App is mobile-responsive for read-only use on phones

## Out of Scope

Explicitly excluded. Documented to prevent scope creep.

| Feature | Reason |
|---------|--------|
| Real-time bank sync (Plaid) | Privacy concerns, expensive, users manage their own exports |
| AI/LLM categorization | Unpredictable results, expensive API costs, user wants deterministic rules |
| Investment tracking | Different domain, scope creep |
| Bill payment features | Massive compliance burden, focus is on analysis not actions |
| Social/community features | Privacy minefield, feature creep |
| Multi-currency support | Complexity, v2+ consideration |
| Mobile app | Web-first approach |

## Traceability

Which phases cover which requirements. Updated by create-roadmap.

| Requirement | Phase | Status |
|-------------|-------|--------|
| AUTH-01 | Phase 1 | Pending |
| AUTH-02 | Phase 1 | Pending |
| IMPORT-01 | Phase 3 | Pending |
| IMPORT-02 | Phase 3 | Pending |
| IMPORT-03 | Phase 4 | Pending |
| IMPORT-04 | Phase 4 | Pending |
| CAT-01 | Phase 4 | Pending |
| CAT-02 | Phase 2 | Pending |
| CAT-03 | Phase 2 | Pending |
| CAT-04 | Phase 4 | Pending |
| CAT-05 | Phase 4 | Pending |
| SUM-01 | Phase 5 | Pending |
| SUM-02 | Phase 5 | Pending |
| SUM-03 | Phase 5 | Pending |

**Coverage:**
- v1 requirements: 14 total
- Mapped to phases: 14 ✓
- Unmapped: 0

---
*Requirements defined: 2026-01-16*
*Last updated: 2026-01-16 after initial definition*
