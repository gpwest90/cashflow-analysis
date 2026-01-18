// Core transaction from CSV
export interface Transaction {
  id: string
  date: Date
  description: string
  amount: number
  originalRow: Record<string, string>
}

// Categorized transaction
export interface CategorizedTransaction extends Transaction {
  categoryId: string | null
  subcategoryId: string | null
  matchedRuleId: string | null
  isManualOverride: boolean
}

// Category (hierarchical)
export interface Category {
  id: string
  name: string
  parentId: string | null
  icon?: string
  color?: string
}

// Rule condition for categorization
export interface RuleCondition {
  field: 'description' | 'amount'
  operator: 'contains' | 'starts_with' | 'equals' | 'gt' | 'lt'
  value: string
  caseSensitive?: boolean
}

// Categorization rule
export interface Rule {
  id: string
  name: string
  priority: number
  conditions: RuleCondition[]
  categoryId: string
  subcategoryId?: string
  source: 'default' | 'user' | 'learned'
  enabled: boolean
}

// Column mapping for CSV import
export interface ColumnMapping {
  dateColumn: string
  descriptionColumn: string
  amountColumn: string
  debitColumn?: string
  creditColumn?: string
  amountFormat: 'standard' | 'inverted' | 'debit_credit'
  dateFormat?: string
}

// CSV parse result
export interface ParseResult {
  data: Record<string, string>[]
  headers: string[]
  errors: { message: string; row?: number }[]
}

// App state (stored in context/localStorage)
export interface AppState {
  transactions: CategorizedTransaction[]
  categories: Category[]
  rules: Rule[]
  columnMapping: ColumnMapping | null
}

// Category match result from rules engine
export interface CategoryMatch {
  categoryId: string
  subcategoryId?: string
  ruleId: string
  ruleName: string
}
