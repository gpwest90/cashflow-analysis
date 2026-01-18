'use client'

import { useMemo, useCallback } from 'react'
import { useAppContext } from '@/contexts/AppContext'
import { CategorizationEngine } from '@/lib/categorization/engine'
import type { CategorizedTransaction, Transaction } from '@/types'

export interface TransactionStats {
  total: number
  totalIncome: number
  totalExpenses: number
  netCashflow: number
  categorized: number
  uncategorized: number
}

export function useTransactions() {
  const {
    transactions,
    setTransactions,
    addTransactions,
    updateTransaction,
    deleteTransactions,
    clearTransactions,
    rules,
    isHydrated,
  } = useAppContext()

  // Convert plain Transactions to CategorizedTransactions and auto-categorize
  const importTransactions = useCallback((txs: Transaction[]) => {
    // Create engine with current rules and categorize all transactions
    const engine = new CategorizationEngine(rules)
    const categorizedTxs = engine.categorizeAll(txs)
    setTransactions(categorizedTxs)
  }, [rules, setTransactions])

  // Append new transactions with auto-categorization
  const appendTransactions = useCallback((txs: Transaction[]) => {
    // Create engine with current rules and categorize new transactions
    const engine = new CategorizationEngine(rules)
    const categorizedTxs = engine.categorizeAll(txs)
    addTransactions(categorizedTxs)
  }, [rules, addTransactions])

  // Re-categorize all transactions using current rules
  // Preserves manual overrides
  const recategorizeAll = useCallback(() => {
    if (transactions.length === 0) return

    const engine = new CategorizationEngine(rules)
    const recategorized = engine.recategorize(transactions)
    setTransactions(recategorized)
  }, [transactions, rules, setTransactions])

  // Categorize a single transaction
  const categorizeTransaction = (
    id: string,
    categoryId: string | null,
    subcategoryId?: string | null,
    isManual = true
  ) => {
    updateTransaction(id, {
      categoryId,
      subcategoryId: subcategoryId ?? null,
      isManualOverride: isManual,
      matchedRuleId: isManual ? null : undefined,
    })
  }

  // Bulk categorize multiple transactions
  const bulkCategorizeTransactions = useCallback(
    (ids: string[], categoryId: string | null, subcategoryId?: string | null) => {
      const idSet = new Set(ids)
      const updated = transactions.map(tx => {
        if (idSet.has(tx.id)) {
          return {
            ...tx,
            categoryId,
            subcategoryId: subcategoryId ?? null,
            isManualOverride: true,
            matchedRuleId: null,
          }
        }
        return tx
      })
      setTransactions(updated)
    },
    [transactions, setTransactions]
  )

  // Get transaction by ID
  const getTransaction = (id: string): CategorizedTransaction | undefined => {
    return transactions.find(tx => tx.id === id)
  }

  // Compute stats
  const stats: TransactionStats = useMemo(() => {
    const totalIncome = transactions
      .filter(tx => tx.amount > 0)
      .reduce((sum, tx) => sum + tx.amount, 0)

    const totalExpenses = Math.abs(
      transactions
        .filter(tx => tx.amount < 0)
        .reduce((sum, tx) => sum + tx.amount, 0)
    )

    const categorized = transactions.filter(tx => tx.categoryId !== null).length
    const uncategorized = transactions.filter(tx => tx.categoryId === null).length

    return {
      total: transactions.length,
      totalIncome,
      totalExpenses,
      netCashflow: totalIncome - totalExpenses,
      categorized,
      uncategorized,
    }
  }, [transactions])

  // Get uncategorized transactions
  const uncategorizedTransactions = useMemo(() => {
    return transactions.filter(tx => tx.categoryId === null)
  }, [transactions])

  // Check if there are any transactions
  const hasTransactions = transactions.length > 0

  return {
    transactions,
    setTransactions,
    importTransactions,
    appendTransactions,
    updateTransaction,
    deleteTransactions,
    categorizeTransaction,
    bulkCategorizeTransactions,
    recategorizeAll,
    clearTransactions,
    getTransaction,
    stats,
    uncategorizedTransactions,
    hasTransactions,
    isHydrated,
  }
}
