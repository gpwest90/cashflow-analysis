'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useCategories } from '@/hooks/useCategories'
import type { Category } from '@/types'

// Preset colors for categories
const COLOR_PRESETS = [
  '#22c55e', // green
  '#3b82f6', // blue
  '#f59e0b', // amber
  '#8b5cf6', // violet
  '#ec4899', // pink
  '#06b6d4', // cyan
  '#14b8a6', // teal
  '#64748b', // slate
  '#ef4444', // red
  '#f97316', // orange
]

interface CategoryFormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  category?: Category | null
  parentId?: string | null
  mode: 'add' | 'edit'
}

export function CategoryForm({
  open,
  onOpenChange,
  category,
  parentId,
  mode,
}: CategoryFormProps) {
  const { topLevelCategories, addCategory, updateCategory } = useCategories()

  const [name, setName] = useState('')
  const [selectedParentId, setSelectedParentId] = useState<string | null>(null)
  const [color, setColor] = useState<string>(COLOR_PRESETS[0])

  // Reset form when dialog opens
  useEffect(() => {
    if (open) {
      if (mode === 'edit' && category) {
        setName(category.name)
        setSelectedParentId(category.parentId)
        setColor(category.color || COLOR_PRESETS[0])
      } else {
        setName('')
        setSelectedParentId(parentId ?? null)
        setColor(COLOR_PRESETS[Math.floor(Math.random() * COLOR_PRESETS.length)])
      }
    }
  }, [open, mode, category, parentId])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!name.trim()) return

    if (mode === 'edit' && category) {
      updateCategory(category.id, {
        name: name.trim(),
        parentId: selectedParentId,
        color: selectedParentId ? undefined : color, // Only top-level categories have colors
      })
    } else {
      addCategory({
        name: name.trim(),
        parentId: selectedParentId,
        color: selectedParentId ? undefined : color,
      })
    }

    onOpenChange(false)
  }

  const isSubcategory = selectedParentId !== null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[400px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>
              {mode === 'edit' ? 'Edit Category' : 'Add Category'}
            </DialogTitle>
            <DialogDescription>
              {mode === 'edit'
                ? 'Update the category details below.'
                : 'Create a new category or subcategory.'}
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            {/* Name input */}
            <div className="grid gap-2">
              <label htmlFor="name" className="text-sm font-medium">
                Name
              </label>
              <Input
                id="name"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="e.g., Groceries"
                autoFocus
              />
            </div>

            {/* Parent category dropdown */}
            <div className="grid gap-2">
              <label htmlFor="parent" className="text-sm font-medium">
                Parent Category
              </label>
              <Select
                value={selectedParentId ?? 'none'}
                onValueChange={val => setSelectedParentId(val === 'none' ? null : val)}
              >
                <SelectTrigger id="parent">
                  <SelectValue placeholder="Select parent category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">
                    <span className="text-muted-foreground">None (Top-level)</span>
                  </SelectItem>
                  {topLevelCategories
                    .filter(cat => mode !== 'edit' || cat.id !== category?.id)
                    .map(cat => (
                      <SelectItem key={cat.id} value={cat.id}>
                        <span className="flex items-center gap-2">
                          {cat.color && (
                            <span
                              className="h-2.5 w-2.5 rounded-full"
                              style={{ backgroundColor: cat.color }}
                            />
                          )}
                          {cat.name}
                        </span>
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>

            {/* Color picker (only for top-level categories) */}
            {!isSubcategory && (
              <div className="grid gap-2">
                <label className="text-sm font-medium">Color</label>
                <div className="flex flex-wrap gap-2">
                  {COLOR_PRESETS.map(preset => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setColor(preset)}
                      className={`h-8 w-8 rounded-full border-2 transition-all ${
                        color === preset
                          ? 'border-foreground scale-110'
                          : 'border-transparent hover:border-muted-foreground/50'
                      }`}
                      style={{ backgroundColor: preset }}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={!name.trim()}>
              {mode === 'edit' ? 'Save Changes' : 'Add Category'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
