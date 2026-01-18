'use client'

import { useRef, useMemo, useState, useCallback } from 'react'
import { useVirtualizer } from '@tanstack/react-virtual'
import { format } from 'date-fns'
import { List, Trash2, Tag, X, CheckSquare, Square } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { TransactionRow } from './TransactionRow'
import { CategoryPicker } from './CategoryPicker'
import type { CategorizedTransaction, Category, Rule } from '@/types'

interface TransactionListProps {
  transactions: CategorizedTransaction[]
  categories: Category[]
  rules: Rule[]
  onCategoryChange?: (transactionId: string, categoryId: string | null, subcategoryId?: string | null) => void
  getRuleById?: (id: string) => Rule | undefined
  getCategoryById?: (id: string) => Category | undefined
  onBulkCategorize?: (transactionIds: string[], categoryId: string | null, subcategoryId?: string | null) => void
  onBulkDelete?: (transactionIds: string[]) => void
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(Math.abs(amount))
}

export function TransactionList({
  transactions,
  categories,
  rules,
  onCategoryChange,
  getRuleById,
  getCategoryById,
  onBulkCategorize,
  onBulkDelete,
}: TransactionListProps) {
  const parentRef = useRef<HTMLDivElement>(null)
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [showBulkCategoryPicker, setShowBulkCategoryPicker] = useState(false)

  // Check if bulk operations are enabled
  const bulkEnabled = Boolean(onBulkCategorize || onBulkDelete)

  // Virtual scrolling setup
  const rowVirtualizer = useVirtualizer({
    count: transactions.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 56, // Estimated row height in pixels
    overscan: 10, // Number of items to render outside viewport
  })

  // Handle selection change for a single row
  const handleSelectionChange = useCallback((id: string, selected: boolean) => {
    setSelectedIds(prev => {
      const next = new Set(prev)
      if (selected) {
        next.add(id)
      } else {
        next.delete(id)
      }
      return next
    })
  }, [])

  // Select all visible transactions
  const handleSelectAll = useCallback(() => {
    setSelectedIds(new Set(transactions.map(tx => tx.id)))
  }, [transactions])

  // Clear selection
  const handleClearSelection = useCallback(() => {
    setSelectedIds(new Set())
  }, [])

  // Handle bulk categorize
  const handleBulkCategorySelect = useCallback(
    (categoryId: string | null, subcategoryId?: string | null) => {
      if (onBulkCategorize && selectedIds.size > 0) {
        onBulkCategorize(Array.from(selectedIds), categoryId, subcategoryId)
        setSelectedIds(new Set())
        setShowBulkCategoryPicker(false)
      }
    },
    [onBulkCategorize, selectedIds]
  )

  // Handle bulk delete
  const handleBulkDelete = useCallback(() => {
    if (onBulkDelete && selectedIds.size > 0) {
      onBulkDelete(Array.from(selectedIds))
      setSelectedIds(new Set())
    }
  }, [onBulkDelete, selectedIds])

  // Check if all transactions are selected
  const allSelected = transactions.length > 0 && selectedIds.size === transactions.length
  const someSelected = selectedIds.size > 0 && selectedIds.size < transactions.length

  // Calculate totals
  const { totalIncome, totalExpenses, categorized, uncategorized } = useMemo(() => {
    const income = transactions
      .filter(tx => tx.amount > 0)
      .reduce((sum, tx) => sum + tx.amount, 0)
    const expenses = Math.abs(
      transactions
        .filter(tx => tx.amount < 0)
        .reduce((sum, tx) => sum + tx.amount, 0)
    )
    const cat = transactions.filter(tx => tx.categoryId !== null).length
    const uncat = transactions.filter(tx => tx.categoryId === null).length

    return {
      totalIncome: income,
      totalExpenses: expenses,
      categorized: cat,
      uncategorized: uncat,
    }
  }, [transactions])

  if (transactions.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <List className="h-5 w-5" />
            Transaction List
          </CardTitle>
          <CardDescription>
            Your imported transactions will appear here
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex h-64 items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/25 bg-muted/50">
            <div className="text-center">
              <List className="mx-auto h-10 w-10 text-muted-foreground/50" />
              <p className="mt-2 text-sm text-muted-foreground">
                No transactions yet
              </p>
              <p className="mt-1 text-xs text-muted-foreground/75">
                Upload a CSV file to get started
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle className="flex items-center gap-2">
            <List className="h-5 w-5" />
            Transaction List
          </CardTitle>
          <CardDescription>
            {transactions.length} transaction{transactions.length !== 1 ? 's' : ''} imported
          </CardDescription>
        </div>

        {/* Summary stats */}
        <div className="mt-4 flex flex-wrap gap-2 text-sm">
          <div className="rounded-md bg-green-500/10 px-3 py-1.5 text-green-600">
            Income: {formatCurrency(totalIncome)}
          </div>
          <div className="rounded-md bg-red-500/10 px-3 py-1.5 text-red-600">
            Expenses: {formatCurrency(totalExpenses)}
          </div>
          <div className={`rounded-md px-3 py-1.5 ${
            totalIncome - totalExpenses >= 0
              ? 'bg-green-500/10 text-green-600'
              : 'bg-red-500/10 text-red-600'
          }`}>
            Net: {totalIncome - totalExpenses >= 0 ? '+' : '-'}{formatCurrency(Math.abs(totalIncome - totalExpenses))}
          </div>
          <div className="rounded-md bg-blue-500/10 px-3 py-1.5 text-blue-600">
            Categorized: {categorized}
          </div>
          {uncategorized > 0 && (
            <div className="rounded-md bg-amber-500/10 px-3 py-1.5 text-amber-600">
              Uncategorized: {uncategorized}
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {/* Bulk actions bar */}
        {bulkEnabled && selectedIds.size > 0 && (
          <div className="mb-4 flex items-center gap-3 rounded-lg border bg-muted/50 px-4 py-3">
            <span className="text-sm font-medium">
              {selectedIds.size} selected
            </span>
            <div className="flex-1" />
            {onBulkCategorize && (
              <div className="relative">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowBulkCategoryPicker(!showBulkCategoryPicker)}
                >
                  <Tag className="mr-2 h-4 w-4" />
                  Categorize
                </Button>
                {showBulkCategoryPicker && (
                  <div className="absolute right-0 top-full z-50 mt-1">
                    <CategoryPicker
                      categories={categories}
                      selectedCategoryId={null}
                      selectedSubcategoryId={null}
                      onSelect={handleBulkCategorySelect}
                      getCategoryById={getCategoryById}
                      forceOpen={true}
                      onClose={() => setShowBulkCategoryPicker(false)}
                    />
                  </div>
                )}
              </div>
            )}
            {onBulkDelete && (
              <Button
                variant="destructive"
                size="sm"
                onClick={handleBulkDelete}
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
              </Button>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClearSelection}
            >
              <X className="mr-2 h-4 w-4" />
              Clear
            </Button>
          </div>
        )}

        {/* Table header */}
        <div className={`mb-2 grid ${bulkEnabled ? 'grid-cols-[32px_100px_1fr_150px_120px]' : 'grid-cols-[100px_1fr_150px_120px]'} gap-2 border-b pb-2 text-sm font-medium text-muted-foreground`}>
          {bulkEnabled && (
            <div className="flex items-center justify-center">
              <button
                onClick={allSelected ? handleClearSelection : handleSelectAll}
                className="flex h-4 w-4 items-center justify-center text-muted-foreground hover:text-foreground"
                title={allSelected ? 'Deselect all' : 'Select all'}
              >
                {allSelected ? (
                  <CheckSquare className="h-4 w-4" />
                ) : someSelected ? (
                  <div className="h-4 w-4 rounded border-2 border-current bg-current/30" />
                ) : (
                  <Square className="h-4 w-4" />
                )}
              </button>
            </div>
          )}
          <div>Date</div>
          <div>Description</div>
          <div>Category</div>
          <div className="text-right">Amount</div>
        </div>

        {/* Virtual scrolling container */}
        <div
          ref={parentRef}
          className="max-h-[600px] overflow-auto"
        >
          <div
            style={{
              height: `${rowVirtualizer.getTotalSize()}px`,
              width: '100%',
              position: 'relative',
            }}
          >
            {rowVirtualizer.getVirtualItems().map((virtualRow) => {
              const transaction = transactions[virtualRow.index]
              return (
                <div
                  key={transaction.id}
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: `${virtualRow.size}px`,
                    transform: `translateY(${virtualRow.start}px)`,
                  }}
                >
                  <TransactionRow
                    transaction={transaction}
                    categories={categories}
                    onCategoryChange={onCategoryChange}
                    getRuleById={getRuleById}
                    getCategoryById={getCategoryById}
                    isSelected={selectedIds.has(transaction.id)}
                    onSelectionChange={handleSelectionChange}
                    showCheckbox={bulkEnabled}
                  />
                </div>
              )
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
