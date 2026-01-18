'use client'

import { useState, useRef, useEffect } from 'react'
import { Filter, ChevronDown, Check, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import type { Category } from '@/types'

export interface FilterState {
  dateStart: string
  dateEnd: string
  categories: string[]
  amountMin: string
  amountMax: string
  uncategorizedOnly: boolean
}

interface FilterPanelProps {
  filters: FilterState
  onChange: (filters: FilterState) => void
  categories: Category[]
  getCategoryById?: (id: string) => Category | undefined
}

export function FilterPanel({
  filters,
  onChange,
  categories,
  getCategoryById,
}: FilterPanelProps) {
  const [isExpanded, setIsExpanded] = useState(false)
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false)
  const categoryDropdownRef = useRef<HTMLDivElement>(null)

  // Close category dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        categoryDropdownRef.current &&
        !categoryDropdownRef.current.contains(event.target as Node)
      ) {
        setShowCategoryDropdown(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Get top-level categories
  const topLevelCategories = categories.filter((c) => c.parentId === null)

  // Get subcategories for a parent
  const getSubcategories = (parentId: string) =>
    categories.filter((c) => c.parentId === parentId)

  // Toggle category selection
  const toggleCategory = (categoryId: string) => {
    const newCategories = filters.categories.includes(categoryId)
      ? filters.categories.filter((id) => id !== categoryId)
      : [...filters.categories, categoryId]
    onChange({ ...filters, categories: newCategories })
  }

  // Clear all filters
  const clearFilters = () => {
    onChange({
      dateStart: '',
      dateEnd: '',
      categories: [],
      amountMin: '',
      amountMax: '',
      uncategorizedOnly: false,
    })
  }

  // Check if any filters are active
  const hasActiveFilters =
    filters.dateStart ||
    filters.dateEnd ||
    filters.categories.length > 0 ||
    filters.amountMin ||
    filters.amountMax ||
    filters.uncategorizedOnly

  // Get category name with parent
  const getCategoryLabel = (categoryId: string): string => {
    const category = getCategoryById?.(categoryId)
    if (!category) return categoryId
    if (category.parentId) {
      const parent = getCategoryById?.(category.parentId)
      if (parent) return `${parent.name} > ${category.name}`
    }
    return category.name
  }

  // Get category color
  const getCategoryColor = (categoryId: string): string | undefined => {
    const category = getCategoryById?.(categoryId)
    if (!category) return undefined
    if (category.color) return category.color
    if (category.parentId) {
      const parent = getCategoryById?.(category.parentId)
      return parent?.color
    }
    return undefined
  }

  return (
    <Card>
      <CardContent className="pt-4">
        <div className="flex items-center justify-between">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsExpanded(!isExpanded)}
            className="gap-2"
          >
            <Filter className="h-4 w-4" />
            Filters
            {hasActiveFilters && (
              <span className="rounded-full bg-primary px-2 py-0.5 text-xs text-primary-foreground">
                {[
                  filters.dateStart || filters.dateEnd ? 1 : 0,
                  filters.categories.length > 0 ? 1 : 0,
                  filters.amountMin || filters.amountMax ? 1 : 0,
                  filters.uncategorizedOnly ? 1 : 0,
                ].reduce((a, b) => a + b, 0)}
              </span>
            )}
            <ChevronDown
              className={`h-4 w-4 transition-transform ${
                isExpanded ? 'rotate-180' : ''
              }`}
            />
          </Button>

          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={clearFilters}
              className="text-muted-foreground"
            >
              <X className="mr-1 h-4 w-4" />
              Clear all
            </Button>
          )}
        </div>

        {isExpanded && (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {/* Date Range */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Date Range</label>
              <div className="flex gap-2">
                <Input
                  type="date"
                  value={filters.dateStart}
                  onChange={(e) =>
                    onChange({ ...filters, dateStart: e.target.value })
                  }
                  placeholder="Start"
                  className="text-sm"
                />
                <Input
                  type="date"
                  value={filters.dateEnd}
                  onChange={(e) =>
                    onChange({ ...filters, dateEnd: e.target.value })
                  }
                  placeholder="End"
                  className="text-sm"
                />
              </div>
            </div>

            {/* Category Multi-select */}
            <div className="space-y-2" ref={categoryDropdownRef}>
              <label className="text-sm font-medium">Categories</label>
              <div className="relative">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowCategoryDropdown(!showCategoryDropdown)}
                  className="w-full justify-between text-left font-normal"
                >
                  {filters.categories.length === 0 ? (
                    <span className="text-muted-foreground">
                      Select categories...
                    </span>
                  ) : (
                    <span className="truncate">
                      {filters.categories.length} selected
                    </span>
                  )}
                  <ChevronDown className="h-4 w-4 shrink-0 opacity-50" />
                </Button>

                {showCategoryDropdown && (
                  <div className="absolute top-full z-50 mt-1 max-h-60 w-full overflow-auto rounded-md border bg-popover p-1 shadow-md">
                    {topLevelCategories.map((parent) => {
                      const subcategories = getSubcategories(parent.id)
                      return (
                        <div key={parent.id}>
                          <button
                            type="button"
                            onClick={() => toggleCategory(parent.id)}
                            className="flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-sm hover:bg-accent"
                          >
                            <div
                              className="h-3 w-3 rounded-full"
                              style={{ backgroundColor: parent.color }}
                            />
                            <span className="flex-1 text-left font-medium">
                              {parent.name}
                            </span>
                            {filters.categories.includes(parent.id) && (
                              <Check className="h-4 w-4" />
                            )}
                          </button>
                          {subcategories.map((sub) => (
                            <button
                              key={sub.id}
                              type="button"
                              onClick={() => toggleCategory(sub.id)}
                              className="flex w-full items-center gap-2 rounded-sm px-2 py-1.5 pl-6 text-sm hover:bg-accent"
                            >
                              <span className="flex-1 text-left">{sub.name}</span>
                              {filters.categories.includes(sub.id) && (
                                <Check className="h-4 w-4" />
                              )}
                            </button>
                          ))}
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>

              {/* Selected categories chips */}
              {filters.categories.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {filters.categories.slice(0, 3).map((categoryId) => (
                    <span
                      key={categoryId}
                      className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs"
                      style={{
                        backgroundColor: getCategoryColor(categoryId)
                          ? `${getCategoryColor(categoryId)}20`
                          : undefined,
                        color: getCategoryColor(categoryId),
                      }}
                    >
                      {getCategoryLabel(categoryId)}
                      <button
                        type="button"
                        onClick={() => toggleCategory(categoryId)}
                        className="hover:opacity-70"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                  {filters.categories.length > 3 && (
                    <span className="text-xs text-muted-foreground">
                      +{filters.categories.length - 3} more
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Amount Range */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Amount Range</label>
              <div className="flex gap-2">
                <Input
                  type="number"
                  value={filters.amountMin}
                  onChange={(e) =>
                    onChange({ ...filters, amountMin: e.target.value })
                  }
                  placeholder="Min"
                  className="text-sm"
                />
                <Input
                  type="number"
                  value={filters.amountMax}
                  onChange={(e) =>
                    onChange({ ...filters, amountMax: e.target.value })
                  }
                  placeholder="Max"
                  className="text-sm"
                />
              </div>
            </div>

            {/* Uncategorized Only Toggle */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Options</label>
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={filters.uncategorizedOnly}
                  onChange={(e) =>
                    onChange({ ...filters, uncategorizedOnly: e.target.checked })
                  }
                  className="h-4 w-4 rounded border-gray-300"
                />
                <span className="text-sm">Show uncategorized only</span>
              </label>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export const defaultFilters: FilterState = {
  dateStart: '',
  dateEnd: '',
  categories: [],
  amountMin: '',
  amountMax: '',
  uncategorizedOnly: false,
}
