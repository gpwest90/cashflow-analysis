'use client'

import { useState, useCallback, useRef, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { format } from 'date-fns'
import type { CategorizedTransaction, Category, Rule } from '@/types'
import { CategoryPicker } from './CategoryPicker'

interface TransactionRowProps {
  transaction: CategorizedTransaction
  categories: Category[]
  onCategoryChange?: (transactionId: string, categoryId: string | null, subcategoryId?: string | null) => void
  getRuleById?: (id: string) => Rule | undefined
  getCategoryById?: (id: string) => Category | undefined
  isSelected?: boolean
  onSelectionChange?: (transactionId: string, selected: boolean) => void
  showCheckbox?: boolean
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(Math.abs(amount))
}

export function TransactionRow({
  transaction,
  categories,
  onCategoryChange,
  getRuleById,
  getCategoryById,
  isSelected = false,
  onSelectionChange,
  showCheckbox = false,
}: TransactionRowProps) {
  const [showTooltip, setShowTooltip] = useState(false)
  const [tooltipPosition, setTooltipPosition] = useState({ top: 0, left: 0 })
  const categoryContainerRef = useRef<HTMLDivElement>(null)

  const isUncategorized = transaction.categoryId === null
  const isIncome = transaction.amount >= 0

  const matchedRule = transaction.matchedRuleId ? getRuleById?.(transaction.matchedRuleId) : null

  // Update tooltip position when showing
  useEffect(() => {
    if (showTooltip && categoryContainerRef.current) {
      const rect = categoryContainerRef.current.getBoundingClientRect()
      setTooltipPosition({
        top: rect.bottom + 4,
        left: rect.left,
      })
    }
  }, [showTooltip])

  // Handle category change from picker
  const handleCategoryChange = useCallback(
    (categoryId: string | null, subcategoryId?: string | null) => {
      if (onCategoryChange) {
        onCategoryChange(transaction.id, categoryId, subcategoryId)
      }
    },
    [transaction.id, onCategoryChange]
  )

  // Handle checkbox change
  const handleCheckboxChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (onSelectionChange) {
        onSelectionChange(transaction.id, e.target.checked)
      }
    },
    [transaction.id, onSelectionChange]
  )

  const gridCols = showCheckbox
    ? 'grid-cols-[32px_100px_1fr_150px_120px]'
    : 'grid-cols-[100px_1fr_150px_120px]'

  return (
    <div
      className={`grid ${gridCols} gap-2 items-center py-3 px-1 border-b border-muted/50 text-sm ${
        isUncategorized ? 'bg-amber-500/5' : ''
      } ${isSelected ? 'bg-primary/5' : ''}`}
      onMouseEnter={() => setShowTooltip(true)}
      onMouseLeave={() => setShowTooltip(false)}
    >
      {/* Checkbox */}
      {showCheckbox && (
        <div className="flex items-center justify-center">
          <input
            type="checkbox"
            checked={isSelected}
            onChange={handleCheckboxChange}
            className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
          />
        </div>
      )}
      {/* Date */}
      <div className="font-mono text-xs text-muted-foreground">
        {format(new Date(transaction.date), 'MMM d, yyyy')}
      </div>

      {/* Description */}
      <div className="truncate" title={transaction.description}>
        {transaction.description}
      </div>

      {/* Category picker */}
      <div ref={categoryContainerRef} className="relative flex items-center gap-1">
        <CategoryPicker
          categories={categories}
          selectedCategoryId={transaction.categoryId}
          selectedSubcategoryId={transaction.subcategoryId}
          onSelect={handleCategoryChange}
          getCategoryById={getCategoryById}
          disabled={!onCategoryChange}
        />
        {transaction.isManualOverride && (
          <span className="text-xs text-muted-foreground" title="Manually categorized">
            (manual)
          </span>
        )}

        {/* Rule tooltip on hover - rendered via portal to escape stacking context */}
        {showTooltip && matchedRule && !transaction.isManualOverride && typeof document !== 'undefined' && createPortal(
          <div
            className="fixed z-50 whitespace-nowrap rounded-md border bg-popover px-3 py-2 text-xs shadow-md"
            style={{
              top: tooltipPosition.top,
              left: tooltipPosition.left,
            }}
          >
            <div className="font-medium">Matched Rule:</div>
            <div className="text-muted-foreground">{matchedRule.name}</div>
          </div>,
          document.body
        )}
      </div>

      {/* Amount */}
      <div
        className={`text-right font-mono ${
          isIncome ? 'text-green-600' : 'text-red-600'
        }`}
      >
        {isIncome ? '+' : '-'}{formatCurrency(transaction.amount)}
      </div>
    </div>
  )
}
