'use client'

import { Suspense, useState, useMemo, useCallback, useEffect, useRef } from 'react'
import { useSearchParams, useRouter, usePathname } from 'next/navigation'
import Link from 'next/link'
import { Upload, Trash2, FileUp, X } from 'lucide-react'
import { parseISO, isAfter, isBefore, startOfDay, endOfDay } from 'date-fns'
import { Button } from '@/components/ui/button'
import { TransactionList } from '@/components/transactions/TransactionList'
import { SearchBar } from '@/components/transactions/SearchBar'
import { FilterPanel, defaultFilters, type FilterState } from '@/components/transactions/FilterPanel'
import { RulePreviewModal } from '@/components/transactions/RulePreviewModal'
import { ExportButton } from '@/components/transactions/ExportButton'
import { useTransactions } from '@/hooks/useTransactions'
import { useCategories } from '@/hooks/useCategories'
import { useRules } from '@/hooks/useRules'
import { applyRuleToTransactions } from '@/lib/categorization/learning'
import { validateImportedSettings } from '@/lib/storage/local'
import { DEFAULT_CATEGORIES } from '@/lib/categorization/defaults'
import type { CategorizedTransaction, Rule } from '@/types'

// Wrapper component that provides Suspense boundary for useSearchParams
export default function TransactionsPage() {
  return (
    <Suspense fallback={<TransactionsPageLoading />}>
      <TransactionsPageContent />
    </Suspense>
  )
}

function TransactionsPageLoading() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Transactions</h1>
        <p className="mt-2 text-muted-foreground">
          View and categorize your transactions
        </p>
      </div>
      <div className="flex h-64 items-center justify-center">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    </div>
  )
}

function TransactionsPageContent() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const {
    transactions,
    setTransactions,
    clearTransactions,
    categorizeTransaction,
    bulkCategorizeTransactions,
    deleteTransactions,
    isHydrated
  } = useTransactions()

  const {
    categories,
    getCategoryById,
    setCategories,
  } = useCategories()

  const {
    rules,
    getRuleById,
    addRule,
    setRules,
  } = useRules()

  // State for rule creation modal
  const [ruleModalState, setRuleModalState] = useState<{
    isOpen: boolean
    transaction: CategorizedTransaction | null
    categoryId: string
    subcategoryId: string | null
  }>({
    isOpen: false,
    transaction: null,
    categoryId: '',
    subcategoryId: null,
  })

  // State and ref for import handling
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [importError, setImportError] = useState<string | null>(null)
  const [importSuccess, setImportSuccess] = useState<string | null>(null)

  // Parse filters from URL params
  const parseFiltersFromURL = useCallback((): FilterState => {
    return {
      dateStart: searchParams.get('dateStart') || '',
      dateEnd: searchParams.get('dateEnd') || '',
      categories: searchParams.get('categories')?.split(',').filter(Boolean) || [],
      amountMin: searchParams.get('amountMin') || '',
      amountMax: searchParams.get('amountMax') || '',
      uncategorizedOnly: searchParams.get('uncategorizedOnly') === 'true',
    }
  }, [searchParams])

  // Parse search from URL params
  const parseSearchFromURL = useCallback((): string => {
    return searchParams.get('search') || ''
  }, [searchParams])

  // Compute custom categories count (categories not in defaults)
  const defaultCategoryIds = useMemo(() => new Set(DEFAULT_CATEGORIES.map(c => c.id)), [])
  const customCategoriesCount = useMemo(() => {
    return categories.filter(c => !defaultCategoryIds.has(c.id)).length
  }, [categories, defaultCategoryIds])

  // Compute custom rules count (user-created and learned)
  const customRulesCount = useMemo(() => {
    return rules.filter(r => r.source === 'user' || r.source === 'learned').length
  }, [rules])

  // Handle clearing all rules
  const handleClearRules = useCallback(() => {
    setRules([])
    setImportSuccess('All rules cleared')
    setTimeout(() => setImportSuccess(null), 3000)
  }, [setRules])

  // Handle import settings
  const handleImportSettings = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    setImportError(null)
    setImportSuccess(null)

    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string
        const data = JSON.parse(content)

        if (!validateImportedSettings(data)) {
          setImportError('Invalid settings file format')
          return
        }

        setCategories(data.categories)
        setRules(data.rules)
        setImportSuccess(`Imported ${data.categories.length} categories and ${data.rules.length} rules`)
        setTimeout(() => setImportSuccess(null), 3000)
      } catch {
        setImportError('Failed to parse settings file')
      }
    }
    reader.onerror = () => {
      setImportError('Failed to read file')
    }
    reader.readAsText(file)

    // Reset the input so the same file can be imported again
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }, [setCategories, setRules])

  // Local state for search and filters
  const [search, setSearch] = useState('')
  const [filters, setFilters] = useState<FilterState>(defaultFilters)
  const [initialized, setInitialized] = useState(false)

  // Initialize from URL params after hydration
  useEffect(() => {
    if (isHydrated && !initialized) {
      setSearch(parseSearchFromURL())
      setFilters(parseFiltersFromURL())
      setInitialized(true)
    }
  }, [isHydrated, initialized, parseSearchFromURL, parseFiltersFromURL])

  // Update URL when filters change
  const updateURL = useCallback(
    (newSearch: string, newFilters: FilterState) => {
      const params = new URLSearchParams()

      if (newSearch) params.set('search', newSearch)
      if (newFilters.dateStart) params.set('dateStart', newFilters.dateStart)
      if (newFilters.dateEnd) params.set('dateEnd', newFilters.dateEnd)
      if (newFilters.categories.length > 0) {
        params.set('categories', newFilters.categories.join(','))
      }
      if (newFilters.amountMin) params.set('amountMin', newFilters.amountMin)
      if (newFilters.amountMax) params.set('amountMax', newFilters.amountMax)
      if (newFilters.uncategorizedOnly) params.set('uncategorizedOnly', 'true')

      const queryString = params.toString()
      const newURL = queryString ? `${pathname}?${queryString}` : pathname
      router.replace(newURL, { scroll: false })
    },
    [pathname, router]
  )

  // Handle search change
  const handleSearchChange = useCallback(
    (value: string) => {
      setSearch(value)
      updateURL(value, filters)
    },
    [filters, updateURL]
  )

  // Handle filter change
  const handleFiltersChange = useCallback(
    (newFilters: FilterState) => {
      setFilters(newFilters)
      updateURL(search, newFilters)
    },
    [search, updateURL]
  )

  // Handle category change for a transaction
  const handleCategoryChange = (
    transactionId: string,
    categoryId: string | null,
    subcategoryId?: string | null
  ) => {
    // First, update the transaction immediately
    categorizeTransaction(transactionId, categoryId, subcategoryId ?? null, true)

    // If a category was selected (not uncategorized), offer to create a rule
    if (categoryId) {
      const transaction = transactions.find(tx => tx.id === transactionId)
      if (transaction) {
        setRuleModalState({
          isOpen: true,
          transaction: { ...transaction, categoryId, subcategoryId: subcategoryId ?? null },
          categoryId,
          subcategoryId: subcategoryId ?? null,
        })
      }
    }
  }

  // Handle rule creation confirmation
  const handleRuleConfirm = (rule: Omit<Rule, 'id'>) => {
    // Add the rule
    addRule(rule)

    // Apply to other uncategorized transactions
    // The rule needs an ID to apply, but addRule generates it internally
    // We'll use a temporary ID for the application
    const tempRule: Rule = { ...rule, id: crypto.randomUUID() }
    const { updatedTransactions } = applyRuleToTransactions(
      transactions,
      tempRule,
      ruleModalState.transaction?.id
    )

    // Update all transactions with the applied rule
    setTransactions(updatedTransactions)

    // Close the modal
    setRuleModalState({ isOpen: false, transaction: null, categoryId: '', subcategoryId: null })
  }

  // Handle skipping rule creation
  const handleRuleSkip = () => {
    setRuleModalState({ isOpen: false, transaction: null, categoryId: '', subcategoryId: null })
  }

  // Handle bulk categorize
  const handleBulkCategorize = useCallback(
    (transactionIds: string[], categoryId: string | null, subcategoryId?: string | null) => {
      bulkCategorizeTransactions(transactionIds, categoryId, subcategoryId)
    },
    [bulkCategorizeTransactions]
  )

  // Handle bulk delete
  const handleBulkDelete = useCallback(
    (transactionIds: string[]) => {
      deleteTransactions(transactionIds)
    },
    [deleteTransactions]
  )

  // Client-side filtering
  const filteredTransactions = useMemo(() => {
    return transactions.filter((tx: CategorizedTransaction) => {
      // Search filter - case-insensitive description match
      if (search) {
        const searchLower = search.toLowerCase()
        const descLower = tx.description.toLowerCase()
        if (!descLower.includes(searchLower)) {
          return false
        }
      }

      // Date range filter
      if (filters.dateStart) {
        const startDate = startOfDay(parseISO(filters.dateStart))
        if (isBefore(tx.date, startDate)) {
          return false
        }
      }
      if (filters.dateEnd) {
        const endDate = endOfDay(parseISO(filters.dateEnd))
        if (isAfter(tx.date, endDate)) {
          return false
        }
      }

      // Category filter
      if (filters.categories.length > 0) {
        // Include if transaction's category or subcategory matches any selected category
        const categoryMatch =
          (tx.categoryId && filters.categories.includes(tx.categoryId)) ||
          (tx.subcategoryId && filters.categories.includes(tx.subcategoryId))
        if (!categoryMatch) {
          return false
        }
      }

      // Amount range filter (using absolute value for comparison)
      if (filters.amountMin) {
        const minAmount = parseFloat(filters.amountMin)
        if (!isNaN(minAmount) && Math.abs(tx.amount) < minAmount) {
          return false
        }
      }
      if (filters.amountMax) {
        const maxAmount = parseFloat(filters.amountMax)
        if (!isNaN(maxAmount) && Math.abs(tx.amount) > maxAmount) {
          return false
        }
      }

      // Uncategorized only filter
      if (filters.uncategorizedOnly && tx.categoryId !== null) {
        return false
      }

      return true
    })
  }, [transactions, search, filters])

  // Wait for hydration to prevent SSR mismatch
  if (!isHydrated) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight">Transactions</h1>
          <p className="mt-2 text-muted-foreground">
            View and categorize your transactions
          </p>
        </div>
        <div className="flex h-64 items-center justify-center">
          <div className="text-muted-foreground">Loading...</div>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Transactions</h1>
          <p className="mt-2 text-muted-foreground">
            View and categorize your transactions
          </p>
        </div>
        <div className="flex gap-2">
          {transactions.length === 0 ? (
            <Link href="/">
              <Button>
                <Upload className="mr-2 h-4 w-4" />
                Upload CSV
              </Button>
            </Link>
          ) : (
            <>
              <ExportButton
                transactions={transactions}
                categories={categories}
                getCategoryById={getCategoryById}
              />
              <Button variant="destructive" onClick={clearTransactions}>
                <Trash2 className="mr-2 h-4 w-4" />
                Clear Data
              </Button>
            </>
          )}
        </div>
      </div>

      {transactions.length > 0 && (
        <div className="mb-6 space-y-4">
          {/* Search Bar */}
          <SearchBar
            value={search}
            onChange={handleSearchChange}
            placeholder="Search by description..."
          />

          {/* Filter Panel */}
          <FilterPanel
            filters={filters}
            onChange={handleFiltersChange}
            categories={categories}
            getCategoryById={getCategoryById}
          />

          {/* Results count */}
          {(search || filters.dateStart || filters.dateEnd || filters.categories.length > 0 || filters.amountMin || filters.amountMax || filters.uncategorizedOnly) && (
            <div className="text-sm text-muted-foreground">
              Showing {filteredTransactions.length} of {transactions.length} transactions
            </div>
          )}

          {/* Rules and Categories Info */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border bg-muted/50 p-4">
            <div className="flex flex-wrap items-center gap-4 text-sm">
              <span>
                <span className="font-medium">{customCategoriesCount}</span>{' '}
                <span className="text-muted-foreground">custom {customCategoriesCount === 1 ? 'category' : 'categories'}</span>
              </span>
              <span className="text-muted-foreground">|</span>
              <span>
                <span className="font-medium">{customRulesCount}</span>{' '}
                <span className="text-muted-foreground">{customRulesCount === 1 ? 'rule' : 'rules'}</span>
              </span>
            </div>
            <div className="flex items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept=".json"
                onChange={handleImportSettings}
                className="hidden"
              />
              <Button
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
              >
                <FileUp className="mr-2 h-4 w-4" />
                Import Rules
              </Button>
              {customRulesCount > 0 && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleClearRules}
                >
                  <X className="mr-2 h-4 w-4" />
                  Clear Rules
                </Button>
              )}
            </div>
            {(importError || importSuccess) && (
              <div className="w-full">
                {importError && (
                  <p className="text-sm text-destructive">{importError}</p>
                )}
                {importSuccess && (
                  <p className="text-sm text-green-600">{importSuccess}</p>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      <TransactionList
        transactions={filteredTransactions}
        categories={categories}
        rules={rules}
        onCategoryChange={handleCategoryChange}
        getRuleById={getRuleById}
        getCategoryById={getCategoryById}
        onBulkCategorize={handleBulkCategorize}
        onBulkDelete={handleBulkDelete}
      />

      {/* Rule creation modal */}
      {ruleModalState.transaction && (
        <RulePreviewModal
          isOpen={ruleModalState.isOpen}
          onClose={handleRuleSkip}
          transaction={ruleModalState.transaction}
          categoryId={ruleModalState.categoryId}
          subcategoryId={ruleModalState.subcategoryId}
          categories={categories}
          transactions={transactions}
          onConfirm={handleRuleConfirm}
          onSkip={handleRuleSkip}
          getCategoryById={getCategoryById}
        />
      )}
    </div>
  )
}
