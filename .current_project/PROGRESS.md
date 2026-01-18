# Progress Log

## 2026-01-17 - Phase 1, Task 1: Project Setup

**Completed:**
- Verified Next.js 16.1.3 + React 19.2.3 + TypeScript 5.9.3 setup
- Tailwind CSS v4.1.18 already configured with `@import "tailwindcss"`
- Installed dependencies: papaparse, zod, date-fns, clsx, tailwind-merge, @types/papaparse
- Installed additional dependencies: @radix-ui/react-slot, @radix-ui/react-select, @radix-ui/react-dialog, class-variance-authority, lucide-react
- Initialized shadcn/ui (components.json, lib/utils.ts)
- Manually created core shadcn components: Button, Input, Select, Card, Table, Dialog (shadcn registry was inaccessible due to network restrictions)
- Set up project directory structure:
  - app/transactions/, app/summaries/, app/settings/
  - lib/csv/, lib/categorization/, lib/storage/, lib/summaries/
  - components/upload/, components/transactions/, components/summaries/, components/categories/, components/rules/
  - types/, contexts/, hooks/
- Created types/index.ts with core data model interfaces
- Updated globals.css with shadcn CSS variables and theme configuration
- Updated app metadata for Cashflow Analysis
- Removed Google Fonts dependency (replaced with system fonts) to fix build
- Build verified successful

**Notes:**
- shadcn CLI registry was inaccessible during session, so components were manually created
- Google Fonts removed from layout due to network restrictions during build

## 2026-01-17 - Phase 1, Task 2: App Shell

**Completed:**
- Created Header component (`components/layout/Header.tsx`) with:
  - Logo and app name
  - Desktop navigation with icon links for Upload, Transactions, Summaries, Settings
  - Active state highlighting based on current route
  - Mobile hamburger menu with slide-down navigation
  - Responsive design (hidden on mobile, visible on md+)
- Updated root layout (`app/layout.tsx`) to include Header component
- Created placeholder pages:
  - Upload page (`app/page.tsx`) - Landing page with CSV upload UI placeholder
  - Transactions page (`app/transactions/page.tsx`) - Transaction list placeholder
  - Summaries page (`app/summaries/page.tsx`) - Spending summaries with stat cards
  - Settings page (`app/settings/page.tsx`) - Categories and rules management placeholder
- Build verified successful

## 2026-01-17 - Phase 1, Task 3: CSV Parser

**Completed:**
- Created `lib/csv/parser.ts` with Papa Parse wrapper
- Implemented `parseCSV(file)` function for file parsing with automatic detection
- Implemented `parseCSVString(content)` function for string content parsing
- Created Zod schemas for validation: `CSVRowSchema`, `ParseResultSchema`
- Added automatic delimiter detection (comma, semicolon, tab, pipe)
- Added BOM (Byte Order Mark) detection and removal for UTF-8/UTF-16
- Added encoding handling with fallback support
- Added utility functions: `validateColumns()`, `getSampleRows()`
- Build verified successful

**Notes:**
- Zod 4.x requires two arguments for `z.record()` - fixed during implementation
- Parser auto-detects delimiter by analyzing first 5 lines for consistency

## 2026-01-17 - Phase 1, Task 4: Transaction Normalizer

**Completed:**
- Created `lib/csv/normalizer.ts` with comprehensive transaction normalization
- Implemented `normalizeTransaction()` function to convert CSV rows to Transaction objects
- Implemented `normalizeTransactions()` for batch processing with error collection
- Implemented `parseDate()` with support for 16+ date formats:
  - ISO: yyyy-MM-dd
  - US: MM/dd/yyyy, M/d/yyyy, MM-dd-yyyy, M/d/yy, MM/dd/yy
  - European: dd/MM/yyyy, d/M/yyyy, dd-MM-yyyy, dd.MM.yyyy, d.M.yyyy
  - Text: MMM d, yyyy, MMMM d, yyyy, d MMM yyyy, d MMMM yyyy
  - Native Date fallback for edge cases
- Implemented `detectDateFormat()` to auto-detect date format from samples
- Implemented `parseAmount()` with support for:
  - Currency symbols ($, €, £, ¥, ₹, ₽, ₿)
  - Negative formats: -100, (100), trailing minus
  - US format (1,234.56) and European format (1.234,56) detection
  - Standard and inverted amount formats
- Implemented `parseDebitCredit()` for separate debit/credit column handling
- Implemented `detectAmountFormat()` to detect standard vs inverted formats
- Implemented `suggestColumnMapping()` for auto-detecting columns from headers
- Implemented `isValidMapping()` to validate column mappings are complete
- Build verified successful

## 2026-01-17 - Phase 1, Task 5: Upload UI

**Completed:**
- Created `components/upload/DropZone.tsx` with:
  - Drag-and-drop file upload area
  - Click-to-browse file input fallback
  - File type validation (accepts .csv files)
  - File size validation (max 50MB)
  - Loading state with spinner during parsing
  - Error state with message and retry option
  - Selected file preview with name and size
- Created `components/upload/ColumnMapper.tsx` with:
  - Auto-suggested column mappings based on header detection
  - Dropdown selectors for Date, Description, and Amount columns
  - Toggle between single Amount column and separate Debit/Credit columns
  - Amount sign convention selector (standard vs inverted)
  - Live preview table showing mapped data from first 3 rows
  - Validation to ensure required columns are selected
- Created `components/upload/ImportPreview.tsx` with:
  - Summary statistics (total transactions, income, expenses)
  - Color-coded income/expense amounts (green/red)
  - Parse error display with row numbers and messages
  - Success message when all transactions parse correctly
  - Preview table of first 10 transactions
  - Confirm button to proceed with import
- Updated `app/page.tsx` to integrate all upload components:
  - Multi-step flow: Upload -> Map Columns -> Preview -> Import
  - State management for parse results and transactions
  - Navigation between steps with back/cancel support
  - Temporary sessionStorage for transactions (pending Task 6)
- Build verified successful

## 2026-01-17 - Phase 1, Task 6: State Management

**Completed:**
- Created `lib/storage/local.ts` with localStorage helpers:
  - Generic `getStorageItem()` and `setStorageItem()` functions
  - Typed helpers for categories, rules, and column mapping
  - `clearAllData()` function to reset all stored data
  - Storage keys defined in `STORAGE_KEYS` constant
- Created `contexts/AppContext.tsx` with React context for app state:
  - Transaction management (session-only, not persisted)
  - Category management with localStorage persistence
  - Rules management with localStorage persistence
  - Column mapping with localStorage persistence
  - Hydration state to prevent SSR mismatches
  - CRUD operations for transactions, categories, and rules
- Created `hooks/useTransactions.ts` with transaction utilities:
  - `importTransactions()` to convert and set Transaction[] to CategorizedTransaction[]
  - `appendTransactions()` to add new transactions
  - `categorizeTransaction()` to manually assign categories
  - `stats` computed property with totals and counts
  - `uncategorizedTransactions` filter
- Integrated `AppProvider` into app root layout
- Updated `app/page.tsx` to use `useTransactions` hook instead of sessionStorage
- Build verified successful

## 2026-01-17 - Phase 1, Task 7: Basic Transaction List

**Completed:**
- Created `components/transactions/TransactionTable.tsx` with:
  - Date column formatted as "MMM d, yyyy"
  - Description column with truncation for long text
  - Amount column with color coding (green for income, red for expenses)
  - Summary stats showing total income, expenses, and net cashflow
  - Empty state when no transactions are loaded
  - "Clear Data" button with destructive styling to reset all transactions
- Updated `app/transactions/page.tsx` to:
  - Use `useTransactions` hook for state management
  - Display the TransactionTable component
  - Show "Upload CSV" link when no transactions exist
  - Handle hydration state to prevent SSR mismatches
- Build verified successful

**Notes:**
- This completes Phase 1 (Foundation) - all 7 tasks are now done

## 2026-01-17 - Phase 2, Task 1: Default Categories

**Completed:**
- Created `lib/categorization/defaults.ts` with comprehensive default categories and rules
- Implemented DEFAULT_CATEGORIES with 10 top-level categories and 40+ subcategories:
  - Income (Salary, Freelance, Investments, Refunds)
  - Housing (Rent/Mortgage, Utilities, Internet/Cable, Home Maintenance)
  - Food & Dining (Groceries, Restaurants, Coffee Shops, Fast Food, Delivery)
  - Transportation (Gas, Public Transit, Rideshare, Parking, Car Maintenance)
  - Shopping (Clothing, Electronics, Home Goods, Online Shopping)
  - Entertainment (Streaming, Events, Games, Hobbies)
  - Health (Medical, Pharmacy, Fitness, Personal Care)
  - Financial (Bank Fees, Insurance, Taxes, Interest)
  - Transfers (Internal Transfer, Savings)
- Implemented DEFAULT_RULES with 100+ merchant patterns:
  - Groceries: Whole Foods, Trader Joe's, Safeway, Kroger, Costco, Aldi, etc.
  - Food Delivery: Uber Eats, DoorDash, Grubhub, Postmates, Instacart
  - Coffee: Starbucks, Dunkin', Peet's, Dutch Bros
  - Fast Food: McDonald's, Wendy's, Burger King, Taco Bell, Chipotle, etc.
  - Streaming: Netflix, Spotify, Hulu, Disney+, HBO Max, Apple TV, etc.
  - Rideshare: Uber, Lyft
  - Gas: Shell, Chevron, Exxon, BP, Mobil, Arco, etc.
  - Pharmacy: CVS, Walgreens, Rite Aid
  - Fitness: Planet Fitness, LA Fitness, Equinox, YMCA, Peloton, etc.
  - Shopping: Amazon, Walmart, Target, Best Buy, Home Depot, etc.
  - Utilities: AT&T, Verizon, T-Mobile, Comcast, Xfinity, etc.
  - Financial: ATM, Zelle, Venmo, PayPal, Cash App
  - Income: Payroll, Direct Deposit, Salary, Dividends, Refunds
- Helper function `createRule()` for consistent rule structure with proper Rule interface
- All rules have proper priority values (higher for income detection, lower for generic patterns)
- Build verified successful

## 2026-01-17 - Phase 2, Task 2: Rules Engine

**Completed:**
- Created `lib/categorization/engine.ts` with CategorizationEngine class
- Implemented `categorize(transaction)` method for single transaction categorization
- Implemented `categorizeAll(transactions)` method for batch categorization
- Implemented `recategorize(transactions)` method to re-apply rules while preserving manual overrides
- Implemented `findMatches(rule, transactions)` to preview rule impact
- Implemented `testRule(rule, transaction)` for rule testing
- Implemented `getStats(transactions)` for categorization statistics
- Private methods for rule and condition evaluation with support for:
  - String operators: contains, starts_with, equals
  - Numeric operators: equals, gt, lt
  - Case sensitivity option
- Convenience functions: `createEngine()` and `categorizeTransactions()`
- Build verified successful

## 2026-01-17 - Phase 2, Task 3: Category State

**Completed:**
- Created `hooks/useCategories.ts` with:
  - Access to categories from AppContext
  - Helper functions: `topLevelCategories`, `getSubcategories()`, `getCategoryById()`, `getCategoryWithParent()`
  - CRUD operations: `addCategory()`, `updateCategory()`, `deleteCategory()` (with subcategory cleanup)
  - `resetToDefaults()` to restore DEFAULT_CATEGORIES
- Created `hooks/useRules.ts` with:
  - Access to rules from AppContext
  - Helper functions: `enabledRules`, `rulesBySource()`, `getRuleById()`, `getRulesByCategory()`
  - CRUD operations: `addRule()`, `updateRule()`, `deleteRule()`, `toggleRule()`
  - `reorderRules()` to update priorities based on order
  - `createSimpleRule()` helper for quick "contains" pattern rules
  - `resetToDefaults()` to restore DEFAULT_RULES
- Updated `contexts/AppContext.tsx` to import DEFAULT_CATEGORIES and DEFAULT_RULES from defaults.ts
- Build verified successful

## 2026-01-17 - Phase 2, Task 4: Category Management UI

**Completed:**
- Created `components/categories/CategoryList.tsx` with:
  - Tree view displaying parent/child category hierarchy
  - Collapsible subcategories with expand/collapse icons
  - Color indicators for top-level categories
  - Edit, delete, and add subcategory buttons with hover visibility
  - Loading and empty states
- Created `components/categories/CategoryForm.tsx` with:
  - Name input field
  - Parent category dropdown (to make subcategory)
  - Color picker with 10 preset colors (only for top-level categories)
  - Support for both add and edit modes
  - Form validation (requires name)
- Updated `app/settings/page.tsx` with:
  - Integrated CategoryList component in Categories card
  - Reset button to restore default categories
  - Delete confirmation dialog with subcategory warning
  - Reset confirmation dialog
  - Full CRUD operations for categories
- Build verified successful

## 2026-01-17 - Phase 2, Task 5: Rules Management UI

**Completed:**
- Created `components/rules/RuleList.tsx` with:
  - Rules grouped by source (Custom, Learned, Default)
  - Pattern and category display with color indicators
  - Enable/disable toggle per rule (power icon)
  - Edit/delete buttons with hover visibility
  - Source badges (Default/Custom/Learned) with distinct colors
  - Loading and empty states
- Created `components/rules/RuleForm.tsx` with:
  - Rule name input (optional, auto-generated from pattern)
  - Condition builder: field selector (Description/Amount)
  - Operator selector (contains, starts_with, equals, gt, lt)
  - Pattern/value input with type switching for numeric operators
  - Case sensitivity toggle for description rules
  - Hierarchical category selector with color indicators
  - Subcategory selector (when parent has subcategories)
  - Priority slider (1-100)
  - Support for both add and edit modes
- Created `components/rules/RuleTester.tsx` with:
  - Description input for testing rule matches
  - Optional amount input for amount-based rules
  - Real-time match result display using CategorizationEngine
  - Shows matched rule name and category with color
  - "No Match" state when no rules apply
- Updated `app/settings/page.tsx` to integrate all rules components:
  - RuleList in Rules card with Reset button
  - RuleForm dialog for add/edit operations
  - RuleTester card for testing rule matches
  - Delete confirmation dialog updated for both categories and rules
  - Reset Rules confirmation dialog
- Build verified successful

## 2026-01-17 - Phase 2, Task 6: Integration

**Completed:**
- Updated `hooks/useTransactions.ts` to integrate with CategorizationEngine:
  - `importTransactions()` now auto-categorizes using current rules
  - `appendTransactions()` also auto-categorizes new transactions
  - Added `recategorizeAll()` function to re-apply rules (preserves manual overrides)
  - Added `useCallback` for memoization of functions
- Updated `app/settings/page.tsx` with re-categorize functionality:
  - Added "Re-categorize Transactions" card showing transaction stats
  - Added confirmation dialog for re-categorization
  - Shows count of categorized/uncategorized transactions
  - Disabled when no transactions are loaded
- Build verified successful

**Notes:**
- This completes Phase 2 (Categories & Rules Engine) - all 6 tasks are now done
- Transactions are automatically categorized when imported via CSV upload
- Users can re-run categorization from Settings after modifying rules

## 2026-01-17 - Phase 3, Task 1: Transaction List UI

**Completed:**
- Installed `@tanstack/react-virtual` for virtual scrolling support
- Created `components/transactions/TransactionList.tsx` with:
  - Virtual scrolling using @tanstack/react-virtual for performance with large datasets
  - 4-column grid layout: Date, Description, Category, Amount
  - Income amounts in green, expense amounts in red
  - Uncategorized rows highlighted with amber/yellow background
  - Summary stats: Income, Expenses, Net, Categorized count, Uncategorized count
  - Empty state when no transactions loaded
- Created `components/transactions/TransactionRow.tsx` with:
  - Category badge with color indicator from parent category
  - "(manual)" label for manually categorized transactions
  - Uncategorized state with warning icon
  - Hover tooltip showing matched rule name (when applicable)
  - Date formatted as "MMM d, yyyy"
  - Amount with +/- prefix and color coding
- Updated `app/transactions/page.tsx` to:
  - Use new TransactionList component
  - Integrate useCategories and useRules hooks for category/rule data
  - Pass getCategoryById and getRuleById helpers for lookups
  - Support category change handler for manual categorization
- Build verified successful

## 2026-01-17 - Phase 3, Task 2: Category Picker

**Completed:**
- Created `components/transactions/CategoryPicker.tsx` with:
  - Hierarchical dropdown showing parent categories and indented subcategories
  - Search/filter input with real-time filtering by name or parent name
  - "Uncategorized" option at the top of the list
  - Recently used categories section (persists to localStorage, max 5 items)
  - Click-to-select with checkmark indicator for current selection
  - Category color indicators throughout
  - Click-outside-to-close behavior
  - Keyboard accessible (opens on click, focus on search input)
- Updated `components/transactions/TransactionRow.tsx` to:
  - Replace static category badge with interactive CategoryPicker
  - Allow users to click and change categories directly in the transaction list
  - Preserve manual override indicator when category is changed
  - Hide rule tooltip when category is manually overridden
- Updated `lib/storage/local.ts` to add `recentlyUsedCategories` storage key
- Build verified successful

## 2026-01-17 - Phase 3, Task 3: Search & Filter

**Completed:**
- Created `components/transactions/SearchBar.tsx` with:
  - Debounced text input (300ms default)
  - Search icon and clear button
  - Controlled component with external value sync
- Created `components/transactions/FilterPanel.tsx` with:
  - Collapsible filter section with active filter count badge
  - Date range picker (start/end) using native date inputs
  - Category multi-select dropdown with hierarchical display
  - Selected category chips with remove buttons
  - Amount range filter (min/max)
  - "Show uncategorized only" toggle
  - "Clear all" button to reset filters
- Updated `app/transactions/page.tsx` with:
  - Client-side filtering using useMemo for performance
  - Search filter: case-insensitive description matching
  - Date range filter: uses date-fns for proper date comparison
  - Category filter: matches both categoryId and subcategoryId
  - Amount range filter: uses absolute value for comparison
  - Uncategorized only filter
  - URL param persistence using useSearchParams and useRouter
  - Filter state synced bidirectionally with URL
  - Suspense boundary added for useSearchParams (Next.js requirement)
  - Results count display when filters are active
- Build verified successful

**Notes:**
- Added Suspense boundary wrapper to fix Next.js build requirement for useSearchParams

## 2026-01-17 - Phase 3, Task 4: Manual Categorization

**Completed:**
- Created `lib/categorization/learning.ts` with rule learning utilities:
  - `extractMerchantPattern()` to extract clean merchant patterns from descriptions
  - `generateRule()` to create a rule from a manually categorized transaction
  - `findMatchingTransactions()` to find transactions matching a pattern
  - `countRuleMatches()` to count how many transactions would be affected by a rule
  - `applyRuleToTransactions()` to apply a rule to uncategorized transactions
  - `suggestAlternativePatterns()` to suggest shorter/longer pattern alternatives
- Created `components/transactions/RulePreviewModal.tsx` with:
  - Display of original transaction description
  - Editable pattern input with suggested alternative patterns
  - Category assignment display with color
  - Match statistics showing how many transactions would be affected
  - Count of uncategorized transactions that will be auto-categorized
  - Confirm and Skip buttons
- Updated `app/transactions/page.tsx` to integrate rule learning:
  - On category change, transaction is updated immediately
  - RulePreviewModal is shown to offer rule creation
  - If confirmed, rule is added and applied to other uncategorized transactions
  - Modal can be skipped if user doesn't want to create a rule
- Build verified successful

## 2026-01-17 - Phase 3, Task 5: Batch Operations

**Completed:**
- Added row selection checkboxes to TransactionRow component
- Updated TransactionList component with:
  - Selection state management using Set for efficient lookups
  - Select all / deselect all functionality in header
  - Bulk actions bar that appears when items are selected
  - Bulk categorize button with CategoryPicker dropdown
  - Bulk delete button with destructive styling
  - Clear selection button
  - Selected row highlighting
- Updated CategoryPicker to support `forceOpen` and `onClose` props for bulk categorize modal
- Added `deleteTransactions(ids)` method to AppContext for bulk deletion
- Added `bulkCategorizeTransactions(ids, categoryId, subcategoryId)` to useTransactions hook
- Integrated bulk operations in transactions page with handlers
- Build verified successful

**Notes:**
- Bulk categorize marks all selected transactions as manual overrides
- Bulk delete removes transactions from current session (not persisted anyway)
- Selection persists during filtering but clears after bulk operations

## 2026-01-17 - Phase 3, Task 6: Export

**Completed:**
- Created `components/transactions/ExportButton.tsx` with:
  - CSV export using Papa Parse `unparse()` function
  - Exports original row columns from the imported CSV
  - Adds standardized columns: _Date, _Description, _Amount, _Category, _CategoryId, _SubcategoryId, _ManualOverride
  - Category column shows hierarchy (e.g., "Food & Dining > Groceries")
  - Download link with timestamped filename (transactions-export-YYYY-MM-DD.csv)
  - Disabled state when no transactions exist
- Integrated ExportButton into `app/transactions/page.tsx`
  - Displays alongside Clear Data button in header
  - Exports all loaded transactions
- Build verified successful

**Notes:**
- This completes Phase 3 (Transaction Management) - all 6 tasks are now done
- Export preserves original CSV columns plus adds categorization metadata

## 2026-01-17 - Phase 4, Task 1: Summary Aggregation

**Completed:**
- Created `lib/summaries/aggregator.ts` with comprehensive aggregation functions
- Implemented `aggregateByMonth()` function to group transactions by YYYY-MM format
- Implemented `aggregateTotal()` function for all-time summary view
- Implemented `aggregateByCategory()` for category-level breakdown with subcategories
- Created `CategorySummary` and `MonthlySummary` TypeScript interfaces
- Implemented category rollup: subcategories roll up to parent categories with separate tracking
- Handles uncategorized transactions with separate `uncategorized` tracking in each summary
- Added `getAvailableMonths()` utility to list months with transactions
- Added `rollupToParent()` helper for getting parent category from subcategory
- Added `compareMonths()` function for month-over-month spending comparison
- Utility functions: `groupBy()` and `sum()` for data manipulation
- Build verified successful

## 2026-01-17 - Phase 4, Task 2: Summary UI

**Completed:**
- Created `components/summaries/MonthSelector.tsx` with:
  - Previous/next month navigation arrows
  - Calendar icon with formatted month display (e.g., "January 2026")
  - "View All" button to switch to all-time view
  - Dropdown selector for quick month jumping (when >2 months available)
  - Keyboard accessible controls
- Created `components/summaries/SummaryStats.tsx` with:
  - Total Income card (green) with TrendingUp icon
  - Total Expenses card (red) with TrendingDown icon
  - Net Cashflow card (color-coded +/-) with Wallet icon
  - Transaction count display
  - Responsive 3-column grid layout
- Created `components/summaries/CategoryBreakdown.tsx` with:
  - Expandable/collapsible category rows with subcategories
  - Category color indicators
  - Amount, percentage, and transaction count columns
  - Expand all / Collapse all controls
  - Uncategorized row with warning highlighting
  - Click-to-filter functionality on category names
- Updated `app/summaries/page.tsx` to integrate all components:
  - Month selector in header
  - Aggregation using aggregator.ts functions
  - Click category to navigate to filtered transactions page
  - Loading and empty states with upload prompt
  - Hydration handling for SSR
- Build verified successful

## 2026-01-17 - Phase 4, Task 3: Charts

**Completed:**
- Installed Recharts 3.6.0 visualization library
- Created `components/summaries/SpendingPieChart.tsx` with:
  - Donut chart displaying expense categories
  - Category colors from data or fallback palette
  - Custom tooltip showing amount and percentage
  - Custom legend with color indicators
  - Click-to-filter functionality (navigates to filtered transactions)
  - Uncategorized category support
  - Empty state for no data
- Created `components/summaries/CategoryBarChart.tsx` with:
  - Horizontal bar chart sorted by amount (highest first)
  - Configurable max categories (default 8)
  - Category colors from data or fallback palette
  - Custom tooltip showing category name and amount
  - Click-to-filter functionality
  - Dynamic height based on number of categories
  - Empty state for no data
- Created `components/summaries/TrendChart.tsx` with:
  - Line chart showing income, expenses, and net over time
  - Three lines: Income (green), Expenses (red), Net (blue dashed)
  - Chronological month ordering (oldest to newest)
  - Grid lines and formatted axes
  - Custom tooltip with all values
  - Custom legend
  - Click-to-navigate to specific month
  - Requires at least 2 months of data to display
- Updated `app/summaries/page.tsx` to integrate all chart components:
  - Added monthlySummaries memoization for trend chart data
  - 2-column grid layout for pie and bar charts on large screens
  - Trend chart shown when 2+ months of data available
  - Click handlers pass category/month to appropriate navigation
- Build verified successful

**Notes:**
- Used index signature types for Recharts data compatibility
- Charts are responsive and adapt to container size

## 2026-01-17 - Phase 4, Tasks 4-6: Periodic Payment Detection

**Completed:**
- Created `lib/summaries/periodic.ts` with comprehensive recurring payment detection:
  - `detectPeriodicPayments()` main function to analyze transactions for patterns
  - `normalizeMerchant()` to extract clean merchant patterns from descriptions
  - `groupByMerchant()` to group expense transactions by normalized merchant
  - `calculateIntervals()` to compute days between transactions
  - `detectFrequency()` to identify payment patterns (weekly, biweekly, monthly, quarterly, annual)
  - `analyzePeriodicPattern()` to evaluate confidence based on interval and amount consistency
  - `calculateRecurringTotals()` helper for total monthly/annual costs
  - Frequency display helpers: `getFrequencyLabel()` and `getFrequencyColor()`
- Created `components/summaries/PeriodicPayments.tsx` with:
  - Summary stats grid showing recurring count, monthly total, and annual total
  - Table with merchant, frequency badge, amount per occurrence, monthly cost, annual cost, last seen date
  - Category display with color indicators
  - Dismiss button (X) on hover to remove false positives
  - Show more/less toggle (default shows top 5)
  - Empty state explaining detection requirements
- Updated `lib/storage/local.ts` with dismissed periodic payments persistence:
  - Added `dismissedPeriodicPayments` storage key
  - Added `getDismissedPeriodicPayments()`, `addDismissedPeriodicPayment()`, `removeDismissedPeriodicPayment()`, `clearDismissedPeriodicPayments()` helpers
- Integrated PeriodicPayments into `app/summaries/page.tsx`:
  - Shows in "all time" view only
  - Filters out dismissed merchants from detection results
  - Persists dismissals to localStorage
- Build verified successful

**Notes:**
- Periodic payment detection requires at least 3 occurrences at regular intervals
- Confidence scoring considers both interval consistency and amount consistency
- Biweekly pattern added (11-17 day intervals) in addition to plan's four frequencies
- This completes Phase 4 (Summaries & Insights) - all 6 tasks are now done
