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
import { useRules } from '@/hooks/useRules'
import { useCategories } from '@/hooks/useCategories'
import type { Rule, RuleCondition } from '@/types'

const OPERATORS = [
  { value: 'contains', label: 'Contains' },
  { value: 'starts_with', label: 'Starts with' },
  { value: 'equals', label: 'Equals' },
  { value: 'gt', label: 'Greater than' },
  { value: 'lt', label: 'Less than' },
] as const

const FIELDS = [
  { value: 'description', label: 'Description' },
  { value: 'amount', label: 'Amount' },
] as const

interface RuleFormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  rule?: Rule | null
  mode: 'add' | 'edit'
}

export function RuleForm({ open, onOpenChange, rule, mode }: RuleFormProps) {
  const { addRule, updateRule } = useRules()
  const { topLevelCategories, getSubcategories } = useCategories()

  // Form state
  const [name, setName] = useState('')
  const [field, setField] = useState<RuleCondition['field']>('description')
  const [operator, setOperator] = useState<RuleCondition['operator']>('contains')
  const [value, setValue] = useState('')
  const [caseSensitive, setCaseSensitive] = useState(false)
  const [categoryId, setCategoryId] = useState<string>('')
  const [subcategoryId, setSubcategoryId] = useState<string>('')
  const [priority, setPriority] = useState(50)

  // Reset form when dialog opens
  useEffect(() => {
    if (open) {
      if (mode === 'edit' && rule) {
        setName(rule.name)
        const condition = rule.conditions[0]
        if (condition) {
          setField(condition.field)
          setOperator(condition.operator)
          setValue(condition.value)
          setCaseSensitive(condition.caseSensitive ?? false)
        }
        setCategoryId(rule.categoryId)
        setSubcategoryId(rule.subcategoryId ?? '')
        setPriority(rule.priority)
      } else {
        setName('')
        setField('description')
        setOperator('contains')
        setValue('')
        setCaseSensitive(false)
        setCategoryId('')
        setSubcategoryId('')
        setPriority(50)
      }
    }
  }, [open, mode, rule])

  // Get subcategories for selected category
  const subcategories = categoryId ? getSubcategories(categoryId) : []

  // Clear subcategory when category changes
  useEffect(() => {
    if (subcategoryId) {
      const valid = subcategories.some(s => s.id === subcategoryId)
      if (!valid) {
        setSubcategoryId('')
      }
    }
  }, [categoryId, subcategories, subcategoryId])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!value.trim() || !categoryId) return

    const condition: RuleCondition = {
      field,
      operator,
      value: value.trim(),
      caseSensitive,
    }

    // Generate name from pattern if not provided
    const ruleName = name.trim() || `${operator} "${value.trim()}"`

    if (mode === 'edit' && rule) {
      updateRule(rule.id, {
        name: ruleName,
        conditions: [condition],
        categoryId,
        subcategoryId: subcategoryId || undefined,
        priority,
      })
    } else {
      addRule({
        name: ruleName,
        conditions: [condition],
        categoryId,
        subcategoryId: subcategoryId || undefined,
        priority,
        source: 'user',
        enabled: true,
      })
    }

    onOpenChange(false)
  }

  // Check if the selected operator is appropriate for the field
  const isNumericOperator = operator === 'gt' || operator === 'lt'
  const isAmountField = field === 'amount'

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>{mode === 'edit' ? 'Edit Rule' : 'Add Rule'}</DialogTitle>
            <DialogDescription>
              {mode === 'edit'
                ? 'Update the rule details below.'
                : 'Create a new rule to auto-categorize transactions.'}
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            {/* Rule Name (optional) */}
            <div className="grid gap-2">
              <label htmlFor="name" className="text-sm font-medium">
                Rule Name <span className="text-muted-foreground">(optional)</span>
              </label>
              <Input
                id="name"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="e.g., Starbucks Coffee"
              />
            </div>

            {/* Condition Builder */}
            <div className="grid gap-2">
              <label className="text-sm font-medium">Condition</label>
              <div className="flex gap-2">
                {/* Field Selector */}
                <Select value={field} onValueChange={val => setField(val as RuleCondition['field'])}>
                  <SelectTrigger className="w-[140px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {FIELDS.map(f => (
                      <SelectItem key={f.value} value={f.value}>
                        {f.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                {/* Operator Selector */}
                <Select
                  value={operator}
                  onValueChange={val => setOperator(val as RuleCondition['operator'])}
                >
                  <SelectTrigger className="w-[140px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {OPERATORS.filter(op => {
                      // Only show numeric operators for amount field
                      if (op.value === 'gt' || op.value === 'lt') {
                        return isAmountField
                      }
                      return true
                    }).map(op => (
                      <SelectItem key={op.value} value={op.value}>
                        {op.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                {/* Value Input */}
                <Input
                  value={value}
                  onChange={e => setValue(e.target.value)}
                  placeholder={isNumericOperator ? 'e.g., 100' : 'e.g., STARBUCKS'}
                  type={isNumericOperator ? 'number' : 'text'}
                  className="flex-1"
                />
              </div>
            </div>

            {/* Case Sensitive Toggle (for description field only) */}
            {!isAmountField && !isNumericOperator && (
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={caseSensitive}
                  onChange={e => setCaseSensitive(e.target.checked)}
                  className="h-4 w-4 rounded border-gray-300"
                />
                Case sensitive matching
              </label>
            )}

            {/* Category Selector */}
            <div className="grid gap-2">
              <label className="text-sm font-medium">Category</label>
              <Select value={categoryId} onValueChange={setCategoryId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a category" />
                </SelectTrigger>
                <SelectContent>
                  {topLevelCategories.map(cat => (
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

            {/* Subcategory Selector (if parent has subcategories) */}
            {subcategories.length > 0 && (
              <div className="grid gap-2">
                <label className="text-sm font-medium">
                  Subcategory <span className="text-muted-foreground">(optional)</span>
                </label>
                <Select value={subcategoryId || 'none'} onValueChange={val => setSubcategoryId(val === 'none' ? '' : val)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a subcategory" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">
                      <span className="text-muted-foreground">None</span>
                    </SelectItem>
                    {subcategories.map(sub => (
                      <SelectItem key={sub.id} value={sub.id}>
                        {sub.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Priority Slider */}
            <div className="grid gap-2">
              <label className="text-sm font-medium">
                Priority: {priority}
                <span className="ml-2 text-muted-foreground">
                  (higher = checked first)
                </span>
              </label>
              <input
                type="range"
                min="1"
                max="100"
                value={priority}
                onChange={e => setPriority(Number(e.target.value))}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Low</span>
                <span>High</span>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={!value.trim() || !categoryId}>
              {mode === 'edit' ? 'Save Changes' : 'Add Rule'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
