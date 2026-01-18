'use client'

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from 'react'
import type {
  CategorizedTransaction,
  Category,
  Rule,
  ColumnMapping,
} from '@/types'
import {
  getCategories,
  setCategories as persistCategories,
  getRules,
  setRules as persistRules,
  getColumnMapping,
  setColumnMapping as persistColumnMapping,
  clearAllData,
} from '@/lib/storage/local'
import {
  DEFAULT_CATEGORIES,
  DEFAULT_RULES,
} from '@/lib/categorization/defaults'

export interface AppContextValue {
  // Transactions (session only, not persisted)
  transactions: CategorizedTransaction[]
  setTransactions: (txs: CategorizedTransaction[]) => void
  addTransactions: (txs: CategorizedTransaction[]) => void
  updateTransaction: (id: string, updates: Partial<CategorizedTransaction>) => void
  deleteTransactions: (ids: string[]) => void
  clearTransactions: () => void

  // Categories (persisted to localStorage)
  categories: Category[]
  setCategories: (cats: Category[]) => void
  addCategory: (cat: Omit<Category, 'id'>) => void
  updateCategory: (id: string, updates: Partial<Category>) => void
  deleteCategory: (id: string) => void
  resetCategoriesToDefault: () => void

  // Rules (persisted to localStorage)
  rules: Rule[]
  setRules: (rules: Rule[]) => void
  addRule: (rule: Omit<Rule, 'id'>) => void
  updateRule: (id: string, updates: Partial<Rule>) => void
  deleteRule: (id: string) => void
  resetRulesToDefault: () => void

  // Column mapping (persisted to localStorage)
  columnMapping: ColumnMapping | null
  setColumnMapping: (mapping: ColumnMapping | null) => void

  // Global actions
  clearAllData: () => void

  // Loading state for hydration
  isHydrated: boolean
}

const AppContext = createContext<AppContextValue | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  // Transactions - session only, not persisted
  const [transactions, setTransactionsState] = useState<CategorizedTransaction[]>([])

  // Categories - loaded from localStorage on mount
  const [categories, setCategoriesState] = useState<Category[]>(DEFAULT_CATEGORIES)

  // Rules - loaded from localStorage on mount
  const [rules, setRulesState] = useState<Rule[]>(DEFAULT_RULES)

  // Column mapping - loaded from localStorage on mount
  const [columnMapping, setColumnMappingState] = useState<ColumnMapping | null>(null)

  // Hydration state to prevent SSR mismatches
  const [isHydrated, setIsHydrated] = useState(false)

  // Load persisted state from localStorage on mount
  useEffect(() => {
    setCategoriesState(getCategories(DEFAULT_CATEGORIES))
    setRulesState(getRules(DEFAULT_RULES))
    setColumnMappingState(getColumnMapping())
    setIsHydrated(true)
  }, [])

  // Transaction methods
  const setTransactions = useCallback((txs: CategorizedTransaction[]) => {
    setTransactionsState(txs)
  }, [])

  const addTransactions = useCallback((txs: CategorizedTransaction[]) => {
    setTransactionsState(prev => [...prev, ...txs])
  }, [])

  const updateTransaction = useCallback((id: string, updates: Partial<CategorizedTransaction>) => {
    setTransactionsState(prev =>
      prev.map(tx => (tx.id === id ? { ...tx, ...updates } : tx))
    )
  }, [])

  const deleteTransactions = useCallback((ids: string[]) => {
    const idSet = new Set(ids)
    setTransactionsState(prev => prev.filter(tx => !idSet.has(tx.id)))
  }, [])

  const clearTransactions = useCallback(() => {
    setTransactionsState([])
  }, [])

  // Category methods with persistence
  const setCategories = useCallback((cats: Category[]) => {
    setCategoriesState(cats)
    persistCategories(cats)
  }, [])

  const addCategory = useCallback((cat: Omit<Category, 'id'>) => {
    const newCategory: Category = {
      ...cat,
      id: crypto.randomUUID(),
    }
    setCategoriesState(prev => {
      const updated = [...prev, newCategory]
      persistCategories(updated)
      return updated
    })
  }, [])

  const updateCategory = useCallback((id: string, updates: Partial<Category>) => {
    setCategoriesState(prev => {
      const updated = prev.map(cat => (cat.id === id ? { ...cat, ...updates } : cat))
      persistCategories(updated)
      return updated
    })
  }, [])

  const deleteCategory = useCallback((id: string) => {
    setCategoriesState(prev => {
      const updated = prev.filter(cat => cat.id !== id)
      persistCategories(updated)
      return updated
    })
  }, [])

  const resetCategoriesToDefault = useCallback(() => {
    setCategoriesState(DEFAULT_CATEGORIES)
    persistCategories(DEFAULT_CATEGORIES)
  }, [])

  // Rule methods with persistence
  const setRules = useCallback((newRules: Rule[]) => {
    setRulesState(newRules)
    persistRules(newRules)
  }, [])

  const addRule = useCallback((rule: Omit<Rule, 'id'>) => {
    const newRule: Rule = {
      ...rule,
      id: crypto.randomUUID(),
    }
    setRulesState(prev => {
      const updated = [...prev, newRule]
      persistRules(updated)
      return updated
    })
  }, [])

  const updateRule = useCallback((id: string, updates: Partial<Rule>) => {
    setRulesState(prev => {
      const updated = prev.map(rule => (rule.id === id ? { ...rule, ...updates } : rule))
      persistRules(updated)
      return updated
    })
  }, [])

  const deleteRule = useCallback((id: string) => {
    setRulesState(prev => {
      const updated = prev.filter(rule => rule.id !== id)
      persistRules(updated)
      return updated
    })
  }, [])

  const resetRulesToDefault = useCallback(() => {
    setRulesState(DEFAULT_RULES)
    persistRules(DEFAULT_RULES)
  }, [])

  // Column mapping with persistence
  const setColumnMapping = useCallback((mapping: ColumnMapping | null) => {
    setColumnMappingState(mapping)
    persistColumnMapping(mapping)
  }, [])

  // Clear all data
  const handleClearAllData = useCallback(() => {
    setTransactionsState([])
    setCategoriesState(DEFAULT_CATEGORIES)
    setRulesState(DEFAULT_RULES)
    setColumnMappingState(null)
    clearAllData()
  }, [])

  const value: AppContextValue = {
    transactions,
    setTransactions,
    addTransactions,
    updateTransaction,
    deleteTransactions,
    clearTransactions,

    categories,
    setCategories,
    addCategory,
    updateCategory,
    deleteCategory,
    resetCategoriesToDefault,

    rules,
    setRules,
    addRule,
    updateRule,
    deleteRule,
    resetRulesToDefault,

    columnMapping,
    setColumnMapping,

    clearAllData: handleClearAllData,

    isHydrated,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useAppContext(): AppContextValue {
  const context = useContext(AppContext)
  if (!context) {
    throw new Error('useAppContext must be used within an AppProvider')
  }
  return context
}
