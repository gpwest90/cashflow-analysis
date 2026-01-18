'use client'

import { useState, useMemo, useEffect } from 'react'
import { Wand2, AlertCircle, Check } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { CategorizedTransaction, Category, Rule } from '@/types'
import {
  extractMerchantPattern,
  generateRule,
  countRuleMatches,
  suggestAlternativePatterns,
} from '@/lib/categorization/learning'

interface RulePreviewModalProps {
  isOpen: boolean
  onClose: () => void
  transaction: CategorizedTransaction
  categoryId: string
  subcategoryId?: string | null
  categories: Category[]
  transactions: CategorizedTransaction[]
  onConfirm: (rule: Omit<Rule, 'id'>) => void
  onSkip: () => void
  getCategoryById?: (id: string) => Category | undefined
}

export function RulePreviewModal({
  isOpen,
  onClose,
  transaction,
  categoryId,
  subcategoryId,
  categories,
  transactions,
  onConfirm,
  onSkip,
  getCategoryById,
}: RulePreviewModalProps) {
  // Extract initial pattern
  const initialPattern = useMemo(
    () => extractMerchantPattern(transaction.description),
    [transaction.description]
  )

  const [pattern, setPattern] = useState(initialPattern)

  // Reset pattern when transaction changes
  useEffect(() => {
    setPattern(initialPattern)
  }, [initialPattern])

  // Get alternative pattern suggestions
  const alternativePatterns = useMemo(
    () => suggestAlternativePatterns(transaction.description),
    [transaction.description]
  )

  // Generate the rule based on current pattern
  const rule = useMemo(() => {
    const baseRule = generateRule(transaction, categoryId, subcategoryId || undefined)
    // Update the pattern to use user's edited version
    return {
      ...baseRule,
      name: `Auto: ${pattern}`,
      conditions: [
        {
          field: 'description' as const,
          operator: 'contains' as const,
          value: pattern,
          caseSensitive: false,
        },
      ],
    }
  }, [transaction, categoryId, subcategoryId, pattern])

  // Count matching transactions
  const matchCounts = useMemo(() => {
    return countRuleMatches(transactions, rule, transaction.id)
  }, [transactions, rule, transaction.id])

  // Get category display info
  const categoryDisplay = useMemo(() => {
    const category = getCategoryById?.(categoryId)
    const subcategory = subcategoryId ? getCategoryById?.(subcategoryId) : null
    const parent = category?.parentId ? getCategoryById?.(category.parentId) : null

    return {
      name: subcategory?.name || category?.name || 'Unknown',
      color: parent?.color || category?.color || '#6b7280',
      fullName: subcategory
        ? `${category?.name} > ${subcategory.name}`
        : category?.name || 'Unknown',
    }
  }, [categoryId, subcategoryId, getCategoryById])

  const handleConfirm = () => {
    onConfirm(rule)
  }

  const handleSkip = () => {
    onSkip()
    onClose()
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Wand2 className="h-5 w-5 text-primary" />
            Create Rule for Similar Transactions?
          </DialogTitle>
          <DialogDescription>
            Would you like to automatically categorize similar transactions?
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 min-w-0">
          {/* Original transaction */}
          <div className="rounded-md border p-3 overflow-hidden">
            <div className="text-xs text-muted-foreground">Original Transaction</div>
            <div className="mt-1 font-medium break-words">{transaction.description}</div>
          </div>

          {/* Pattern input */}
          <div>
            <label className="text-sm font-medium">
              Match Pattern
            </label>
            <p className="mb-2 text-xs text-muted-foreground">
              Transactions containing this text will be matched
            </p>
            <Input
              value={pattern}
              onChange={(e) => setPattern(e.target.value)}
              placeholder="Enter pattern..."
              className="font-mono"
            />

            {/* Pattern suggestions */}
            {alternativePatterns.length > 1 && (
              <div className="mt-2 flex flex-wrap items-center gap-1">
                <span className="text-xs text-muted-foreground shrink-0">Try:</span>
                {alternativePatterns.map((p) => (
                  <button
                    key={p}
                    onClick={() => setPattern(p)}
                    className={`rounded px-2 py-0.5 text-xs transition-colors max-w-full truncate ${
                      p === pattern
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted hover:bg-muted/80'
                    }`}
                    title={p}
                  >
                    {p}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Category assignment */}
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Assign to:</span>
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium"
              style={{
                backgroundColor: `${categoryDisplay.color}20`,
                color: categoryDisplay.color,
              }}
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: categoryDisplay.color }}
              />
              {categoryDisplay.fullName}
            </span>
          </div>

          {/* Match statistics */}
          <div className="rounded-md border bg-muted/30 p-3">
            <div className="flex items-center gap-2">
              {matchCounts.total > 0 ? (
                <>
                  <Check className="h-4 w-4 text-green-600" />
                  <span className="text-sm">
                    <strong>{matchCounts.total}</strong> other transaction{matchCounts.total !== 1 ? 's' : ''} match this pattern
                  </span>
                </>
              ) : (
                <>
                  <AlertCircle className="h-4 w-4 text-amber-600" />
                  <span className="text-sm text-muted-foreground">
                    No other transactions match this pattern
                  </span>
                </>
              )}
            </div>
            {matchCounts.total > 0 && (
              <div className="mt-1 space-y-0.5 text-xs text-muted-foreground">
                {matchCounts.uncategorized > 0 && (
                  <div>
                    • {matchCounts.uncategorized} uncategorized will be auto-categorized
                  </div>
                )}
                {matchCounts.wouldChange > matchCounts.uncategorized && (
                  <div>
                    • {matchCounts.wouldChange - matchCounts.uncategorized} with different categories (manual overrides preserved)
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" onClick={handleSkip}>
            Skip
          </Button>
          <Button onClick={handleConfirm} disabled={!pattern.trim()}>
            <Wand2 className="mr-2 h-4 w-4" />
            Create Rule
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
