'use client'

import { Power, PowerOff, Pencil, Trash2, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useRules } from '@/hooks/useRules'
import { useCategories } from '@/hooks/useCategories'
import type { Rule } from '@/types'
import { cn } from '@/lib/utils'

interface RuleListProps {
  onEdit: (rule: Rule) => void
  onAdd: () => void
  onDelete: (rule: Rule) => void
}

export function RuleList({ onEdit, onAdd, onDelete }: RuleListProps) {
  const { rules, toggleRule, isHydrated } = useRules()
  const { getCategoryById } = useCategories()

  if (!isHydrated) {
    return (
      <div className="flex h-48 items-center justify-center">
        <p className="text-sm text-muted-foreground">Loading rules...</p>
      </div>
    )
  }

  if (rules.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-8">
        <p className="text-sm text-muted-foreground">No rules found</p>
        <Button variant="outline" size="sm" onClick={onAdd}>
          <Plus className="mr-1 h-4 w-4" />
          Add Rule
        </Button>
      </div>
    )
  }

  // Group rules by source for display
  const defaultRules = rules.filter(r => r.source === 'default')
  const userRules = rules.filter(r => r.source === 'user')
  const learnedRules = rules.filter(r => r.source === 'learned')

  return (
    <div className="space-y-4">
      {/* User Rules Section */}
      {userRules.length > 0 && (
        <RuleSection
          title="Custom Rules"
          rules={userRules}
          getCategoryById={getCategoryById}
          toggleRule={toggleRule}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      )}

      {/* Learned Rules Section */}
      {learnedRules.length > 0 && (
        <RuleSection
          title="Learned Rules"
          rules={learnedRules}
          getCategoryById={getCategoryById}
          toggleRule={toggleRule}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      )}

      {/* Default Rules Section */}
      {defaultRules.length > 0 && (
        <RuleSection
          title="Default Rules"
          rules={defaultRules}
          getCategoryById={getCategoryById}
          toggleRule={toggleRule}
          onEdit={onEdit}
          onDelete={onDelete}
          defaultExpanded={userRules.length === 0 && learnedRules.length === 0}
        />
      )}

      {/* Add Rule Button */}
      <div className="pt-2">
        <Button variant="outline" size="sm" onClick={onAdd}>
          <Plus className="mr-1 h-4 w-4" />
          Add Rule
        </Button>
      </div>
    </div>
  )
}

interface RuleSectionProps {
  title: string
  rules: Rule[]
  getCategoryById: (id: string) => { name: string; color?: string } | undefined
  toggleRule: (id: string) => void
  onEdit: (rule: Rule) => void
  onDelete: (rule: Rule) => void
  defaultExpanded?: boolean
}

function RuleSection({
  title,
  rules,
  getCategoryById,
  toggleRule,
  onEdit,
  onDelete,
  defaultExpanded = true,
}: RuleSectionProps) {
  return (
    <div className="space-y-2">
      <h4 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        {title} ({rules.length})
      </h4>
      <div className="space-y-1">
        {rules.slice(0, defaultExpanded ? undefined : 10).map(rule => (
          <RuleItem
            key={rule.id}
            rule={rule}
            getCategoryById={getCategoryById}
            toggleRule={toggleRule}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
        {!defaultExpanded && rules.length > 10 && (
          <p className="px-2 py-1 text-xs text-muted-foreground">
            +{rules.length - 10} more default rules
          </p>
        )}
      </div>
    </div>
  )
}

interface RuleItemProps {
  rule: Rule
  getCategoryById: (id: string) => { name: string; color?: string } | undefined
  toggleRule: (id: string) => void
  onEdit: (rule: Rule) => void
  onDelete: (rule: Rule) => void
}

function RuleItem({ rule, getCategoryById, toggleRule, onEdit, onDelete }: RuleItemProps) {
  const category = getCategoryById(rule.categoryId)
  const subcategory = rule.subcategoryId ? getCategoryById(rule.subcategoryId) : null

  // Get the first condition's value as the pattern display
  const pattern = rule.conditions.length > 0 ? rule.conditions[0].value : '(no pattern)'
  const operator = rule.conditions.length > 0 ? rule.conditions[0].operator : 'contains'

  // Format operator for display
  const operatorLabel = {
    contains: 'contains',
    starts_with: 'starts with',
    equals: 'equals',
    gt: '>',
    lt: '<',
  }[operator] || operator

  return (
    <div
      className={cn(
        'group flex items-center gap-2 rounded-md px-2 py-1.5 hover:bg-muted/50',
        !rule.enabled && 'opacity-50'
      )}
    >
      {/* Enable/Disable Toggle */}
      <button
        onClick={() => toggleRule(rule.id)}
        className="flex h-6 w-6 items-center justify-center rounded hover:bg-muted"
        title={rule.enabled ? 'Disable rule' : 'Enable rule'}
      >
        {rule.enabled ? (
          <Power className="h-3.5 w-3.5 text-green-600" />
        ) : (
          <PowerOff className="h-3.5 w-3.5 text-muted-foreground" />
        )}
      </button>

      {/* Rule Info */}
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        {/* Pattern */}
        <div className="flex items-center gap-1.5 text-sm">
          <span className="font-mono text-xs text-muted-foreground">{operatorLabel}</span>
          <span className="truncate font-medium">&quot;{pattern}&quot;</span>
        </div>

        {/* Category */}
        <div className="flex items-center gap-1.5">
          {category?.color && (
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: category.color }}
            />
          )}
          <span className="text-xs text-muted-foreground">
            {category?.name || 'Unknown'}
            {subcategory && ` → ${subcategory.name}`}
          </span>
        </div>
      </div>

      {/* Source Badge */}
      <SourceBadge source={rule.source} />

      {/* Actions */}
      <div className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7"
          onClick={() => onEdit(rule)}
          title="Edit rule"
        >
          <Pencil className="h-3.5 w-3.5" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 text-destructive hover:text-destructive"
          onClick={() => onDelete(rule)}
          title="Delete rule"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  )
}

function SourceBadge({ source }: { source: Rule['source'] }) {
  const config = {
    default: { label: 'Default', className: 'bg-slate-100 text-slate-700' },
    user: { label: 'Custom', className: 'bg-blue-100 text-blue-700' },
    learned: { label: 'Learned', className: 'bg-purple-100 text-purple-700' },
  }[source]

  return (
    <span className={cn('rounded px-1.5 py-0.5 text-xs font-medium', config.className)}>
      {config.label}
    </span>
  )
}
