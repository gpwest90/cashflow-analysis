'use client'

import { useState, useMemo } from 'react'
import { Search, CheckCircle, XCircle } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { useRules } from '@/hooks/useRules'
import { useCategories } from '@/hooks/useCategories'
import { CategorizationEngine } from '@/lib/categorization/engine'
import type { Transaction } from '@/types'

export function RuleTester() {
  const [testDescription, setTestDescription] = useState('')
  const [testAmount, setTestAmount] = useState<string>('')
  const { rules, isHydrated } = useRules()
  const { getCategoryById } = useCategories()

  // Create a mock transaction for testing
  const mockTransaction = useMemo((): Transaction | null => {
    if (!testDescription.trim() && !testAmount) return null

    return {
      id: 'test-transaction',
      date: new Date(),
      description: testDescription,
      amount: testAmount ? parseFloat(testAmount) : 0,
      originalRow: {},
    }
  }, [testDescription, testAmount])

  // Run the categorization engine on the mock transaction
  const matchResult = useMemo(() => {
    if (!mockTransaction) return null
    if (!isHydrated) return null

    const engine = new CategorizationEngine(rules)
    return engine.categorize(mockTransaction)
  }, [mockTransaction, rules, isHydrated])

  // Get category details
  const matchedCategory = matchResult?.categoryId
    ? getCategoryById(matchResult.categoryId)
    : null
  const matchedSubcategory = matchResult?.subcategoryId
    ? getCategoryById(matchResult.subcategoryId)
    : null

  const hasInput = testDescription.trim() || testAmount

  return (
    <div className="space-y-4">
      <div className="space-y-3">
        {/* Description Input */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={testDescription}
            onChange={e => setTestDescription(e.target.value)}
            placeholder="Enter a transaction description to test..."
            className="pl-9"
          />
        </div>

        {/* Amount Input (optional) */}
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Amount:</span>
          <Input
            type="number"
            value={testAmount}
            onChange={e => setTestAmount(e.target.value)}
            placeholder="0.00"
            className="w-32"
          />
          <span className="text-xs text-muted-foreground">(optional, for amount-based rules)</span>
        </div>
      </div>

      {/* Results */}
      {hasInput && (
        <div className="rounded-lg border p-4">
          {matchResult ? (
            <div className="flex items-start gap-3">
              <CheckCircle className="mt-0.5 h-5 w-5 shrink-0 text-green-600" />
              <div className="space-y-1">
                <div className="font-medium text-green-600">Match Found</div>
                <div className="text-sm">
                  <span className="text-muted-foreground">Rule:</span>{' '}
                  <span className="font-mono">{matchResult.ruleName}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-muted-foreground">Category:</span>
                  {matchedCategory?.color && (
                    <span
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: matchedCategory.color }}
                    />
                  )}
                  <span className="font-medium">
                    {matchedCategory?.name || 'Unknown'}
                    {matchedSubcategory && ` → ${matchedSubcategory.name}`}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-start gap-3">
              <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
              <div className="space-y-1">
                <div className="font-medium text-amber-600">No Match</div>
                <p className="text-sm text-muted-foreground">
                  No rules matched this transaction. It would remain uncategorized.
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {!hasInput && (
        <p className="text-center text-sm text-muted-foreground">
          Enter a description above to test which rule would match
        </p>
      )}
    </div>
  )
}
