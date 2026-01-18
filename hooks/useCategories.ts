'use client'

import { useMemo, useCallback } from 'react'
import { useAppContext } from '@/contexts/AppContext'
import { DEFAULT_CATEGORIES } from '@/lib/categorization/defaults'
import type { Category } from '@/types'

export interface UseCategoriesReturn {
  // State
  categories: Category[]
  isHydrated: boolean

  // Derived data
  topLevelCategories: Category[]
  getSubcategories: (parentId: string) => Category[]
  getCategoryById: (id: string) => Category | undefined
  getCategoryWithParent: (id: string) => { category: Category; parent: Category | null } | undefined

  // Actions
  addCategory: (category: Omit<Category, 'id'>) => void
  updateCategory: (id: string, updates: Partial<Category>) => void
  deleteCategory: (id: string) => void
  setCategories: (categories: Category[]) => void
  resetToDefaults: () => void
}

export function useCategories(): UseCategoriesReturn {
  const {
    categories,
    addCategory: contextAddCategory,
    updateCategory: contextUpdateCategory,
    deleteCategory: contextDeleteCategory,
    setCategories,
    isHydrated,
  } = useAppContext()

  // Get top-level categories (no parent)
  const topLevelCategories = useMemo(() => {
    return categories.filter(cat => cat.parentId === null)
  }, [categories])

  // Get subcategories for a given parent
  const getSubcategories = useCallback(
    (parentId: string): Category[] => {
      return categories.filter(cat => cat.parentId === parentId)
    },
    [categories]
  )

  // Get a category by ID
  const getCategoryById = useCallback(
    (id: string): Category | undefined => {
      return categories.find(cat => cat.id === id)
    },
    [categories]
  )

  // Get a category with its parent
  const getCategoryWithParent = useCallback(
    (id: string): { category: Category; parent: Category | null } | undefined => {
      const category = categories.find(cat => cat.id === id)
      if (!category) return undefined

      const parent = category.parentId
        ? categories.find(cat => cat.id === category.parentId) ?? null
        : null

      return { category, parent }
    },
    [categories]
  )

  // Add a new category
  const addCategory = useCallback(
    (category: Omit<Category, 'id'>) => {
      contextAddCategory(category)
    },
    [contextAddCategory]
  )

  // Update an existing category
  const updateCategory = useCallback(
    (id: string, updates: Partial<Category>) => {
      contextUpdateCategory(id, updates)
    },
    [contextUpdateCategory]
  )

  // Delete a category (and optionally its subcategories)
  const deleteCategory = useCallback(
    (id: string) => {
      // Also delete subcategories
      const subcategories = categories.filter(cat => cat.parentId === id)
      subcategories.forEach(sub => contextDeleteCategory(sub.id))
      contextDeleteCategory(id)
    },
    [categories, contextDeleteCategory]
  )

  // Reset to default categories
  const resetToDefaults = useCallback(() => {
    setCategories(DEFAULT_CATEGORIES)
  }, [setCategories])

  return {
    categories,
    isHydrated,
    topLevelCategories,
    getSubcategories,
    getCategoryById,
    getCategoryWithParent,
    addCategory,
    updateCategory,
    deleteCategory,
    setCategories,
    resetToDefaults,
  }
}
