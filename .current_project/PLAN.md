# Cashflow Analysis - Implementation Plan

## Project Overview

**Core Value:** Turn raw bank transaction data into clear, categorized spending summaries so users understand where their money goes.

**Key Differentiators:**
- Privacy-first: All processing happens in the browser - no data leaves the user's device
- No account required: Upload CSV, get insights immediately
- Transparent: Rule-based categorization users can understand and tune
- Portable: Export your categorized data anytime

---

## Architecture

**Fully Client-Side Application**

All data processing happens in the browser:
- CSV files are parsed client-side using Papa Parse
- Transactions, categories, and rules are stored in memory during the session
- Optional: persist to localStorage for returning users
- No backend API calls for core functionality
- No user accounts or authentication

```
User uploads CSV
        ↓
Papa Parse (client-side parsing)
        ↓
Transaction Normalizer
        ↓
Rules Engine (categorization)
        ↓
React State / localStorage
        ↓
Summaries & Charts
```

---

## Technology Stack

| Technology | Version | Purpose |
|------------|---------|---------|
| Next.js | 16.1.x | Framework (static export capable) |
| React | 19.2.x | UI (client components for interactivity) |
| TypeScript | 5.8.x | Type safety |
| Tailwind CSS | 4.0.x | Styling (CSS-first config) |
| Papa Parse | 5.x | CSV parsing |
| Zod | 4.3.x | Schema validation |
| Recharts | 3.0.x | Spending visualizations |
| shadcn/ui | latest | UI components |
| date-fns | 3.x | Date utilities |


---

## Project Structure

```
src/
├── app/
│   ├── page.tsx                    # Landing / upload page
│   ├── transactions/
│   │   └── page.tsx                # Transaction list
│   ├── summaries/
│   │   └── page.tsx                # Spending summaries
│   ├── settings/
│   │   └── page.tsx                # Categories & rules
│   └── layout.tsx
│
├── lib/
│   ├── csv/
│   │   ├── parser.ts               # Papa Parse wrapper
│   │   └── normalizer.ts           # Row normalization
│   │
│   ├── categorization/
│   │   ├── engine.ts               # Rules engine
│   │   ├── rules.ts                # Rule types
│   │   ├── defaults.ts             # Default categories & rules
│   │   └── learning.ts             # Rule generation
│   │
│   ├── storage/
│   │   └── local.ts                # localStorage helpers
│   │
│   └── summaries/
│       ├── aggregator.ts           # Monthly aggregation
│       └── periodic.ts             # Recurring detection
│
├── components/
│   ├── upload/
│   │   ├── DropZone.tsx
│   │   └── ColumnMapper.tsx
│   ├── transactions/
│   ├── summaries/
│   ├── categories/
│   └── ui/
│
├── hooks/
│   ├── useTransactions.ts          # Transaction state
│   ├── useCategories.ts            # Category state
│   └── useRules.ts                 # Rules state
│
└── types/
    └── index.ts
```

---

## Data Model

All data lives in React state, optionally persisted to localStorage:

```typescript
// Core transaction from CSV
interface Transaction {
  id: string                        // Generated UUID
  date: Date
  description: string
  amount: number
  originalRow: Record<string, string>
}

// Categorized transaction
interface CategorizedTransaction extends Transaction {
  categoryId: string | null
  subcategoryId: string | null
  matchedRuleId: string | null
  isManualOverride: boolean
}

// Category (hierarchical)
interface Category {
  id: string
  name: string
  parentId: string | null
  icon?: string
  color?: string
}

// Categorization rule
interface Rule {
  id: string
  name: string
  priority: number
  conditions: RuleCondition[]
  categoryId: string
  subcategoryId?: string
  source: 'default' | 'user' | 'learned'
  enabled: boolean
}

// App state (stored in context/localStorage)
interface AppState {
  transactions: CategorizedTransaction[]
  categories: Category[]
  rules: Rule[]
  columnMapping: ColumnMapping | null
}
```

---

## Phase Overview

| Phase | Name | Focus |
|-------|------|-------|
| 1 | Foundation | Project setup, UI shell, CSV upload |
| 2 | Categories & Rules Engine | Category hierarchy, rules engine |
| 3 | Transaction Management | Categorization, search, filter, manual override |
| 4 | Summaries & Insights | Monthly summaries, charts, periodic detection |

---

# Phase 1: Foundation

## Overview

**Goal:** Working app shell with CSV upload and parsing
**Depends on:** Nothing (first phase)

This phase establishes the UI foundation and CSV import capability.

---

## Success Criteria

- [ ] User can drag-and-drop or select a CSV file
- [ ] CSV is parsed client-side
- [ ] User can map columns (date, description, amount)
- [ ] Parsed transactions display in a basic list
- [ ] App has navigation between main sections

---

## Implementation Tasks

### 1. Project Setup

- [X] **1.1** Verify Next.js 16 + React 19 + TypeScript setup
- [X] **1.2** Configure Tailwind CSS v4 (add `@import "tailwindcss"` to CSS)
- [X] **1.3** Install dependencies:
  ```bash
  npm install papaparse zod date-fns clsx tailwind-merge
  npm install -D @types/papaparse
  ```
- [X] **1.4** Initialize shadcn/ui: `npx shadcn@latest init`
- [X] **1.5** Add core shadcn components: button, input, select, card, table, dialog
- [X] **1.6** Set up project structure

### 2. App Shell

- [X] **2.1** Create root layout with header and navigation
- [X] **2.2** Create navigation links:
  - Upload (home)
  - Transactions
  - Summaries
  - Settings
- [X] **2.3** Add responsive navigation (mobile menu)
- [X] **2.4** Create placeholder pages for each section

### 3. CSV Parser

- [X] **3.1** Create `src/lib/csv/parser.ts`:
  ```typescript
  import Papa from 'papaparse'

  export function parseCSV(file: File): Promise<ParseResult> {
    return new Promise((resolve, reject) => {
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => resolve({
          data: results.data,
          headers: results.meta.fields || [],
          errors: results.errors
        }),
        error: reject
      })
    })
  }
  ```
- [X] **3.2** Create Zod schemas for validation
- [X] **3.3** Handle common CSV issues:
  - Different encodings (UTF-8, UTF-16, Windows-1252)
  - BOM detection
  - Various delimiters (comma, semicolon, tab)

### 4. Transaction Normalizer

- [X] **4.1** Create `src/lib/csv/normalizer.ts`:
  ```typescript
  export function normalizeTransaction(
    row: Record<string, string>,
    mapping: ColumnMapping
  ): Transaction {
    return {
      id: crypto.randomUUID(),
      date: parseDate(row[mapping.dateColumn]),
      description: row[mapping.descriptionColumn]?.trim() || '',
      amount: parseAmount(row[mapping.amountColumn], mapping.amountFormat),
      originalRow: row
    }
  }
  ```
- [X] **4.2** Implement date parsing (multiple formats):
  - MM/DD/YYYY, DD/MM/YYYY, YYYY-MM-DD, M/D/YY
- [X] **4.3** Implement amount parsing:
  - Handle negatives: `-100`, `(100)`
  - Handle debit/credit columns
  - Remove currency symbols
  - Handle locale (commas vs periods)

### 5. Upload UI

- [X] **5.1** Create `src/components/upload/DropZone.tsx`:
  - Drag-and-drop area
  - File input fallback
  - File type validation (.csv)
  - Loading state during parse
- [X] **5.2** Create `src/components/upload/ColumnMapper.tsx`:
  - Show detected columns
  - Dropdowns for: Date, Description, Amount
  - Option for separate Debit/Credit columns
  - Sample data preview with mapping applied
- [X] **5.3** Create `src/components/upload/ImportPreview.tsx`:
  - Show first 10 transactions
  - Confirm button to proceed

### 6. State Management

- [X] **6.1** Create React context for app state:
  ```typescript
  interface AppContextValue {
    transactions: CategorizedTransaction[]
    setTransactions: (txs: CategorizedTransaction[]) => void
    categories: Category[]
    rules: Rule[]
    // ...
  }
  ```
- [X] **6.2** Create `src/hooks/useTransactions.ts`
- [X] **6.3** Create localStorage persistence (optional, for returning users):
  ```typescript
  // Save state on changes
  useEffect(() => {
    localStorage.setItem('cashflow-state', JSON.stringify(state))
  }, [state])
  ```

### 7. Basic Transaction List

- [X] **7.1** Create simple transaction table:
  - Date
  - Description
  - Amount (color-coded: green positive, red negative)
- [X] **7.2** Add "Clear data" button to start over

---

## Testing Checklist

- [ ] Can drag-and-drop CSV file
- [ ] Can click to select CSV file
- [ ] Non-CSV files are rejected
- [ ] Column headers are detected
- [ ] Column mapping UI shows all columns
- [ ] Sample preview updates when mapping changes
- [ ] Transactions parse correctly
- [ ] Different date formats parse correctly
- [ ] Negative amounts parse correctly (both formats)
- [ ] Navigation between pages works
- [ ] Data persists during session

---

## Files to Create

| File | Purpose |
|------|---------|
| `src/lib/csv/parser.ts` | Papa Parse wrapper |
| `src/lib/csv/normalizer.ts` | Row → Transaction conversion |
| `src/lib/storage/local.ts` | localStorage helpers |
| `src/components/upload/DropZone.tsx` | File upload UI |
| `src/components/upload/ColumnMapper.tsx` | Column mapping |
| `src/components/upload/ImportPreview.tsx` | Preview before import |
| `src/components/transactions/TransactionTable.tsx` | Basic table |
| `src/hooks/useTransactions.ts` | Transaction state |
| `src/contexts/AppContext.tsx` | Global app state |
| `src/app/page.tsx` | Upload page |
| `src/app/transactions/page.tsx` | Transaction list page |

---

# Phase 2: Categories & Rules Engine

## Overview

**Goal:** Category hierarchy and rules engine ready for categorization
**Depends on:** Phase 1

Build the categorization infrastructure. Categories and rules are bundled with the app as defaults, and users can customize them (stored in localStorage).

---

## Success Criteria

- [ ] App has default categories with subcategories
- [ ] User can create/edit/delete categories
- [ ] Categories display in hierarchy
- [ ] Rules engine evaluates transactions correctly
- [ ] User can create/edit/delete rules
- [ ] Rule tester shows matches

---

## Implementation Tasks

### 1. Default Categories

- [X] **1.1** Create `src/lib/categorization/defaults.ts`:
  ```typescript
  export const DEFAULT_CATEGORIES: Category[] = [
    { id: 'income', name: 'Income', parentId: null, color: '#22c55e' },
    { id: 'salary', name: 'Salary', parentId: 'income' },
    { id: 'freelance', name: 'Freelance', parentId: 'income' },

    { id: 'housing', name: 'Housing', parentId: null, color: '#3b82f6' },
    { id: 'rent', name: 'Rent/Mortgage', parentId: 'housing' },
    { id: 'utilities', name: 'Utilities', parentId: 'housing' },

    { id: 'food', name: 'Food & Dining', parentId: null, color: '#f59e0b' },
    { id: 'groceries', name: 'Groceries', parentId: 'food' },
    { id: 'restaurants', name: 'Restaurants', parentId: 'food' },
    { id: 'coffee', name: 'Coffee Shops', parentId: 'food' },

    { id: 'transport', name: 'Transportation', parentId: null, color: '#8b5cf6' },
    { id: 'gas', name: 'Gas', parentId: 'transport' },
    { id: 'transit', name: 'Public Transit', parentId: 'transport' },
    { id: 'rideshare', name: 'Rideshare', parentId: 'transport' },

    { id: 'shopping', name: 'Shopping', parentId: null, color: '#ec4899' },
    { id: 'clothing', name: 'Clothing', parentId: 'shopping' },
    { id: 'electronics', name: 'Electronics', parentId: 'shopping' },

    { id: 'entertainment', name: 'Entertainment', parentId: null, color: '#06b6d4' },
    { id: 'streaming', name: 'Streaming', parentId: 'entertainment' },
    { id: 'events', name: 'Events', parentId: 'entertainment' },

    { id: 'health', name: 'Health', parentId: null, color: '#14b8a6' },
    { id: 'medical', name: 'Medical', parentId: 'health' },
    { id: 'pharmacy', name: 'Pharmacy', parentId: 'health' },
    { id: 'fitness', name: 'Fitness', parentId: 'health' },

    { id: 'financial', name: 'Financial', parentId: null, color: '#64748b' },
    { id: 'fees', name: 'Bank Fees', parentId: 'financial' },
    { id: 'insurance', name: 'Insurance', parentId: 'financial' },

    { id: 'transfers', name: 'Transfers', parentId: null, color: '#94a3b8' },
  ]
  ```
- [X] **1.2** Create default rules for common merchants:
  ```typescript
  export const DEFAULT_RULES: Rule[] = [
    { pattern: 'AMAZON', categoryId: 'shopping' },
    { pattern: 'WALMART', categoryId: 'shopping' },
    { pattern: 'TARGET', categoryId: 'shopping' },
    { pattern: 'WHOLE FOODS', categoryId: 'groceries' },
    { pattern: 'TRADER JOE', categoryId: 'groceries' },
    { pattern: 'SAFEWAY', categoryId: 'groceries' },
    { pattern: 'KROGER', categoryId: 'groceries' },
    { pattern: 'COSTCO', categoryId: 'groceries' },
    { pattern: 'UBER EATS', categoryId: 'restaurants' },
    { pattern: 'DOORDASH', categoryId: 'restaurants' },
    { pattern: 'GRUBHUB', categoryId: 'restaurants' },
    { pattern: 'STARBUCKS', categoryId: 'coffee' },
    { pattern: 'DUNKIN', categoryId: 'coffee' },
    { pattern: 'NETFLIX', categoryId: 'streaming' },
    { pattern: 'SPOTIFY', categoryId: 'streaming' },
    { pattern: 'HULU', categoryId: 'streaming' },
    { pattern: 'DISNEY+', categoryId: 'streaming' },
    { pattern: 'UBER ', categoryId: 'rideshare' },
    { pattern: 'LYFT', categoryId: 'rideshare' },
    { pattern: 'SHELL', categoryId: 'gas' },
    { pattern: 'CHEVRON', categoryId: 'gas' },
    { pattern: 'EXXON', categoryId: 'gas' },
    { pattern: 'BP ', categoryId: 'gas' },
    { pattern: 'CVS', categoryId: 'pharmacy' },
    { pattern: 'WALGREENS', categoryId: 'pharmacy' },
    // ... more patterns
  ]
  ```

### 2. Rules Engine

- [X] **2.1** Create `src/lib/categorization/engine.ts`:
  ```typescript
  export class CategorizationEngine {
    private rules: Rule[]

    constructor(rules: Rule[]) {
      this.rules = rules
        .filter(r => r.enabled)
        .sort((a, b) => a.priority - b.priority)
    }

    categorize(transaction: Transaction): CategoryMatch | null {
      for (const rule of this.rules) {
        if (this.evaluateRule(rule, transaction)) {
          return {
            categoryId: rule.categoryId,
            subcategoryId: rule.subcategoryId,
            ruleId: rule.id,
            ruleName: rule.name
          }
        }
      }
      return null
    }

    private evaluateRule(rule: Rule, tx: Transaction): boolean {
      return rule.conditions.every(c => this.evaluateCondition(c, tx))
    }

    private evaluateCondition(cond: RuleCondition, tx: Transaction): boolean {
      const value = tx[cond.field as keyof Transaction]
      const target = cond.caseSensitive ? cond.value : cond.value.toUpperCase()
      const source = cond.caseSensitive ? String(value) : String(value).toUpperCase()

      switch (cond.operator) {
        case 'contains': return source.includes(target)
        case 'starts_with': return source.startsWith(target)
        case 'equals': return source === target
        case 'gt': return Number(value) > Number(cond.value)
        case 'lt': return Number(value) < Number(cond.value)
        default: return false
      }
    }
  }
  ```
- [X] **2.2** Add batch categorization:
  ```typescript
  categorizeAll(transactions: Transaction[]): CategorizedTransaction[] {
    return transactions.map(tx => ({
      ...tx,
      ...this.categorize(tx),
      isManualOverride: false
    }))
  }
  ```

### 3. Category State

- [X] **3.1** Create `src/hooks/useCategories.ts`:
  ```typescript
  export function useCategories() {
    const [categories, setCategories] = useState<Category[]>(() => {
      const saved = localStorage.getItem('cashflow-categories')
      return saved ? JSON.parse(saved) : DEFAULT_CATEGORIES
    })

    // Persist to localStorage
    useEffect(() => {
      localStorage.setItem('cashflow-categories', JSON.stringify(categories))
    }, [categories])

    const addCategory = (category: Omit<Category, 'id'>) => { ... }
    const updateCategory = (id: string, updates: Partial<Category>) => { ... }
    const deleteCategory = (id: string) => { ... }
    const resetToDefaults = () => setCategories(DEFAULT_CATEGORIES)

    return { categories, addCategory, updateCategory, deleteCategory, resetToDefaults }
  }
  ```
- [X] **3.2** Create `src/hooks/useRules.ts` (similar pattern)

### 4. Category Management UI

- [X] **4.1** Create `src/components/categories/CategoryList.tsx`:
  - Tree view with parent/child hierarchy
  - Color indicators
  - Edit/delete buttons
- [X] **4.2** Create `src/components/categories/CategoryForm.tsx`:
  - Name input
  - Parent category dropdown
  - Color picker
- [X] **4.3** Create `/settings` page with categories section

### 5. Rules Management UI

- [X] **5.1** Create `src/components/rules/RuleList.tsx`:
  - List with pattern, category, source badge
  - Enable/disable toggle
  - Edit/delete buttons
  - Drag to reorder (priority)
- [X] **5.2** Create `src/components/rules/RuleForm.tsx`:
  - Pattern input (simple text, not regex)
  - Field selector (description, amount)
  - Operator selector (contains, starts with, etc.)
  - Category dropdown (hierarchical)
- [X] **5.3** Create `src/components/rules/RuleTester.tsx`:
  - Text input for test description
  - Show which rule matches (if any)
  - Show resulting category

### 6. Integration

- [X] **6.1** Auto-categorize on import:
  - After CSV parsing, run through rules engine
  - Update transactions with categories
- [X] **6.2** Re-categorize when rules change:
  - Option to re-run categorization

---

## Testing Checklist

- [ ] Default categories load on first visit
- [ ] Categories persist in localStorage
- [ ] User can add top-level category
- [ ] User can add subcategory
- [ ] User can edit category name/color
- [ ] User can delete category
- [ ] Category hierarchy displays correctly
- [ ] Default rules load on first visit
- [ ] Rules can be enabled/disabled
- [ ] Rule tester shows correct matches
- [ ] User can add custom rule
- [ ] User can edit rule
- [ ] User can delete rule
- [ ] User can reorder rules (priority)
- [ ] Reset to defaults works

---

## Files to Create

| File | Purpose |
|------|---------|
| `src/lib/categorization/engine.ts` | Rules engine |
| `src/lib/categorization/rules.ts` | Rule types |
| `src/lib/categorization/defaults.ts` | Default categories & rules |
| `src/hooks/useCategories.ts` | Category state with localStorage |
| `src/hooks/useRules.ts` | Rules state with localStorage |
| `src/components/categories/CategoryList.tsx` | Category tree view |
| `src/components/categories/CategoryForm.tsx` | Add/edit form |
| `src/components/rules/RuleList.tsx` | Rules list |
| `src/components/rules/RuleForm.tsx` | Add/edit form |
| `src/components/rules/RuleTester.tsx` | Test UI |
| `src/app/settings/page.tsx` | Settings page |

---

# Phase 3: Transaction Management

## Overview

**Goal:** Full transaction UI with categorization, search, filter, and manual override
**Depends on:** Phase 2

This phase delivers the core categorization experience.

---

## Success Criteria

- [ ] Transactions are auto-categorized on import
- [ ] Uncategorized transactions are visually highlighted
- [ ] User can manually assign/change category
- [ ] Manual categorization can generate new rules (learning)
- [ ] User can search transactions
- [ ] User can filter by date, category, amount

---

## Implementation Tasks

### [X] 1. Transaction List UI

- [X] **1.1** Create `src/components/transactions/TransactionList.tsx`:
  - Virtual scrolling for large datasets (use @tanstack/react-virtual)
  - Columns: Date, Description, Amount, Category
  - Row coloring for income (green) vs expense (red)
  - Highlight uncategorized rows (yellow/warning)
- [X] **1.2** Create `src/components/transactions/TransactionRow.tsx`:
  - Category badge with color
  - Click to open category picker
  - Hover to show matched rule (if any)
- [X] **1.3** Add transaction count and totals summary

### [X] 2. Category Picker

- [X] **2.1** Create `src/components/transactions/CategoryPicker.tsx`:
  - Dropdown with hierarchical categories
  - Search/filter within dropdown
  - "Uncategorized" option
  - Recently used categories at top

### [X] 3. Search & Filter

- [X] **3.1** Create `src/components/transactions/SearchBar.tsx`:
  - Search by description (fuzzy match)
  - Debounced input
- [X] **3.2** Create `src/components/transactions/FilterPanel.tsx`:
  - Date range picker (start/end)
  - Category multi-select
  - Amount range (min/max)
  - Show only uncategorized toggle
- [X] **3.3** Implement client-side filtering:
  ```typescript
  const filteredTransactions = useMemo(() => {
    return transactions.filter(tx => {
      if (search && !tx.description.toLowerCase().includes(search.toLowerCase())) {
        return false
      }
      if (dateRange.start && tx.date < dateRange.start) return false
      if (dateRange.end && tx.date > dateRange.end) return false
      if (categories.length && !categories.includes(tx.categoryId)) return false
      if (amountMin && tx.amount < amountMin) return false
      if (amountMax && tx.amount > amountMax) return false
      if (uncategorizedOnly && tx.categoryId) return false
      return true
    })
  }, [transactions, search, dateRange, categories, amountMin, amountMax, uncategorizedOnly])
  ```
- [X] **3.4** Persist filters in URL params

### [X] 4. Manual Categorization

- [X] **4.1** On category select:
  1. Update transaction immediately
  2. Show "Create rule for similar transactions?" prompt
- [X] **4.2** Create learning flow:
  ```typescript
  function generateRule(transaction: Transaction, categoryId: string): Rule {
    const pattern = extractMerchantPattern(transaction.description)
    return {
      id: crypto.randomUUID(),
      name: `Auto: ${pattern}`,
      priority: 50,
      conditions: [{
        field: 'description',
        operator: 'contains',
        value: pattern,
        caseSensitive: false
      }],
      categoryId,
      source: 'learned',
      enabled: true
    }
  }
  ```
- [X] **4.3** Create `src/components/transactions/RulePreviewModal.tsx`:
  - Show extracted pattern
  - Allow pattern editing
  - Show count of transactions that would match
  - Confirm/Skip buttons
- [X] **4.4** On rule creation, apply to other uncategorized transactions

### [X] 5. Batch Operations

- [X] **5.1** Add row selection (checkboxes)
- [X] **5.2** Bulk categorize selected transactions
- [X] **5.3** Bulk delete selected transactions

### [X] 6. Export

- [X] **6.1** Add "Export CSV" button
- [X] **6.2** Export with original columns + category column
- [X] **6.3** Use Papa Parse for CSV generation

---

## Testing Checklist

- [ ] Transactions auto-categorize on import
- [ ] Uncategorized rows have visual indicator
- [ ] Category picker shows hierarchy
- [ ] Selecting category updates transaction
- [ ] "Create rule?" prompt appears
- [ ] New rule matches similar transactions
- [ ] Search filters by description
- [ ] Date filter works
- [ ] Category filter works (multi-select)
- [ ] Amount filter works
- [ ] "Show uncategorized only" works
- [ ] Filters persist in URL
- [ ] Batch select works
- [ ] Batch categorize works
- [ ] Export CSV includes categories
- [ ] Large lists (1000+ rows) scroll smoothly

---

## Files to Create

| File | Purpose |
|------|---------|
| `src/lib/categorization/learning.ts` | Pattern extraction |
| `src/components/transactions/TransactionList.tsx` | Virtual list |
| `src/components/transactions/TransactionRow.tsx` | Row component |
| `src/components/transactions/CategoryPicker.tsx` | Category dropdown |
| `src/components/transactions/SearchBar.tsx` | Search input |
| `src/components/transactions/FilterPanel.tsx` | Filter controls |
| `src/components/transactions/RulePreviewModal.tsx` | Learning modal |
| `src/components/transactions/ExportButton.tsx` | CSV export |
| `src/app/transactions/page.tsx` | Full transactions page |

---

# Phase 4: Summaries & Insights

## Overview

**Goal:** Visual spending summaries and periodic payment detection
**Depends on:** Phase 3

Deliver the primary user value: understanding spending patterns.

---

## Success Criteria

- [ ] Monthly spending summary by category
- [ ] Visual charts (pie, bar)
- [ ] Periodic payment detection
- [ ] Averaged periodic costs (monthly/annual view)

---

## Implementation Tasks

### [X] 1. Summary Aggregation

- [X] **1.1** Create `src/lib/summaries/aggregator.ts`:
  ```typescript
  export function aggregateByMonth(
    transactions: CategorizedTransaction[],
    categories: Category[]
  ): MonthlySummary[] {
    const byMonth = groupBy(transactions, tx =>
      format(tx.date, 'yyyy-MM')
    )

    return Object.entries(byMonth).map(([month, txs]) => ({
      month,
      totalIncome: sum(txs.filter(t => t.amount > 0).map(t => t.amount)),
      totalExpenses: Math.abs(sum(txs.filter(t => t.amount < 0).map(t => t.amount))),
      netCashflow: sum(txs.map(t => t.amount)),
      byCategory: aggregateByCategory(txs, categories)
    }))
  }
  ```
- [X] **1.2** Implement category rollup (subcategories → parent)
- [X] **1.3** Handle uncategorized in aggregation

### [X] 2. Summary UI

- [X] **2.1** Create month selector component
- [X] **2.2** Create summary stat cards:
  - Total Income (green)
  - Total Expenses (red)
  - Net Cashflow (color based on +/-)
- [X] **2.3** Create category breakdown table:
  - Category name with color
  - Amount
  - Percentage of total
  - Expandable subcategories
- [X] **2.4** Click category to filter transactions

### [X] 3. Charts

- [X] **3.1** Install Recharts: `npm install recharts`
- [X] **3.2** Create `src/components/summaries/SpendingPieChart.tsx`:
  - Expense categories only
  - Use category colors
  - Tooltips with amounts
  - Click slice to filter
- [X] **3.3** Create `src/components/summaries/CategoryBarChart.tsx`:
  - Horizontal bars
  - Sorted by amount
  - Category colors
- [X] **3.4** Create `src/components/summaries/TrendChart.tsx` (bonus):
  - Line chart over months
  - Total spending trend

### [X] 4. Periodic Payment Detection

- [X] **4.1** Create `src/lib/summaries/periodic.ts`:
  ```typescript
  export function detectPeriodicPayments(
    transactions: CategorizedTransaction[]
  ): PeriodicPayment[] {
    // Group by normalized merchant
    const byMerchant = groupByMerchant(transactions)

    return Object.entries(byMerchant)
      .map(([merchant, txs]) => analyzeFrequency(merchant, txs))
      .filter(p => p.confidence > 0.7)
  }

  function analyzeFrequency(merchant: string, txs: Transaction[]): PeriodicPayment {
    // Calculate intervals between transactions
    // Identify pattern (weekly, monthly, quarterly, annual)
    // Return detected payment with confidence
  }
  ```
- [X] **4.2** Detect patterns:
  - Weekly: ~7 day intervals
  - Monthly: ~30 day intervals
  - Quarterly: ~90 day intervals
  - Annual: ~365 day intervals
- [X] **4.3** Calculate normalized costs

### [X] 5. Periodic Payments UI

- [X] **5.1** Create `src/components/summaries/PeriodicPayments.tsx`:
  - List of detected subscriptions
  - Merchant name
  - Frequency badge
  - Amount per occurrence
  - Monthly cost
  - Annual cost
- [X] **5.2** Add total recurring summary:
  - "You spend $X/month on recurring payments"
  - "That's $X/year"
- [X] **5.3** Allow dismiss false positives

### [X] 6. Empty States

- [X] **6.1** Create helpful empty states:
  - No transactions: prompt to upload
  - No data for month: show message
  - No periodic payments detected: explain

---

## Testing Checklist

- [ ] Monthly totals are correct
- [ ] Category percentages sum to ~100%
- [ ] Subcategories roll up correctly
- [ ] Pie chart displays
- [ ] Bar chart displays
- [ ] Charts use category colors
- [ ] Chart tooltips show amounts
- [ ] Month selector changes data
- [ ] Periodic payments detected correctly
- [ ] Normalized costs are correct
- [ ] Dismiss false positives works
- [ ] Empty states display appropriately

---

## Files to Create

| File | Purpose |
|------|---------|
| `src/lib/summaries/aggregator.ts` | Monthly aggregation |
| `src/lib/summaries/periodic.ts` | Recurring detection |
| `src/components/summaries/MonthlySummary.tsx` | Main component |
| `src/components/summaries/SummaryStats.tsx` | Stat cards |
| `src/components/summaries/CategoryBreakdown.tsx` | Category table |
| `src/components/summaries/SpendingPieChart.tsx` | Pie chart |
| `src/components/summaries/CategoryBarChart.tsx` | Bar chart |
| `src/components/summaries/PeriodicPayments.tsx` | Subscriptions |
| `src/components/summaries/MonthSelector.tsx` | Month picker |
| `src/app/summaries/page.tsx` | Summaries page |

---

# Appendix

## localStorage Keys

```typescript
const STORAGE_KEYS = {
  categories: 'cashflow-categories',
  rules: 'cashflow-rules',
  columnMapping: 'cashflow-column-mapping',
  // Transactions are NOT persisted (too large, privacy)
}
```

## Deployment

Since this is fully client-side, deployment options include:

1. **Vercel** (recommended): `next build && next export` for static export
2. **GitHub Pages**: Static hosting
3. **Netlify**: Static hosting
4. **Any static host**: No server required

To enable static export, add to `next.config.ts`:
```typescript
const nextConfig = {
  output: 'export',
}
```

## Privacy Notice

All data processing happens in your browser:
- Your CSV file is never uploaded to any server
- Transaction data stays on your device
- Categories and rules are stored in your browser's localStorage
- Clearing browser data removes all stored settings

---

*Plan created: 2026-01-17*
*Updated: 2026-01-17 - Simplified to client-side only architecture*
