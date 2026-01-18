'use client'

import { useState } from 'react'
import { ChevronRight, ChevronDown, AlertCircle } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import type { CategorySummary } from '@/lib/summaries/aggregator'

interface CategoryBreakdownProps {
  categories: CategorySummary[]
  uncategorized: { total: number; count: number }
  onCategoryClick?: (categoryId: string | null, subcategoryId?: string | null) => void
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount)
}

function formatPercent(percent: number): string {
  return `${percent.toFixed(1)}%`
}

interface CategoryRowProps {
  category: CategorySummary
  isExpanded: boolean
  onToggle: () => void
  onCategoryClick?: (categoryId: string | null, subcategoryId?: string | null) => void
}

function CategoryRow({ category, isExpanded, onToggle, onCategoryClick }: CategoryRowProps) {
  const hasSubcategories = category.subcategories.length > 0

  const handleClick = () => {
    if (onCategoryClick) {
      onCategoryClick(category.categoryId)
    }
  }

  return (
    <>
      {/* Parent category row */}
      <tr className="border-b hover:bg-muted/50 transition-colors">
        <td className="py-3 px-4">
          <div className="flex items-center gap-2">
            {hasSubcategories ? (
              <button
                onClick={onToggle}
                className="p-0.5 hover:bg-muted rounded"
                aria-label={isExpanded ? 'Collapse' : 'Expand'}
              >
                {isExpanded ? (
                  <ChevronDown className="h-4 w-4 text-muted-foreground" />
                ) : (
                  <ChevronRight className="h-4 w-4 text-muted-foreground" />
                )}
              </button>
            ) : (
              <span className="w-5" />
            )}
            <span
              className="h-3 w-3 rounded-full flex-shrink-0"
              style={{ backgroundColor: category.color || '#94a3b8' }}
            />
            <button
              onClick={handleClick}
              className="font-medium hover:text-primary hover:underline text-left"
            >
              {category.categoryName}
            </button>
          </div>
        </td>
        <td className="py-3 px-4 text-right font-medium">
          {formatCurrency(category.total)}
        </td>
        <td className="py-3 px-4 text-right text-muted-foreground">
          {formatPercent(category.percentage)}
        </td>
        <td className="py-3 px-4 text-right text-muted-foreground">
          {category.count}
        </td>
      </tr>

      {/* Subcategory rows */}
      {isExpanded && category.subcategories.map((sub) => (
        <tr key={sub.categoryId} className="border-b bg-muted/30 hover:bg-muted/50 transition-colors">
          <td className="py-2 px-4 pl-12">
            <button
              onClick={() => onCategoryClick?.(category.categoryId, sub.categoryId)}
              className="text-sm text-muted-foreground hover:text-primary hover:underline"
            >
              {sub.categoryName}
            </button>
          </td>
          <td className="py-2 px-4 text-right text-sm">
            {formatCurrency(sub.total)}
          </td>
          <td className="py-2 px-4 text-right text-sm text-muted-foreground">
            {formatPercent(sub.percentage)}
          </td>
          <td className="py-2 px-4 text-right text-sm text-muted-foreground">
            {sub.count}
          </td>
        </tr>
      ))}
    </>
  )
}

export function CategoryBreakdown({
  categories,
  uncategorized,
  onCategoryClick
}: CategoryBreakdownProps) {
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set())

  const toggleCategory = (categoryId: string) => {
    setExpandedCategories((prev) => {
      const next = new Set(prev)
      if (next.has(categoryId)) {
        next.delete(categoryId)
      } else {
        next.add(categoryId)
      }
      return next
    })
  }

  const expandAll = () => {
    const allIds = categories
      .filter((c) => c.subcategories.length > 0)
      .map((c) => c.categoryId!)
    setExpandedCategories(new Set(allIds))
  }

  const collapseAll = () => {
    setExpandedCategories(new Set())
  }

  const hasExpandableCategories = categories.some((c) => c.subcategories.length > 0)

  if (categories.length === 0 && uncategorized.count === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Spending by Category</CardTitle>
          <CardDescription>No expense data to display</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex h-32 items-center justify-center text-muted-foreground">
            Upload transactions to see your spending breakdown
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Spending by Category</CardTitle>
            <CardDescription>Breakdown of your expenses</CardDescription>
          </div>
          {hasExpandableCategories && (
            <div className="flex gap-2">
              <button
                onClick={expandAll}
                className="text-xs text-muted-foreground hover:text-primary"
              >
                Expand all
              </button>
              <span className="text-muted-foreground">|</span>
              <button
                onClick={collapseAll}
                className="text-xs text-muted-foreground hover:text-primary"
              >
                Collapse all
              </button>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b text-sm text-muted-foreground">
                <th className="py-2 px-4 text-left font-medium">Category</th>
                <th className="py-2 px-4 text-right font-medium">Amount</th>
                <th className="py-2 px-4 text-right font-medium">%</th>
                <th className="py-2 px-4 text-right font-medium">Count</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((category) => (
                <CategoryRow
                  key={category.categoryId}
                  category={category}
                  isExpanded={expandedCategories.has(category.categoryId!)}
                  onToggle={() => toggleCategory(category.categoryId!)}
                  onCategoryClick={onCategoryClick}
                />
              ))}

              {/* Uncategorized row */}
              {uncategorized.count > 0 && (
                <tr className="border-b bg-amber-50 dark:bg-amber-950/30 hover:bg-amber-100 dark:hover:bg-amber-950/50 transition-colors">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <span className="w-5" />
                      <AlertCircle className="h-4 w-4 text-amber-600" />
                      <button
                        onClick={() => onCategoryClick?.(null)}
                        className="font-medium text-amber-700 dark:text-amber-500 hover:underline"
                      >
                        Uncategorized
                      </button>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-right font-medium">
                    {formatCurrency(uncategorized.total)}
                  </td>
                  <td className="py-3 px-4 text-right text-muted-foreground">
                    —
                  </td>
                  <td className="py-3 px-4 text-right text-muted-foreground">
                    {uncategorized.count}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  )
}
