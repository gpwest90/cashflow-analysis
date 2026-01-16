# Feature Research

**Domain:** Personal finance / expense tracking
**Researched:** 2026-01-16
**Confidence:** HIGH

## Feature Landscape

### Table Stakes (Users Expect These)

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| Transaction import | Users need to get data into the system somehow | Medium | Your approach: Google Sheets import. Alternatives: CSV import, bank sync (Plaid). Sheets approach is simpler and privacy-preserving |
| Expense categorization | Core value prop - understanding where money goes | Medium | Auto-categorization expected; manual override essential. Your regex approach is solid for v1 |
| Category customization | Everyone's spending patterns differ | Low | Allow users to create/edit categories. Pre-populated defaults help onboarding |
| Monthly spending summaries | Primary output users expect | Low | By-category breakdown, month-over-month comparison. Charts/visualizations expected |
| Search/filter transactions | Users need to find specific transactions | Low | By date, amount, category, description. Essential for verification |
| Secure authentication | Financial data is sensitive | Medium | Google sign-in is table stakes for modern apps. No custom auth needed |
| Data export | Users want control of their data | Low | CSV export at minimum. Builds trust, reduces lock-in anxiety |
| Mobile-responsive UI | Users check finances on phones | Medium | Not mobile app, but responsive web is expected. Read-only mobile may suffice for v1 |

### Differentiators (Competitive Advantage)

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| Google Sheets as data source | Privacy-preserving, user owns data, no Plaid fees | Medium | Unique angle vs Mint/Monarch. Appeals to privacy-conscious, spreadsheet-savvy users |
| Hierarchical categories | Better organization than flat lists | Low | Category -> subcategory (e.g., Food -> Groceries, Restaurants). Your roadmap has this |
| Learning categorization | System improves from manual corrections | Medium | "Teach once, apply forever." Key differentiator vs static regex rules |
| Periodic payment detection | Automatic subscription/recurring expense identification | High | Rocket Money's killer feature. Your roadmap includes this |
| Periodic payment averaging | Smooth irregular expenses across months | Medium | Annual insurance -> monthly "true cost". Unique insight feature |
| Uncategorized transaction highlighting | Guides users to complete categorization | Low | Gamifies the process, ensures data quality |
| Categorization confidence display | Shows which rules matched, why | Low | Transparency builds trust. Helps users tune rules |

### Anti-Features (Commonly Requested, Often Problematic)

| Feature | Why Requested | Why Problematic | Alternative |
|---------|---------------|-----------------|-------------|
| Real-time bank sync (Plaid) | "I want automatic imports" | Expensive ($200-500/mo for Plaid), privacy concerns, maintenance burden, sync failures | Google Sheets import + batch processing. Users control their data |
| AI/LLM categorization | "Make it smarter" | Unpredictable results, expensive API costs, black box behavior, hallucination risk | Rule-based categorization that users can understand and tune. Learning from corrections |
| 15+ budget categories | "I want detailed tracking" | Too complex, user abandonment, analysis paralysis | 8-12 core categories with optional subcategories. Less is more |
| Real-time spending alerts | "Tell me when I overspend" | Requires always-on bank connection, notification fatigue, implementation complexity | Monthly/weekly summary reports. Batch insights vs real-time noise |
| Bill payment features | "Pay my bills in the app" | Massive compliance burden, security risk, liability, scope creep | Focus on tracking/analysis. Link out to banks for payments |
| Investment tracking | "Show my whole financial picture" | Different domain (Empower/Personal Capital territory), complex data, scope creep | Stay focused on expense analysis. "Do one thing well" |
| Social/community features | "Share tips with others" | Privacy minefield, moderation burden, feature creep | Keep it personal. Privacy-first positioning |
| Multi-currency support | "I travel internationally" | Exchange rates, complexity, edge cases | v2+ consideration. Start with single currency |

## Feature Dependencies

```
Authentication (Google Sign-In)
         |
         v
Google Sheets Integration
         |
         v
Transaction Import
         |
    +----+----+
    |         |
    v         v
Categorization    Search/Filter
(regex rules)
    |
    +----+----+
    |         |
    v         v
Learning from   Hierarchical
Manual Edits    Categories
    |
    v
Spending Summaries
    |
    +----+----+
    |         |
    v         v
Monthly         Periodic Payment
Reports         Detection
                    |
                    v
                Averaging/
                Smoothing
```

Key dependency insights:
1. Everything depends on authentication and data import
2. Categorization is the core engine - other features build on it
3. Summaries require categorization to be working
4. Periodic detection is an advanced analysis feature (Phase 2+)

## MVP Definition

### Launch With (v1)

- [x] Google Sign-In authentication - security table stakes
- [x] Google Sheets connection (OAuth) - core data source
- [x] Transaction import from Sheets - foundation for everything
- [x] Basic regex categorization rules - initial auto-categorization
- [x] Manual categorization override - users need control
- [x] Simple category list (flat, 10-12 categories) - start simple
- [x] Monthly spending summary by category - primary user value
- [x] Uncategorized transaction list - guides user to completion
- [x] Basic search/filter - find transactions

### Add After Validation (v1.x)

- [ ] Hierarchical categories (subcategories) - add when users request more granularity
- [ ] Learning categorization (rules from manual edits) - add when base categorization proves useful
- [ ] Month-over-month comparison - add when users have 2+ months of data
- [ ] Category spending trends - add when users ask "is this going up or down?"
- [ ] Data export (CSV) - add when users ask for it
- [ ] Better visualizations (charts) - add based on user feedback on summary format

### Future Consideration (v2+)

- [ ] Periodic payment detection - requires transaction history analysis, pattern recognition
- [ ] Periodic payment averaging - depends on detection working well
- [ ] Scenario modeling / what-if - advanced feature, low initial demand
- [ ] Multiple Sheets support - complexity, low initial demand
- [ ] Shared household access - auth complexity, privacy considerations
- [ ] Budget targets/alerts - requires reliable data first

## Feature Prioritization Matrix

| Feature | User Value | Implementation Cost | Priority |
|---------|------------|---------------------|----------|
| Google Sign-In | High (security) | Low | P0 - Must Have |
| Sheets OAuth connection | High (core flow) | Medium | P0 - Must Have |
| Transaction import | High (foundation) | Medium | P0 - Must Have |
| Regex categorization | High (core value) | Medium | P0 - Must Have |
| Manual categorization | High (control) | Low | P0 - Must Have |
| Monthly summary | High (primary output) | Low | P0 - Must Have |
| Basic categories (flat) | Medium (organization) | Low | P0 - Must Have |
| Search/filter | Medium (usability) | Low | P1 - Should Have |
| Uncategorized highlighting | Medium (guidance) | Low | P1 - Should Have |
| Hierarchical categories | Medium (flexibility) | Low | P2 - Nice to Have |
| Learning categorization | High (differentiator) | Medium | P2 - Nice to Have |
| Periodic detection | High (differentiator) | High | P3 - Future |
| Spending trends | Medium (insight) | Medium | P2 - Nice to Have |
| Data export | Low (trust) | Low | P2 - Nice to Have |

## Competitive Landscape Notes

### Direct Competitors (Spreadsheet-based)

**Tiller Money** ($79/year)
- Auto-syncs bank data to Google Sheets/Excel
- AutoCat rules for categorization
- Pre-built templates
- Your differentiation: User brings their own data (privacy), learning rules, periodic averaging

### Indirect Competitors (Apps)

**Monarch Money** ($99/year)
- Full-featured budgeting app
- Bank sync, recurring detection, net worth
- Your differentiation: Privacy (no bank connection), spreadsheet power users, lower complexity

**YNAB** ($99/year)
- Zero-based budgeting philosophy
- "Give every dollar a job"
- Your differentiation: Analysis focus vs budgeting methodology, simpler mental model

**Rocket Money** (freemium + $4-12/mo)
- Subscription cancellation focus
- Bill negotiation
- Your differentiation: DIY analysis vs done-for-you, privacy, no upsells

### Your Positioning

"Privacy-first expense analysis for spreadsheet-savvy users who want insights without giving their bank credentials to third parties."

Key differentiators:
1. Data stays in user's Google account
2. Transparent rule-based categorization (not black box AI)
3. Learning from corrections (gets smarter over time)
4. Periodic payment averaging (unique insight)

## Sources

### Primary Sources (Apps and Services)
- [NerdWallet Best Budget Apps 2026](https://www.nerdwallet.com/finance/learn/best-budget-apps)
- [CNBC Select Best Expense Tracker Apps 2026](https://www.cnbc.com/select/best-expense-tracker-apps/)
- [Tiller Money](https://tiller.com/)
- [Monarch Money](https://www.monarch.com)
- [PocketGuard](https://pocketguard.com/)
- [Rocket Money](https://www.rocketmoney.com/)

### Feature Research
- [RipenApps: 10 Must-Have Features of Expense Tracking App](https://ripenapps.com/blog/expense-tracking-app-features/)
- [MindInventory: Expense Tracking App Development Features](https://www.mindinventory.com/blog/expense-tracking-app-development-features/)
- [FasterCapital: Expense Tracking Categories](https://fastercapital.com/content/Expense-tracking-categories--How-to-define-and-use-expense-tracking-categories-and-subcategories.html)

### User Problems and Complaints
- [Medium: Why Most Budgeting Apps Fail](https://medium.com/@moneytoolapp/why-most-budgeting-apps-fail-and-what-we-can-do-about-it-a9bf9a417804)
- [ResponsibleBudget: Disadvantages of Budgeting Apps](https://responsiblebudget.org/what-problems-do-people-have-while-using-budgeting-apps/)

### Visualization Best Practices
- [Syncfusion: Financial Charts for Visualization](https://www.syncfusion.com/blogs/post/financial-charts-visualization)
- [ElifTech: Personal Finance Dashboard](https://www.eliftech.com/insights/personal-finance-dashboard-interactive-charts-performance-movers-budgeting-apps/)

### Templates and Spreadsheet Approaches
- [Sheetgo: Google Sheets Budget Templates](https://www.sheetgo.com/blog/finance-templates/google-sheets-budget-template/)
- [Tiller: Budget Categories](https://tiller.com/budget-categories/)

### Privacy-First Approaches
- [Where Money Went](https://wheremoneywent.com/blog/how-it-works/)
- [Offline Expense Tracker](https://offlineexpensetracker.com/)

---
*Feature research for: Cashflow Analysis personal finance app*
*Researched: 2026-01-16*
