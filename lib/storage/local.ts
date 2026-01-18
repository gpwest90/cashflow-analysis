import type { Category, Rule, ColumnMapping } from '@/types'

// Storage keys
export const STORAGE_KEYS = {
  categories: 'cashflow-categories',
  rules: 'cashflow-rules',
  columnMapping: 'cashflow-column-mapping',
  recentlyUsedCategories: 'cashflow-recently-used-categories',
  dismissedPeriodicPayments: 'cashflow-dismissed-periodic-payments',
} as const

// Generic storage helpers
export function getStorageItem<T>(key: string, defaultValue: T): T {
  if (typeof window === 'undefined') {
    return defaultValue
  }

  try {
    const item = localStorage.getItem(key)
    if (item === null) {
      return defaultValue
    }
    return JSON.parse(item) as T
  } catch (error) {
    console.error(`Error reading from localStorage key "${key}":`, error)
    return defaultValue
  }
}

export function setStorageItem<T>(key: string, value: T): void {
  if (typeof window === 'undefined') {
    return
  }

  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch (error) {
    console.error(`Error writing to localStorage key "${key}":`, error)
  }
}

export function removeStorageItem(key: string): void {
  if (typeof window === 'undefined') {
    return
  }

  try {
    localStorage.removeItem(key)
  } catch (error) {
    console.error(`Error removing localStorage key "${key}":`, error)
  }
}

// Typed helpers for specific data types
export function getCategories(defaultValue: Category[]): Category[] {
  return getStorageItem(STORAGE_KEYS.categories, defaultValue)
}

export function setCategories(categories: Category[]): void {
  setStorageItem(STORAGE_KEYS.categories, categories)
}

export function getRules(defaultValue: Rule[]): Rule[] {
  return getStorageItem(STORAGE_KEYS.rules, defaultValue)
}

export function setRules(rules: Rule[]): void {
  setStorageItem(STORAGE_KEYS.rules, rules)
}

export function getColumnMapping(): ColumnMapping | null {
  return getStorageItem(STORAGE_KEYS.columnMapping, null)
}

export function setColumnMapping(mapping: ColumnMapping | null): void {
  if (mapping === null) {
    removeStorageItem(STORAGE_KEYS.columnMapping)
  } else {
    setStorageItem(STORAGE_KEYS.columnMapping, mapping)
  }
}

// Dismissed periodic payments helpers
export function getDismissedPeriodicPayments(): string[] {
  return getStorageItem(STORAGE_KEYS.dismissedPeriodicPayments, [])
}

export function addDismissedPeriodicPayment(merchantPattern: string): void {
  const current = getDismissedPeriodicPayments()
  if (!current.includes(merchantPattern)) {
    setStorageItem(STORAGE_KEYS.dismissedPeriodicPayments, [...current, merchantPattern])
  }
}

export function removeDismissedPeriodicPayment(merchantPattern: string): void {
  const current = getDismissedPeriodicPayments()
  setStorageItem(
    STORAGE_KEYS.dismissedPeriodicPayments,
    current.filter(p => p !== merchantPattern)
  )
}

export function clearDismissedPeriodicPayments(): void {
  removeStorageItem(STORAGE_KEYS.dismissedPeriodicPayments)
}

// Clear all app data
export function clearAllData(): void {
  Object.values(STORAGE_KEYS).forEach(removeStorageItem)
}

// Settings export/import types
export interface ExportedSettings {
  version: 1
  exportedAt: string
  categories: Category[]
  rules: Rule[]
}

// Export settings to JSON
export function exportSettings(categories: Category[], rules: Rule[]): ExportedSettings {
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    categories,
    rules,
  }
}

// Validate imported settings
export function validateImportedSettings(data: unknown): data is ExportedSettings {
  if (typeof data !== 'object' || data === null) {
    return false
  }

  const obj = data as Record<string, unknown>

  if (obj.version !== 1) {
    return false
  }

  if (!Array.isArray(obj.categories) || !Array.isArray(obj.rules)) {
    return false
  }

  // Basic validation of categories
  for (const cat of obj.categories) {
    if (typeof cat !== 'object' || cat === null) return false
    const c = cat as Record<string, unknown>
    if (typeof c.id !== 'string' || typeof c.name !== 'string') return false
  }

  // Basic validation of rules
  for (const rule of obj.rules) {
    if (typeof rule !== 'object' || rule === null) return false
    const r = rule as Record<string, unknown>
    if (typeof r.id !== 'string' || typeof r.name !== 'string') return false
    if (!Array.isArray(r.conditions)) return false
  }

  return true
}

// Download settings as JSON file
export function downloadSettings(categories: Category[], rules: Rule[]): void {
  const settings = exportSettings(categories, rules)
  const blob = new Blob([JSON.stringify(settings, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)

  const a = document.createElement('a')
  a.href = url
  a.download = `cashflow-settings-${new Date().toISOString().split('T')[0]}.json`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}
