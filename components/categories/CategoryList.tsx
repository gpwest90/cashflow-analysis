'use client'

import { useState } from 'react'
import { ChevronRight, ChevronDown, Pencil, Trash2, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useCategories } from '@/hooks/useCategories'
import type { Category } from '@/types'

interface CategoryListProps {
  onEdit: (category: Category) => void
  onAdd: (parentId: string | null) => void
  onDelete: (category: Category) => void
}

export function CategoryList({ onEdit, onAdd, onDelete }: CategoryListProps) {
  const { topLevelCategories, getSubcategories, isHydrated } = useCategories()
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set())

  const toggleExpand = (id: string) => {
    setExpandedIds(prev => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  if (!isHydrated) {
    return (
      <div className="flex h-48 items-center justify-center">
        <p className="text-sm text-muted-foreground">Loading categories...</p>
      </div>
    )
  }

  if (topLevelCategories.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-8">
        <p className="text-sm text-muted-foreground">No categories found</p>
        <Button variant="outline" size="sm" onClick={() => onAdd(null)}>
          <Plus className="mr-1 h-4 w-4" />
          Add Category
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-1">
      {topLevelCategories.map(category => (
        <CategoryItem
          key={category.id}
          category={category}
          level={0}
          isExpanded={expandedIds.has(category.id)}
          onToggle={() => toggleExpand(category.id)}
          getSubcategories={getSubcategories}
          onEdit={onEdit}
          onAdd={onAdd}
          onDelete={onDelete}
        />
      ))}
      <div className="pt-2">
        <Button variant="outline" size="sm" onClick={() => onAdd(null)}>
          <Plus className="mr-1 h-4 w-4" />
          Add Category
        </Button>
      </div>
    </div>
  )
}

interface CategoryItemProps {
  category: Category
  level: number
  isExpanded: boolean
  onToggle: () => void
  getSubcategories: (parentId: string) => Category[]
  onEdit: (category: Category) => void
  onAdd: (parentId: string | null) => void
  onDelete: (category: Category) => void
}

function CategoryItem({
  category,
  level,
  isExpanded,
  onToggle,
  getSubcategories,
  onEdit,
  onAdd,
  onDelete,
}: CategoryItemProps) {
  const subcategories = getSubcategories(category.id)
  const hasSubcategories = subcategories.length > 0

  return (
    <div>
      <div
        className="group flex items-center gap-2 rounded-md px-2 py-1.5 hover:bg-muted/50"
        style={{ paddingLeft: `${level * 20 + 8}px` }}
      >
        {/* Expand/Collapse button */}
        <button
          onClick={onToggle}
          className="flex h-5 w-5 items-center justify-center rounded hover:bg-muted"
          disabled={!hasSubcategories}
        >
          {hasSubcategories ? (
            isExpanded ? (
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            ) : (
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            )
          ) : (
            <span className="h-4 w-4" />
          )}
        </button>

        {/* Color indicator */}
        {category.color && (
          <span
            className="h-3 w-3 rounded-full"
            style={{ backgroundColor: category.color }}
          />
        )}

        {/* Category name */}
        <span className="flex-1 text-sm font-medium">{category.name}</span>

        {/* Actions */}
        <div className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
          {/* Add subcategory (only for top-level) */}
          {level === 0 && (
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={() => onAdd(category.id)}
              title="Add subcategory"
            >
              <Plus className="h-3.5 w-3.5" />
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={() => onEdit(category)}
            title="Edit category"
          >
            <Pencil className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 text-destructive hover:text-destructive"
            onClick={() => onDelete(category)}
            title="Delete category"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {/* Subcategories */}
      {hasSubcategories && isExpanded && (
        <div>
          {subcategories.map(sub => (
            <CategoryItem
              key={sub.id}
              category={sub}
              level={level + 1}
              isExpanded={false}
              onToggle={() => {}}
              getSubcategories={getSubcategories}
              onEdit={onEdit}
              onAdd={onAdd}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </div>
  )
}
