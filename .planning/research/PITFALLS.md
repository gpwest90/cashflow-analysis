# Pitfalls Research

**Domain:** Personal finance / Google Sheets integration
**Researched:** 2026-01-16
**Confidence:** HIGH (verified with official documentation)

---

## Critical Pitfalls

These mistakes cause rewrites, data loss, or security breaches. Must address early.

---

### Pitfall 1: OAuth Refresh Token Expiration in Testing Mode

**What goes wrong:**
Users suddenly can't access their Google Sheets. The app shows "invalid_grant" errors. Tokens stop working after 7 days with no warning.

**Why it happens:**
Google Cloud projects with OAuth consent screen in "Testing" status have refresh tokens that expire in 7 days. Developers build and test for weeks, never hitting this limit, then deploy and users start losing access.

**How to avoid:**
- Move consent screen to "Production" status before any real users
- Account for 4-6 week verification timeline in launch plans
- For friends/family testing: add them as "Test Users" in Google Cloud Console (up to 100 users, still 7-day expiry)
- Implement token refresh error handling from day one - catch `invalid_grant` and prompt re-authentication

**Warning signs:**
- OAuth consent screen shows "Testing" status
- No error handling for token refresh failures
- Users report "random" disconnections after a week

**Phase to address:** Phase 1 (Foundation) - OAuth implementation must include proper error handling and plan for production verification

**Sources:** [Google OAuth Best Practices](https://developers.google.com/identity/protocols/oauth2/resources/best-practices), [Nango: Google OAuth invalid_grant](https://nango.dev/blog/google-oauth-invalid-grant-token-has-been-expired-or-revoked)

---

### Pitfall 2: 100 Refresh Token Limit Per User

**What goes wrong:**
In distributed systems or when users frequently re-authenticate, old refresh tokens silently become invalid. Users get logged out randomly, API calls fail intermittently.

**Why it happens:**
Google enforces a limit of 100 refresh tokens per Google Account per OAuth client ID. Creating a new token automatically invalidates the oldest one without warning. This hits apps with:
- Multiple server instances refreshing tokens independently
- Users who frequently sign in/out
- Development/staging/production using same client ID

**How to avoid:**
- Store and reuse refresh tokens rather than requesting new ones
- Use a single source of truth for token storage (Supabase)
- Implement distributed locking for token refresh operations
- Use separate OAuth client IDs for dev/staging/production environments

**Warning signs:**
- Users report intermittent auth failures
- Race conditions in token refresh logs
- Multiple server instances refreshing the same user's token

**Phase to address:** Phase 1 (Foundation) - Implement centralized token storage with proper refresh coordination

**Sources:** [Google OAuth Documentation](https://developers.google.com/identity/protocols/oauth2), [Nango: Concurrency with OAuth](https://nango.dev/blog/concurrency-with-oauth-token-refreshes)

---

### Pitfall 3: Google Sheets API Rate Limits Causing Data Sync Failures

**What goes wrong:**
Bulk operations fail silently or partially. Users import 500 transactions, only 200 appear. API returns 429 errors that aren't handled, causing incomplete data states.

**Why it happens:**
Google Sheets API has strict per-minute quotas:
- Read: 300/min per project, 60/min per user
- Write: 300/min per project, 60/min per user

Developers test with small datasets and don't hit limits. Production usage with real transaction volumes exceeds quotas.

**How to avoid:**
- Implement batch operations (combine multiple updates into single API call)
- Use exponential backoff with jitter for 429 responses
- Cache read operations locally
- Limit payload to 2MB per request (Google's recommendation)
- Show progress indicators for bulk operations
- Design for eventual consistency, not instant sync

**Warning signs:**
- 429 "Too many requests" errors in logs
- Partial data in sheets after imports
- Operations timing out (180-second API limit)

**Phase to address:** Phase 2 (Core Features) - Build rate limiting and batching into Sheets integration from the start

**Sources:** [Google Sheets API Limits](https://developers.google.com/workspace/sheets/api/limits), [Google Sheets Performance Guide](https://developers.google.com/workspace/sheets/api/guides/performance)

---

### Pitfall 4: Row-Level Security (RLS) Disabled During Development

**What goes wrong:**
Launching with RLS disabled exposes all users' financial data to any authenticated user. A single malicious request can access or modify everyone's transactions.

**Why it happens:**
RLS adds friction during development. Developers disable it to "move faster" and forget to enable it before launch. Supabase tables default to public access without RLS.

**How to avoid:**
- Enable RLS immediately when creating tables
- Create policies that restrict access to own data: `auth.uid() = user_id`
- Test RLS policies in development, not just at launch
- Use Supabase's built-in RLS testing in dashboard
- Add CI checks that verify RLS is enabled on all tables

**Warning signs:**
- Tables show "RLS disabled" in Supabase dashboard
- No `user_id` column or foreign key to auth.users
- Queries work without passing user context

**Phase to address:** Phase 1 (Foundation) - RLS enabled from first table creation, never disabled

**Sources:** [Supabase Production Checklist](https://supabase.com/docs/guides/deployment/going-into-prod), [Supabase Security Best Practices 2025](https://github.com/orgs/supabase/discussions/38690)

---

### Pitfall 5: Transaction Deduplication Failures

**What goes wrong:**
Users upload the same bank statement twice, getting duplicate transactions. Or worse, legitimate transactions are incorrectly flagged as duplicates and skipped.

**Why it happens:**
Naive deduplication (matching on amount + date) fails because:
- Same amount purchases on same day (two coffees)
- Bank post dates vs transaction dates differ
- Different description formats for same merchant
- Recurring charges at same amount

**How to avoid:**
- Create composite fingerprint: hash of (account, date-week, amount, description-normalized)
- Use "date-week" not exact date to handle posting delays
- Store fingerprints in Supabase for O(1) lookup
- Show users potential duplicates for confirmation rather than auto-skip
- Never auto-delete - flag and let user decide

**Warning signs:**
- Users report missing transactions
- Users report duplicate entries
- Same recurring bill appears multiple times per month

**Phase to address:** Phase 2 (Core Features) - Design deduplication algorithm before building import

**Sources:** [Modern Treasury: Deduplication at Scale](https://www.moderntreasury.com/journal/deduplication-at-scale)

---

### Pitfall 6: Bank CSV Format Chaos

**What goes wrong:**
App works perfectly with Chase exports but fails on Bank of America. Date parsing errors, amount sign confusion, missing columns. Each new bank is a fire drill.

**Why it happens:**
Banks have no standard CSV format:
- Different column orders and names
- Dates: MM/DD/YYYY, DD/MM/YYYY, YYYY-MM-DD
- Amounts: negatives as "-100", "(100)", or separate credit/debit columns
- Encodings: UTF-8, UTF-16, Windows-1252
- Delimiters: comma, semicolon, tab
- Currency symbols in amount fields

**How to avoid:**
- Build a CSV preview/mapping UI - let users map columns
- Support multiple date format detection
- Normalize amounts: always parse to signed decimal
- Validate encoding before parsing (detect BOM)
- Handle both single-amount and credit/debit column patterns
- Store original row data for debugging

**Warning signs:**
- Support requests spike when adding new bank
- Amounts appearing with wrong sign
- Dates parsing as invalid
- Special characters rendering as garbage

**Phase to address:** Phase 2 (Core Features) - Build flexible parser with user mapping, not hard-coded formats

**Sources:** [Oracle: Preparing CSV Files for Import](https://docs.oracle.com/en/cloud/saas/netsuite/ns-online-help/section_1508962727.html), [FreeAgent CSV Guide](https://support.freeagent.com/hc/en-us/articles/115001222564-Format-a-CSV-file-to-upload-a-bank-statement)

---

### Pitfall 7: Regex Categorization Catastrophic Backtracking

**What goes wrong:**
Adding a new categorization rule makes the app hang. Certain transaction descriptions take 30+ seconds to process. Server times out on large imports.

**Why it happens:**
User-created regex rules with nested quantifiers like `.*amazon.*` or `(.*)+` cause exponential backtracking. One bad rule can freeze the entire categorization engine.

**How to avoid:**
- Don't allow raw regex from users - provide pattern builder UI
- Use simple substring matching for most cases
- If using regex, add timeout/limit per match (e.g., 100ms)
- Validate rules against test cases before saving
- Use possessive quantifiers or atomic groups when possible
- Pre-compile and cache regex patterns

**Warning signs:**
- Single transactions taking seconds to categorize
- CPU spikes during categorization
- Timeouts on large batches that used to work

**Phase to address:** Phase 2 (Core Features) - Design safe rule system, not raw regex exposure

**Sources:** [Catastrophic Backtracking](https://www.regular-expressions.info/catastrophic.html), [Regex Optimization Techniques](https://last9.io/blog/regex-optimization-techniques/)

---

## Technical Debt Patterns

| Shortcut | Immediate Benefit | Long-term Cost | When Acceptable |
|----------|-------------------|----------------|-----------------|
| Disable RLS for faster dev | No policy debugging | Security breach risk | NEVER for financial data |
| Skip token refresh handling | Faster OAuth impl | Users randomly logged out | Never - implement day 1 |
| Hard-code bank CSV format | Quick first bank support | Rewrite for each new bank | Only for MVP with single known bank |
| Store rules as raw regex | Maximum flexibility | Catastrophic backtracking | Only with strict validation layer |
| Single API call per transaction | Simpler code | Rate limit failures at scale | Only for <50 transactions/batch |
| Manual schema changes in Supabase UI | Quick prototyping | Can't replicate across environments | Development only, use migrations for production |
| Skip CSV encoding detection | Works on test files | Garbage characters in production | Never - bank files vary widely |

---

## Integration Gotchas

| Integration | Common Mistake | Correct Approach |
|-------------|----------------|------------------|
| Google OAuth | Not handling `invalid_grant` errors | Catch error, clear tokens, redirect to re-auth flow |
| Google Sheets API | Making individual requests per cell/row | Batch operations: `spreadsheets.values.batchUpdate` |
| Google Sheets API | Reading entire sheet to find data | Use A1 notation ranges, filter on server side |
| Supabase Auth | Integrating auth after building features | Design auth flow first, build features on top |
| Supabase RLS | Using RLS for complex business logic | RLS for access control only, app code for business logic |
| Supabase | Direct table creation in dashboard | Use migrations (Drizzle/Prisma) from day one |
| CSV Import | Assuming UTF-8 encoding | Detect encoding with BOM check or library |
| CSV Import | Parsing dates without locale context | Support multiple formats, preview to user for confirmation |

---

## Security Mistakes

| Mistake | Risk | Prevention |
|---------|------|------------|
| Storing Google refresh tokens client-side | Token theft via XSS | Store in Supabase, server-side only |
| RLS disabled on any table | Full data exposure | Audit all tables, enable RLS immediately |
| Using service_role key in client code | Full database access to attackers | Only anon key in client, service_role server-side only |
| No rate limiting on auth endpoints | Credential stuffing attacks | Use Supabase's built-in rate limits, don't bypass |
| Logging full transaction data | PII in logs | Log IDs and metadata only, never amounts/descriptions |
| Sharing bank CSV files in error reports | Financial data exposure | Never log or store raw CSV content |
| Same OAuth client for dev/staging/prod | Token collision, accidental prod data access | Separate Google Cloud projects per environment |
| No HTTPS enforcement | Token interception | Supabase enforces by default, verify custom domains |

---

## "Looks Done But Isn't" Checklist

- [ ] **OAuth Integration:** Often missing refresh token expiration handling - verify app recovers gracefully when tokens expire
- [ ] **Google Sheets sync:** Often missing rate limit handling - verify 429 responses trigger backoff, not silent failure
- [ ] **CSV Import:** Often missing encoding detection - test with files from different banks/regions
- [ ] **Categorization rules:** Often missing performance limits - test with 1000+ rules and malformed patterns
- [ ] **Deduplication:** Often missing edge cases - test with same-day same-amount transactions
- [ ] **RLS Policies:** Often missing negative tests - verify users cannot access other users' data
- [ ] **Error handling:** Often missing user-friendly messages - verify API errors don't show raw stack traces
- [ ] **Data export:** Often missing - users need to get their data out (GDPR right to data portability)

---

## Pitfall-to-Phase Mapping

| Pitfall | Prevention Phase | Verification |
|---------|------------------|--------------|
| OAuth token expiration | Phase 1 (Foundation) | Test by waiting 7 days in test mode, verify re-auth flow works |
| 100 refresh token limit | Phase 1 (Foundation) | Load test with multiple concurrent sessions |
| Sheets API rate limits | Phase 2 (Core Features) | Import 500+ transactions, verify batching and backoff |
| RLS disabled | Phase 1 (Foundation) | Audit query in Supabase: `SELECT tablename FROM pg_tables WHERE schemaname = 'public' AND NOT rowsecurity;` |
| Transaction deduplication | Phase 2 (Core Features) | Upload same CSV twice, verify no duplicates |
| Bank CSV format chaos | Phase 2 (Core Features) | Test with exports from 3+ different banks |
| Regex catastrophic backtracking | Phase 2 (Core Features) | Test rules with 10KB transaction descriptions |
| Production OAuth verification | Pre-launch | Submit verification 6 weeks before public launch |
| GDPR compliance (data portability) | Phase 3 (Polish) | Verify users can export all their data |

---

## Phase-Specific Warnings

### Phase 1 (Foundation)
- **OAuth:** Don't skip error handling to "ship faster" - token issues will surface immediately with real users
- **Supabase:** Enable RLS from first migration, no exceptions
- **Architecture:** Decide token storage strategy now - changing later requires migration

### Phase 2 (Core Features)
- **CSV Import:** Build mapping UI, not format detection magic - users know their banks, let them help
- **Categorization:** Start with substring matching, add regex only if needed and with safeguards
- **Sheets Sync:** Implement batching from the start - refactoring individual calls is painful

### Phase 3 (Polish)
- **Production verification:** Start Google OAuth verification process early - 4-6 weeks minimum
- **Data export:** Required for GDPR, implement before expanding beyond friends/family

---

## Sources

### Official Documentation (HIGH confidence)
- [Google Sheets API Limits](https://developers.google.com/workspace/sheets/api/limits)
- [Google OAuth Best Practices](https://developers.google.com/identity/protocols/oauth2/resources/best-practices)
- [Google Sheets API Troubleshooting](https://developers.google.com/workspace/sheets/api/troubleshoot-api-errors)
- [Supabase Production Checklist](https://supabase.com/docs/guides/deployment/going-into-prod)
- [Google OAuth Consent Screen Configuration](https://developers.google.com/workspace/guides/configure-oauth-consent)

### Technical Resources (MEDIUM confidence)
- [Modern Treasury: Deduplication at Scale](https://www.moderntreasury.com/journal/deduplication-at-scale)
- [Catastrophic Backtracking](https://www.regular-expressions.info/catastrophic.html)
- [Nango: Google OAuth invalid_grant](https://nango.dev/blog/google-oauth-invalid-grant-token-has-been-expired-or-revoked)
- [Nango: Concurrency with OAuth Token Refreshes](https://nango.dev/blog/concurrency-with-oauth-token-refreshes)
- [Capital One: Rules vs Machine Learning](https://www.capitalone.com/tech/machine-learning/rules-vs-machine-learning/)

### Community Insights (MEDIUM confidence)
- [Supabase Security Best Practices 2025](https://github.com/orgs/supabase/discussions/38690)
- [Supabase Common Mistakes](https://hrekov.com/blog/supabase-common-mistakes)
- [3 Biggest Mistakes Using Supabase](https://medium.com/@lior_amsalem/3-biggest-mistakes-using-supabase-854fe45712e3)

---

*Pitfalls research for: personal finance + Google Sheets*
*Researched: 2026-01-16*
