# Architecture Research

**Domain:** Personal finance / expense categorization
**Researched:** 2026-01-16
**Confidence:** HIGH

## Executive Summary

Expense categorization systems follow a well-established architecture pattern: data ingestion layer, rules engine for classification, user feedback loop for learning, and presentation layer for summaries. For this project's specific constraints (Google Sheets as data source, rule-based categorization, Supabase/Vercel stack), the architecture maps cleanly to a three-tier pattern with clear component boundaries.

The key architectural insight is that the rules engine should be the central, well-isolated component. Everything else (Google Sheets integration, user feedback, summaries) interacts with the rules engine through clear interfaces. This allows the rules themselves to evolve (new patterns, user corrections) without touching other parts of the system.

---

## System Overview

```
+------------------+     +------------------------+     +------------------+
|   Google Sheet   |     |      Application       |     |     Supabase     |
|   (User's Data)  |     |                        |     |    (Metadata)    |
+--------+---------+     |  +------------------+  |     +--------+---------+
         |               |  |  Sheet Reader    |  |              |
         | OAuth/API     |  |  Service         |  |              |
         +-------------->|  +--------+---------+  |              |
                         |           |            |              |
                         |           v            |              |
                         |  +------------------+  |              |
                         |  |  Rules Engine    |<-+--------------+
                         |  |  (Categorizer)   |  |     Rules    |
                         |  +--------+---------+  |     Config   |
                         |           |            |              |
                         |           v            |              |
                         |  +------------------+  |              |
                         |  |  Summary         |  |              |
                         |  |  Generator       |  |              |
                         |  +--------+---------+  |              |
                         |           |            |              |
                         +-----------|------------+              |
                                     v                           |
                         +------------------+                    |
                         |   Web UI         |                    |
                         |   (Next.js)      +--------------------+
                         +------------------+     User Prefs
```

### Data Flow Summary

1. **Inbound**: Google Sheets API -> Sheet Reader -> Normalized Transactions
2. **Classification**: Normalized Transactions -> Rules Engine -> Categorized Transactions
3. **Learning**: User Correction -> Rule Generator -> Updated Rules -> Supabase
4. **Outbound**: Categorized Transactions -> Summary Generator -> Dashboard UI

---

## Component Responsibilities

| Component | Responsibility | Typical Implementation |
|-----------|----------------|------------------------|
| **Auth Service** | Handle Google OAuth, manage sessions, token refresh | NextAuth.js with Google provider |
| **Sheet Reader** | Connect to Google Sheets API, parse transaction rows, normalize data | googleapis npm + custom parser |
| **Transaction Normalizer** | Convert raw sheet data to consistent transaction format | Pure function with schema validation |
| **Rules Engine** | Match transactions against rules, return category assignments | Custom engine or json-rules-engine |
| **Rule Repository** | Store/retrieve rules, handle versioning | Supabase tables |
| **Feedback Handler** | Capture user corrections, generate new rules | Server action + rule generator |
| **Summary Generator** | Aggregate categorized transactions by time/category | Pure functions |
| **UI Layer** | Display transactions, summaries, handle user interactions | React Server Components |

---

## Recommended Project Structure

```
src/
├── app/                          # Next.js App Router
│   ├── (auth)/                   # Auth routes (login, callback)
│   │   └── login/
│   ├── (dashboard)/              # Protected routes
│   │   ├── transactions/         # Transaction list & categorization
│   │   ├── summaries/            # Spending summaries
│   │   └── settings/             # Rules management, sheet config
│   ├── api/                      # API routes (if needed beyond actions)
│   └── layout.tsx
│
├── lib/
│   ├── supabase/
│   │   ├── client.ts             # Browser client
│   │   └── server.ts             # Server client
│   │
│   ├── google/
│   │   ├── auth.ts               # OAuth utilities
│   │   └── sheets.ts             # Sheets API wrapper
│   │
│   ├── categorization/
│   │   ├── engine.ts             # Rules engine core
│   │   ├── rules.ts              # Rule types & interfaces
│   │   ├── matchers/
│   │   │   ├── regex.ts          # Regex pattern matcher
│   │   │   ├── amount.ts         # Amount-based rules
│   │   │   └── index.ts          # Matcher registry
│   │   └── learning.ts           # Rule generation from feedback
│   │
│   ├── transactions/
│   │   ├── types.ts              # Transaction interfaces
│   │   ├── normalizer.ts         # Sheet -> Transaction conversion
│   │   └── validator.ts          # Schema validation (Zod)
│   │
│   └── summaries/
│       ├── aggregator.ts         # Category/time aggregation
│       └── periodic.ts           # Recurring payment detection
│
├── components/
│   ├── transactions/
│   │   ├── TransactionList.tsx
│   │   ├── TransactionRow.tsx
│   │   └── CategoryPicker.tsx
│   ├── summaries/
│   │   ├── SpendingSummary.tsx
│   │   └── CategoryBreakdown.tsx
│   └── ui/                       # Shared UI components
│
├── actions/                      # Server Actions
│   ├── sheets.ts                 # Link sheet, sync transactions
│   ├── categorize.ts             # Manual categorization
│   └── rules.ts                  # Rule CRUD
│
└── types/
    └── index.ts                  # Shared type definitions
```

---

## Architectural Patterns

### Pattern 1: Rules Engine Pattern

**What:** Separate business rules (categorization logic) from the engine that processes them. Rules are data, not code.

**When to use:** Anytime you have conditional logic that:
- Changes more frequently than the code
- Needs to be user-configurable
- Could grow to many conditions

**Implementation:**
```typescript
// Rule interface
interface CategorizationRule {
  id: string;
  name: string;
  priority: number;
  conditions: RuleCondition[];
  categoryId: string;
  subcategoryId?: string;
}

interface RuleCondition {
  field: 'description' | 'amount' | 'merchant';
  operator: 'contains' | 'matches' | 'equals' | 'gt' | 'lt';
  value: string | number | RegExp;
}

// Engine processes rules against transaction
class CategorizationEngine {
  constructor(private rules: CategorizationRule[]) {
    // Sort by priority on initialization
    this.rules = rules.sort((a, b) => a.priority - b.priority);
  }

  categorize(transaction: Transaction): CategoryMatch | null {
    for (const rule of this.rules) {
      if (this.evaluateRule(rule, transaction)) {
        return {
          categoryId: rule.categoryId,
          subcategoryId: rule.subcategoryId,
          ruleId: rule.id,
          confidence: 'rule-matched'
        };
      }
    }
    return null; // Uncategorized
  }

  private evaluateRule(rule: CategorizationRule, tx: Transaction): boolean {
    return rule.conditions.every(cond => this.evaluateCondition(cond, tx));
  }
}
```

**Trade-offs:**
- Pro: Rules can be stored in database, modified without code changes
- Pro: Easy to test rules in isolation
- Pro: Clear separation of concerns
- Con: More complex than inline if/else for simple cases
- Con: Debugging rule interactions can be tricky

### Pattern 2: Hierarchical Categories (Adjacency List)

**What:** Store categories with parent-child relationships using adjacency list pattern.

**When to use:** Category/subcategory hierarchies with 2-4 levels of depth.

**Implementation:**
```typescript
// Database schema (Supabase)
interface Category {
  id: string;
  name: string;
  parent_id: string | null;  // null = top-level category
  user_id: string;
  icon?: string;
  color?: string;
}

// Example data
const categories = [
  { id: 'food', name: 'Food & Dining', parent_id: null },
  { id: 'groceries', name: 'Groceries', parent_id: 'food' },
  { id: 'restaurants', name: 'Restaurants', parent_id: 'food' },
  { id: 'transport', name: 'Transportation', parent_id: null },
  { id: 'gas', name: 'Gas', parent_id: 'transport' },
];

// Query helper - get category with path
function getCategoryPath(categoryId: string, categories: Category[]): string[] {
  const path: string[] = [];
  let current = categories.find(c => c.id === categoryId);
  while (current) {
    path.unshift(current.name);
    current = categories.find(c => c.id === current?.parent_id);
  }
  return path; // ['Food & Dining', 'Groceries']
}
```

**Trade-offs:**
- Pro: Simple to implement and query
- Pro: Works well with Supabase/PostgreSQL
- Pro: Easy to render as tree in UI
- Con: Getting full tree requires recursive query or multiple fetches
- Con: Moving subcategories requires updating all children

### Pattern 3: Learning from User Corrections

**What:** When user manually categorizes a transaction, generate a rule that will match similar transactions.

**When to use:** Building user-specific categorization rules from their corrections.

**Implementation:**
```typescript
interface UserCorrection {
  transactionId: string;
  originalCategory: string | null;
  correctedCategoryId: string;
  correctedSubcategoryId?: string;
}

function generateRuleFromCorrection(
  correction: UserCorrection,
  transaction: Transaction
): CategorizationRule {
  // Extract meaningful pattern from transaction description
  const pattern = extractPattern(transaction.description);

  return {
    id: generateId(),
    name: `Auto: ${transaction.description.slice(0, 30)}`,
    priority: 100, // User rules take precedence
    conditions: [
      {
        field: 'description',
        operator: 'matches',
        value: pattern
      }
    ],
    categoryId: correction.correctedCategoryId,
    subcategoryId: correction.correctedSubcategoryId
  };
}

function extractPattern(description: string): string {
  // Clean and normalize the description
  const cleaned = description
    .toUpperCase()
    .replace(/\d{4,}/g, '') // Remove long numbers (card numbers, etc)
    .replace(/\s+/g, ' ')
    .trim();

  // Extract merchant name (usually first part)
  const words = cleaned.split(' ');
  const merchantWords = words.slice(0, Math.min(3, words.length));

  // Create flexible regex pattern
  return merchantWords.join('.*');
}
```

**Trade-offs:**
- Pro: System improves with use
- Pro: User feels in control
- Pro: No ML infrastructure needed
- Con: Generated rules may be too specific or too broad
- Con: Need UI to let user refine/delete bad rules

---

## Data Flow Details

### Flow 1: Initial Sheet Sync

```
User links Google Sheet
        |
        v
+------------------+
| Validate Sheet   | Check format, required columns
| Structure        |
+--------+---------+
         |
         v
+------------------+
| Parse Rows       | Extract date, description, amount
+--------+---------+
         |
         v
+------------------+
| Normalize Data   | Consistent date format, amount sign
+--------+---------+
         |
         v
+------------------+
| Run Through      | Apply all rules in priority order
| Rules Engine     |
+--------+---------+
         |
         v
+------------------+
| Return Results   | Categorized + Uncategorized lists
+------------------+
```

### Flow 2: Manual Categorization (Learning)

```
User selects category for uncategorized transaction
        |
        v
+------------------+
| Capture          | Transaction ID + selected category
| Correction       |
+--------+---------+
         |
         v
+------------------+
| Generate Rule    | Extract pattern from description
+--------+---------+
         |
         v
+------------------+
| Preview Rule     | Show user what will match
+--------+---------+
         |
    User confirms
         |
         v
+------------------+
| Save Rule        | Insert to Supabase rules table
+--------+---------+
         |
         v
+------------------+
| Re-run Engine    | Apply new rule to uncategorized
+------------------+
```

### Flow 3: Summary Generation

```
Request summary for time period
        |
        v
+------------------+
| Fetch            | Get all transactions for period
| Transactions     | from cached/synced data
+--------+---------+
         |
         v
+------------------+
| Group by         | Sum amounts per category
| Category         |
+--------+---------+
         |
         v
+------------------+
| Build Hierarchy  | Roll up subcategories to parents
+--------+---------+
         |
         v
+------------------+
| Calculate        | Percentages, averages, trends
| Statistics       |
+------------------+
```

---

## Integration Points

### External Services

| Service | Integration Pattern | Notes |
|---------|---------------------|-------|
| **Google OAuth** | NextAuth.js provider | Need both auth AND Drive/Sheets scopes |
| **Google Sheets API** | googleapis npm package | Read-only access to user's sheet |
| **Supabase Auth** | Sync with Google OAuth | Optional: may use Google only |
| **Supabase Database** | Server-side queries | Rules, categories, user preferences |

### Google Sheets Integration Details

**Authentication approach:**
- User signs in with Google via NextAuth
- Request `https://www.googleapis.com/auth/spreadsheets.readonly` scope
- Store refresh token securely (Supabase or encrypted cookie)
- Use access token for Sheets API calls

**Data reading pattern:**
```typescript
// Recommended: google-spreadsheet npm package for simpler API
import { GoogleSpreadsheet } from 'google-spreadsheet';

async function readTransactions(
  sheetId: string,
  accessToken: string
): Promise<RawTransaction[]> {
  const doc = new GoogleSpreadsheet(sheetId);
  doc.useOAuth2Client(oauthClient); // Pre-configured with token

  await doc.loadInfo();
  const sheet = doc.sheetsByIndex[0]; // Assume first sheet
  const rows = await sheet.getRows();

  return rows.map(row => ({
    date: row.get('Date'),
    description: row.get('Description'),
    amount: parseFloat(row.get('Amount')),
    // Handle bank-specific formats
  }));
}
```

### Supabase Schema

```sql
-- Users (synced from Google OAuth)
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  google_id TEXT UNIQUE NOT NULL,
  email TEXT NOT NULL,
  name TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Sheet connections
CREATE TABLE sheet_connections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  sheet_id TEXT NOT NULL,
  sheet_name TEXT,
  last_synced_at TIMESTAMPTZ,
  column_mapping JSONB, -- Map their columns to our fields
  UNIQUE(user_id, sheet_id)
);

-- Categories (hierarchical)
CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  name TEXT NOT NULL,
  parent_id UUID REFERENCES categories(id),
  icon TEXT,
  color TEXT,
  is_default BOOLEAN DEFAULT FALSE
);

-- Categorization rules
CREATE TABLE rules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  name TEXT NOT NULL,
  priority INTEGER DEFAULT 100,
  conditions JSONB NOT NULL, -- Array of {field, operator, value}
  category_id UUID REFERENCES categories(id),
  subcategory_id UUID REFERENCES categories(id),
  created_from TEXT, -- 'default', 'user', 'learned'
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Cached transaction categorizations (optional)
CREATE TABLE transaction_cache (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  sheet_id TEXT NOT NULL,
  row_hash TEXT NOT NULL, -- Hash of transaction data
  category_id UUID REFERENCES categories(id),
  rule_id UUID REFERENCES rules(id),
  cached_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, sheet_id, row_hash)
);

-- RLS Policies
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE sheet_connections ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can only access their own categories"
  ON categories FOR ALL USING (user_id = auth.uid());

CREATE POLICY "Users can only access their own rules"
  ON rules FOR ALL USING (user_id = auth.uid());
```

---

## Build Order Implications

Based on component dependencies, recommended build order:

### Phase 1: Foundation (Must be first)
1. **Authentication** - Everything requires knowing who the user is
2. **Supabase setup** - Tables, RLS policies, type generation
3. **Basic UI shell** - Layout, navigation, auth guards

*Rationale: All other features depend on auth and data layer*

### Phase 2: Core Categorization (Can be built in isolation)
4. **Category management** - CRUD for hierarchical categories
5. **Default category set** - Seed data for new users
6. **Rules engine** - Core categorization logic, decoupled from data source
7. **Default rules** - Common merchant patterns

*Rationale: Rules engine is the core IP; building it early allows testing without full integration*

### Phase 3: Google Integration
8. **Google Sheets OAuth** - Extended scopes beyond sign-in
9. **Sheet reader service** - Parse and normalize transaction data
10. **Sheet linking UI** - User connects their sheet

*Rationale: Depends on auth being solid; complex OAuth flow benefits from stable foundation*

### Phase 4: Full Flow
11. **Transaction list UI** - Display categorized/uncategorized
12. **Manual categorization** - User assigns categories
13. **Learning system** - Generate rules from corrections

*Rationale: Needs all previous phases working*

### Phase 5: Insights
14. **Summary aggregation** - Calculate spending by category/time
15. **Summary UI** - Charts, breakdowns, trends
16. **Recurring detection** - Find periodic payments

*Rationale: Pure computation on categorized data; can be added incrementally*

### Dependency Graph

```
[Auth] ─────────────────────────┐
   │                            │
   v                            v
[Supabase Setup] ──────> [Category Management]
   │                            │
   v                            v
[Google OAuth] ───────> [Rules Engine] <──── [Default Rules]
   │                            │
   v                            v
[Sheet Reader] ─────────> [Transaction Processing]
                                │
                                v
                        [Manual Categorization]
                                │
                                v
                        [Learning System]
                                │
                                v
                        [Summaries]
```

---

## Anti-Patterns to Avoid

### Anti-Pattern 1: Storing Raw Transactions in Supabase

**What:** Copying all transaction data from Google Sheets into Supabase.

**Why bad:**
- Duplicates data the user already has
- Privacy concerns (user expects data stays in their Sheet)
- Sync complexity (which is source of truth?)
- Storage costs for potentially large datasets

**Instead:** Store only categorization results (transaction hash + category assignment). Re-read from sheet when needed.

### Anti-Pattern 2: Regex Patterns in Code

**What:** Hardcoding categorization regex patterns in the application code.

**Why bad:**
- Requires code deploy to add new patterns
- Can't be user-customized
- Difficult to test in isolation
- Mixing data with logic

**Instead:** Store patterns in database (rules table). Engine reads and applies them dynamically.

### Anti-Pattern 3: Overly Specific Learned Rules

**What:** When user categorizes "AMAZON.COM*2X5Y7Z SEATTLE WA" as Shopping, creating rule that matches that exact string.

**Why bad:**
- Won't match "AMAZON.COM*3A8B9C SEATTLE WA"
- Rule database grows with every unique transaction
- Feels like system "never learns"

**Instead:** Extract stable merchant identifier from description. "AMAZON.COM" or "AMAZON" as pattern, not full string.

### Anti-Pattern 4: Single Monolithic Rules Array

**What:** Storing all rules in one flat list, processed sequentially.

**Why bad:**
- Performance degrades as rules grow
- No way to organize or group rules
- Difficult for users to manage

**Instead:** Organize rules by source (default, user, learned) with clear priority tiers. Consider indexing by common fields.

---

## Scalability Considerations

| Concern | MVP (100 users) | Growth (10K users) | Scale (100K users) |
|---------|-----------------|--------------------|--------------------|
| **Rules storage** | Supabase free tier | Supabase Pro | Consider caching hot rules |
| **Sheet API calls** | Direct calls | Rate limit handling | Queue + retry system |
| **Categorization** | Client-side viable | Server-side recommended | Consider edge functions |
| **Summaries** | Compute on demand | Cache results | Pre-compute common periods |

For MVP, all computation can happen client-side or in serverless functions. The architecture supports scaling by moving components to edge/background workers without changing interfaces.

---

## Sources

### Rules Engine Patterns
- [Rules Engine Design Pattern - Nected](https://www.nected.ai/blog/rules-engine-design-pattern)
- [Rules Engine Pattern - DevIQ](https://deviq.com/design-patterns/rules-engine-pattern/)
- [Basic Rules Engine Design Pattern - Ten Mile Square](https://tenmilesquare.com/resources/software-development/basic-rules-engine-design-pattern/)

### Transaction Categorization
- [What Is Transaction Categorization & How It Works - DocuClipper](https://www.docuclipper.com/blog/transaction-categorization-guide/)
- [How We Built AI-Powered Expense Categorization - Relay Financial](https://medium.com/relay-financial/how-we-built-ai-powered-expense-categorization-with-rag-23a640fa3e78)

### Google Sheets Integration
- [Node.js quickstart - Google Sheets API](https://developers.google.com/workspace/sheets/api/quickstart/nodejs)
- [google-spreadsheet npm package](https://www.npmjs.com/package/google-spreadsheet)
- [3 Approaches for Using the Google Sheets API in Node.js](https://blog.stephsmith.io/tutorial-google-sheets-api-node-js/)

### Supabase + Next.js Architecture
- [Use Supabase with Next.js - Supabase Docs](https://supabase.com/docs/guides/getting-started/quickstarts/nextjs)
- [Architecture and Folder Structure - MakerKit](https://makerkit.dev/docs/next-supabase/architecture/architecture)
- [Next.js + Supabase app in production: what would I do differently](https://catjam.fi/articles/next-supabase-what-do-differently)

### Hierarchical Categories
- [Corporate Hierarchy: Track Expenses with Spend Taxonomy - Galileo](https://www.galileo-ft.com/blog/corporate-hierarchy-track-expenses-with-spend-taxonomy/)
- [Expense tracking categories - FasterCapital](https://fastercapital.com/content/Expense-tracking-categories--How-to-define-and-use-expense-tracking-categories-and-subcategories.html)

---

*Architecture research for: Cashflow Analysis - expense categorization*
*Researched: 2026-01-16*
