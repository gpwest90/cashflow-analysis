'use client'

import { useState, useMemo, useRef, useEffect, useCallback } from 'react'
import { createPortal } from 'react-dom'
import { ChevronDown, Search, X, Check, AlertCircle } from 'lucide-react'
import type { Category } from '@/types'
import { getStorageItem, setStorageItem, STORAGE_KEYS } from '@/lib/storage/local'

const MAX_RECENT = 5

interface CategoryPickerProps {
  categories: Category[]
  selectedCategoryId: string | null
  selectedSubcategoryId?: string | null
  onSelect: (categoryId: string | null, subcategoryId?: string | null) => void
  getCategoryById?: (id: string) => Category | undefined
  disabled?: boolean
  forceOpen?: boolean
  onClose?: () => void
}

interface CategoryOption {
  id: string
  name: string
  parentId: string | null
  color?: string
  isSubcategory: boolean
  parentName?: string
}

export function CategoryPicker({
  categories,
  selectedCategoryId,
  selectedSubcategoryId,
  onSelect,
  getCategoryById,
  disabled = false,
  forceOpen = false,
  onClose,
}: CategoryPickerProps) {
  const [isOpen, setIsOpen] = useState(forceOpen)
  const [search, setSearch] = useState('')
  const [recentCategoryIds, setRecentCategoryIds] = useState<string[]>([])
  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0 })
  const containerRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)

  // Load recently used categories on mount
  useEffect(() => {
    const recent = getStorageItem<string[]>(STORAGE_KEYS.recentlyUsedCategories, [])
    setRecentCategoryIds(recent)
  }, [])

  // Sync with forceOpen prop
  useEffect(() => {
    setIsOpen(forceOpen)
  }, [forceOpen])

  // Update dropdown position when opening or scrolling
  useEffect(() => {
    if (!isOpen) return

    const updatePosition = () => {
      if (triggerRef.current) {
        const rect = triggerRef.current.getBoundingClientRect()
        setDropdownPosition({
          top: rect.bottom + 4,
          left: rect.left,
        })
      }
    }

    updatePosition()

    // Update position on scroll (in case the list scrolls)
    window.addEventListener('scroll', updatePosition, true)
    return () => window.removeEventListener('scroll', updatePosition, true)
  }, [isOpen])

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node
      const clickedInContainer = containerRef.current?.contains(target)
      const clickedInDropdown = dropdownRef.current?.contains(target)

      if (!clickedInContainer && !clickedInDropdown) {
        setIsOpen(false)
        setSearch('')
        onClose?.()
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [onClose])

  // Focus search input when dropdown opens
  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      searchInputRef.current.focus()
    }
  }, [isOpen])

  // Build category options list
  const categoryOptions = useMemo((): CategoryOption[] => {
    const options: CategoryOption[] = []

    // Get top-level categories
    const topLevel = categories.filter(c => c.parentId === null)

    topLevel.forEach(parent => {
      // Add parent category
      options.push({
        id: parent.id,
        name: parent.name,
        parentId: null,
        color: parent.color,
        isSubcategory: false,
      })

      // Add subcategories
      const subs = categories.filter(c => c.parentId === parent.id)
      subs.forEach(sub => {
        options.push({
          id: sub.id,
          name: sub.name,
          parentId: sub.parentId,
          color: parent.color, // Inherit parent color
          isSubcategory: true,
          parentName: parent.name,
        })
      })
    })

    return options
  }, [categories])

  // Get recently used categories that still exist
  const recentCategories = useMemo(() => {
    return recentCategoryIds
      .map(id => categoryOptions.find(opt => opt.id === id))
      .filter((opt): opt is CategoryOption => opt !== undefined)
      .slice(0, MAX_RECENT)
  }, [recentCategoryIds, categoryOptions])

  // Filter options by search
  const filteredOptions = useMemo(() => {
    if (!search.trim()) {
      return categoryOptions
    }

    const lowerSearch = search.toLowerCase()
    return categoryOptions.filter(opt => {
      const matchesName = opt.name.toLowerCase().includes(lowerSearch)
      const matchesParent = opt.parentName?.toLowerCase().includes(lowerSearch)
      return matchesName || matchesParent
    })
  }, [categoryOptions, search])

  // Get currently selected display info
  const selectedDisplay = useMemo(() => {
    if (!selectedCategoryId) {
      return { name: 'Uncategorized', color: undefined }
    }

    // Prefer subcategory if selected
    const displayId = selectedSubcategoryId || selectedCategoryId
    const option = categoryOptions.find(opt => opt.id === displayId)

    if (option) {
      return { name: option.name, color: option.color }
    }

    // Fallback to getCategoryById
    const category = getCategoryById?.(displayId)
    if (category) {
      const parent = category.parentId ? getCategoryById?.(category.parentId) : null
      return { name: category.name, color: parent?.color || category.color }
    }

    return { name: 'Unknown', color: undefined }
  }, [selectedCategoryId, selectedSubcategoryId, categoryOptions, getCategoryById])

  // Handle category selection
  const handleSelect = useCallback((option: CategoryOption | null) => {
    if (option === null) {
      // Selected "Uncategorized"
      onSelect(null, null)
    } else if (option.isSubcategory && option.parentId) {
      // Selected a subcategory
      onSelect(option.parentId, option.id)

      // Update recently used (store subcategory ID)
      updateRecentlyUsed(option.id)
    } else {
      // Selected a top-level category
      onSelect(option.id, null)

      // Update recently used
      updateRecentlyUsed(option.id)
    }

    setIsOpen(false)
    setSearch('')
    onClose?.()
  }, [onSelect, onClose])

  const updateRecentlyUsed = (categoryId: string) => {
    setRecentCategoryIds(prev => {
      // Remove if already exists, then add to front
      const filtered = prev.filter(id => id !== categoryId)
      const updated = [categoryId, ...filtered].slice(0, MAX_RECENT)
      setStorageItem(STORAGE_KEYS.recentlyUsedCategories, updated)
      return updated
    })
  }

  return (
    <div ref={containerRef} className="relative">
      {/* Trigger button */}
      <button
        ref={triggerRef}
        type="button"
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
        className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition-colors hover:opacity-80 ${
          disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'
        }`}
        style={{
          backgroundColor: selectedDisplay.color ? `${selectedDisplay.color}20` : '#fef3c7',
          color: selectedDisplay.color || '#d97706',
        }}
      >
        {!selectedCategoryId && <AlertCircle className="h-3 w-3" />}
        {selectedDisplay.color && (
          <span
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: selectedDisplay.color }}
          />
        )}
        <span className="max-w-[100px] truncate">{selectedDisplay.name}</span>
        <ChevronDown className="h-3 w-3" />
      </button>

      {/* Dropdown - rendered in portal to escape overflow containers */}
      {isOpen && typeof document !== 'undefined' && createPortal(
        <div
          ref={dropdownRef}
          className="fixed z-[9999] w-64 rounded-lg border bg-popover shadow-lg"
          style={{
            top: dropdownPosition.top,
            left: dropdownPosition.left,
          }}
        >
          {/* Search input */}
          <div className="border-b p-2">
            <div className="relative">
              <Search className="absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                ref={searchInputRef}
                type="text"
                placeholder="Search categories..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full rounded-md border bg-background py-1.5 pl-8 pr-8 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
              {search && (
                <button
                  onClick={() => setSearch('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          {/* Options list */}
          <div className="max-h-64 overflow-y-auto p-1">
            {/* Uncategorized option */}
            <button
              onClick={() => handleSelect(null)}
              className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm hover:bg-muted ${
                selectedCategoryId === null ? 'bg-muted' : ''
              }`}
            >
              <AlertCircle className="h-4 w-4 text-amber-600" />
              <span>Uncategorized</span>
              {selectedCategoryId === null && (
                <Check className="ml-auto h-4 w-4 text-primary" />
              )}
            </button>

            {/* Recently used section */}
            {!search && recentCategories.length > 0 && (
              <>
                <div className="px-2 py-1.5 text-xs font-medium text-muted-foreground">
                  Recently Used
                </div>
                {recentCategories.map(option => (
                  <CategoryOption
                    key={`recent-${option.id}`}
                    option={option}
                    isSelected={
                      (option.isSubcategory ? selectedSubcategoryId : selectedCategoryId) === option.id
                    }
                    onSelect={handleSelect}
                  />
                ))}
                <div className="my-1 border-t" />
              </>
            )}

            {/* All categories section */}
            {!search && <div className="px-2 py-1.5 text-xs font-medium text-muted-foreground">
              All Categories
            </div>}

            {filteredOptions.length === 0 ? (
              <div className="px-2 py-4 text-center text-sm text-muted-foreground">
                No categories found
              </div>
            ) : (
              filteredOptions.map(option => (
                <CategoryOption
                  key={option.id}
                  option={option}
                  isSelected={
                    (option.isSubcategory ? selectedSubcategoryId : selectedCategoryId) === option.id
                  }
                  onSelect={handleSelect}
                />
              ))
            )}
          </div>
        </div>,
        document.body
      )}
    </div>
  )
}

interface CategoryOptionProps {
  option: CategoryOption
  isSelected: boolean
  onSelect: (option: CategoryOption) => void
}

function CategoryOption({ option, isSelected, onSelect }: CategoryOptionProps) {
  return (
    <button
      onClick={() => onSelect(option)}
      className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm hover:bg-muted ${
        isSelected ? 'bg-muted' : ''
      } ${option.isSubcategory ? 'pl-6' : ''}`}
    >
      <span
        className="h-3 w-3 rounded-full flex-shrink-0"
        style={{ backgroundColor: option.color || '#6b7280' }}
      />
      <span className="flex-1 truncate">
        {option.name}
        {option.isSubcategory && option.parentName && (
          <span className="ml-1 text-xs text-muted-foreground">
            ({option.parentName})
          </span>
        )}
      </span>
      {isSelected && <Check className="h-4 w-4 text-primary flex-shrink-0" />}
    </button>
  )
}
