'use client'

import { useMemo, useCallback } from 'react'
import { useAppContext } from '@/contexts/AppContext'
import { DEFAULT_RULES } from '@/lib/categorization/defaults'
import type { Rule, RuleCondition } from '@/types'

export interface UseRulesReturn {
  // State
  rules: Rule[]
  isHydrated: boolean

  // Derived data
  enabledRules: Rule[]
  rulesBySource: (source: Rule['source']) => Rule[]
  getRuleById: (id: string) => Rule | undefined
  getRulesByCategory: (categoryId: string) => Rule[]

  // Actions
  addRule: (rule: Omit<Rule, 'id'>) => void
  updateRule: (id: string, updates: Partial<Rule>) => void
  deleteRule: (id: string) => void
  toggleRule: (id: string) => void
  reorderRules: (ruleIds: string[]) => void
  setRules: (rules: Rule[]) => void
  resetToDefaults: () => void

  // Rule creation helpers
  createSimpleRule: (
    name: string,
    pattern: string,
    categoryId: string,
    subcategoryId?: string
  ) => void
}

export function useRules(): UseRulesReturn {
  const {
    rules,
    addRule: contextAddRule,
    updateRule: contextUpdateRule,
    deleteRule: contextDeleteRule,
    setRules,
    isHydrated,
  } = useAppContext()

  // Get enabled rules sorted by priority
  const enabledRules = useMemo(() => {
    return rules
      .filter(rule => rule.enabled)
      .sort((a, b) => b.priority - a.priority)
  }, [rules])

  // Get rules by source
  const rulesBySource = useCallback(
    (source: Rule['source']): Rule[] => {
      return rules.filter(rule => rule.source === source)
    },
    [rules]
  )

  // Get a rule by ID
  const getRuleById = useCallback(
    (id: string): Rule | undefined => {
      return rules.find(rule => rule.id === id)
    },
    [rules]
  )

  // Get rules for a specific category
  const getRulesByCategory = useCallback(
    (categoryId: string): Rule[] => {
      return rules.filter(
        rule => rule.categoryId === categoryId || rule.subcategoryId === categoryId
      )
    },
    [rules]
  )

  // Add a new rule
  const addRule = useCallback(
    (rule: Omit<Rule, 'id'>) => {
      contextAddRule(rule)
    },
    [contextAddRule]
  )

  // Update an existing rule
  const updateRule = useCallback(
    (id: string, updates: Partial<Rule>) => {
      contextUpdateRule(id, updates)
    },
    [contextUpdateRule]
  )

  // Delete a rule
  const deleteRule = useCallback(
    (id: string) => {
      contextDeleteRule(id)
    },
    [contextDeleteRule]
  )

  // Toggle a rule's enabled state
  const toggleRule = useCallback(
    (id: string) => {
      const rule = rules.find(r => r.id === id)
      if (rule) {
        contextUpdateRule(id, { enabled: !rule.enabled })
      }
    },
    [rules, contextUpdateRule]
  )

  // Reorder rules by updating their priorities
  const reorderRules = useCallback(
    (ruleIds: string[]) => {
      const updatedRules = rules.map(rule => {
        const newIndex = ruleIds.indexOf(rule.id)
        if (newIndex !== -1) {
          // Higher index = lower priority (rules at top of list have higher priority)
          return { ...rule, priority: ruleIds.length - newIndex }
        }
        return rule
      })
      setRules(updatedRules)
    },
    [rules, setRules]
  )

  // Reset to default rules
  const resetToDefaults = useCallback(() => {
    setRules(DEFAULT_RULES)
  }, [setRules])

  // Helper to create a simple "contains" rule
  const createSimpleRule = useCallback(
    (
      name: string,
      pattern: string,
      categoryId: string,
      subcategoryId?: string
    ) => {
      const condition: RuleCondition = {
        field: 'description',
        operator: 'contains',
        value: pattern,
        caseSensitive: false,
      }

      const rule: Omit<Rule, 'id'> = {
        name,
        priority: 50,
        conditions: [condition],
        categoryId,
        subcategoryId,
        source: 'user',
        enabled: true,
      }

      contextAddRule(rule)
    },
    [contextAddRule]
  )

  return {
    rules,
    isHydrated,
    enabledRules,
    rulesBySource,
    getRuleById,
    getRulesByCategory,
    addRule,
    updateRule,
    deleteRule,
    toggleRule,
    reorderRules,
    setRules,
    resetToDefaults,
    createSimpleRule,
  }
}
