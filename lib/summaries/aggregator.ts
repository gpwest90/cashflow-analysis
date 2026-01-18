import { format, parseISO } from 'date-fns'
import type { CategorizedTransaction, Category } from '@/types'

// Summary for a category within a month
export interface CategorySummary {
  categoryId: string | null
  categoryName: string
  parentId: string | null
  color: string | null
  total: number
  count: number
  percentage: number
  subcategories: CategorySummary[]
}

// Summary for a single month
export interface MonthlySummary {
  month: string // YYYY-MM format
  totalIncome: number
  totalExpenses: number
  netCashflow: number
  transactionCount: number
  byCategory: CategorySummary[]
  uncategorized: {
    total: number
    count: number
  }
}

// Group transactions by a key extractor function
function groupBy<T, K extends string | number>(
  items: T[],
  keyFn: (item: T) => K
): Record<K, T[]> {
  return items.reduce((acc, item) => {
    const key = keyFn(item)
    if (!acc[key]) {
      acc[key] = []
    }
    acc[key].push(item)
    return acc
  }, {} as Record<K, T[]>)
}

// Sum an array of numbers
function sum(numbers: number[]): number {
  return numbers.reduce((acc, n) => acc + n, 0)
}

// Get category with parent info
function getCategoryWithParent(
  categoryId: string | null,
  subcategoryId: string | null,
  categories: Category[]
): { parentCategory: Category | null; subcategory: Category | null } {
  if (!categoryId) {
    return { parentCategory: null, subcategory: null }
  }

  const parentCategory = categories.find(c => c.id === categoryId) || null
  const subcategory = subcategoryId
    ? categories.find(c => c.id === subcategoryId) || null
    : null

  return { parentCategory, subcategory }
}

// Aggregate transactions by category for a set of transactions
function aggregateByCategory(
  transactions: CategorizedTransaction[],
  categories: Category[],
  totalExpenses: number
): CategorySummary[] {
  // Get top-level categories
  const topLevelCategories = categories.filter(c => c.parentId === null)

  // Group transactions by parent category
  const byParentCategory = groupBy(transactions, tx => tx.categoryId || 'uncategorized')

  const summaries: CategorySummary[] = []

  for (const category of topLevelCategories) {
    const categoryTransactions = byParentCategory[category.id] || []

    // Get subcategories for this parent
    const subcategories = categories.filter(c => c.parentId === category.id)

    // Group by subcategory
    const bySubcategory = groupBy(categoryTransactions, tx => tx.subcategoryId || category.id)

    const subcategorySummaries: CategorySummary[] = subcategories.map(sub => {
      const subTransactions = bySubcategory[sub.id] || []
      const total = Math.abs(sum(subTransactions.map(tx => tx.amount)))

      return {
        categoryId: sub.id,
        categoryName: sub.name,
        parentId: sub.parentId,
        color: sub.color || null,
        total,
        count: subTransactions.length,
        percentage: totalExpenses > 0 ? (total / totalExpenses) * 100 : 0,
        subcategories: []
      }
    }).filter(s => s.count > 0)

    // Calculate parent total (sum of all transactions in this category)
    const total = Math.abs(sum(categoryTransactions.map(tx => tx.amount)))

    if (categoryTransactions.length > 0) {
      summaries.push({
        categoryId: category.id,
        categoryName: category.name,
        parentId: null,
        color: category.color || null,
        total,
        count: categoryTransactions.length,
        percentage: totalExpenses > 0 ? (total / totalExpenses) * 100 : 0,
        subcategories: subcategorySummaries.sort((a, b) => b.total - a.total)
      })
    }
  }

  return summaries.sort((a, b) => b.total - a.total)
}

// Main aggregation function - groups transactions by month
export function aggregateByMonth(
  transactions: CategorizedTransaction[],
  categories: Category[]
): MonthlySummary[] {
  // Group transactions by month
  const byMonth = groupBy(transactions, tx => {
    const date = tx.date instanceof Date ? tx.date : parseISO(String(tx.date))
    return format(date, 'yyyy-MM')
  })

  // Create summaries for each month
  const summaries: MonthlySummary[] = Object.entries(byMonth).map(([month, txs]) => {
    const incomeTransactions = txs.filter(t => t.amount > 0)
    const expenseTransactions = txs.filter(t => t.amount < 0)
    const uncategorizedTransactions = txs.filter(t => !t.categoryId)

    const totalIncome = sum(incomeTransactions.map(t => t.amount))
    const totalExpenses = Math.abs(sum(expenseTransactions.map(t => t.amount)))
    const netCashflow = sum(txs.map(t => t.amount))

    // Only aggregate expense categories (negative amounts)
    const byCategory = aggregateByCategory(
      expenseTransactions,
      categories,
      totalExpenses
    )

    return {
      month,
      totalIncome,
      totalExpenses,
      netCashflow,
      transactionCount: txs.length,
      byCategory,
      uncategorized: {
        total: Math.abs(sum(uncategorizedTransactions.filter(t => t.amount < 0).map(t => t.amount))),
        count: uncategorizedTransactions.length
      }
    }
  })

  // Sort by month (newest first)
  return summaries.sort((a, b) => b.month.localeCompare(a.month))
}

// Aggregate all transactions into a single summary (for all-time view)
export function aggregateTotal(
  transactions: CategorizedTransaction[],
  categories: Category[]
): MonthlySummary {
  const incomeTransactions = transactions.filter(t => t.amount > 0)
  const expenseTransactions = transactions.filter(t => t.amount < 0)
  const uncategorizedTransactions = transactions.filter(t => !t.categoryId)

  const totalIncome = sum(incomeTransactions.map(t => t.amount))
  const totalExpenses = Math.abs(sum(expenseTransactions.map(t => t.amount)))
  const netCashflow = sum(transactions.map(t => t.amount))

  const byCategory = aggregateByCategory(
    expenseTransactions,
    categories,
    totalExpenses
  )

  return {
    month: 'all',
    totalIncome,
    totalExpenses,
    netCashflow,
    transactionCount: transactions.length,
    byCategory,
    uncategorized: {
      total: Math.abs(sum(uncategorizedTransactions.filter(t => t.amount < 0).map(t => t.amount))),
      count: uncategorizedTransactions.length
    }
  }
}

// Get available months from transactions
export function getAvailableMonths(transactions: CategorizedTransaction[]): string[] {
  const months = new Set<string>()

  for (const tx of transactions) {
    const date = tx.date instanceof Date ? tx.date : parseISO(String(tx.date))
    months.add(format(date, 'yyyy-MM'))
  }

  return Array.from(months).sort((a, b) => b.localeCompare(a))
}

// Roll up subcategory totals to parent
export function rollupToParent(
  categoryId: string,
  subcategoryId: string | null,
  categories: Category[]
): string {
  if (subcategoryId) {
    // Find the subcategory to get its parent
    const subcategory = categories.find(c => c.id === subcategoryId)
    if (subcategory && subcategory.parentId) {
      return subcategory.parentId
    }
  }
  return categoryId
}

// Calculate spending comparison between two months
export function compareMonths(
  current: MonthlySummary,
  previous: MonthlySummary
): {
  incomeChange: number
  incomeChangePercent: number
  expenseChange: number
  expenseChangePercent: number
  netChange: number
} {
  const incomeChange = current.totalIncome - previous.totalIncome
  const incomeChangePercent = previous.totalIncome > 0
    ? ((current.totalIncome - previous.totalIncome) / previous.totalIncome) * 100
    : 0

  const expenseChange = current.totalExpenses - previous.totalExpenses
  const expenseChangePercent = previous.totalExpenses > 0
    ? ((current.totalExpenses - previous.totalExpenses) / previous.totalExpenses) * 100
    : 0

  const netChange = current.netCashflow - previous.netCashflow

  return {
    incomeChange,
    incomeChangePercent,
    expenseChange,
    expenseChangePercent,
    netChange
  }
}
