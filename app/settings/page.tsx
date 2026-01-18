'use client'

import { useState } from 'react'
import { Settings, Tags, Scroll, RotateCcw, FlaskConical, RefreshCw } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { CategoryList } from '@/components/categories/CategoryList'
import { CategoryForm } from '@/components/categories/CategoryForm'
import { RuleList } from '@/components/rules/RuleList'
import { RuleForm } from '@/components/rules/RuleForm'
import { RuleTester } from '@/components/rules/RuleTester'
import { useCategories } from '@/hooks/useCategories'
import { useRules } from '@/hooks/useRules'
import { useTransactions } from '@/hooks/useTransactions'
import type { Category, Rule } from '@/types'

export default function SettingsPage() {
  const { resetToDefaults: resetCategories, getSubcategories, deleteCategory } = useCategories()
  const { resetToDefaults: resetRules, deleteRule } = useRules()
  const { recategorizeAll, stats, hasTransactions } = useTransactions()

  // Category form state
  const [categoryFormOpen, setCategoryFormOpen] = useState(false)
  const [categoryFormMode, setCategoryFormMode] = useState<'add' | 'edit'>('add')
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null)
  const [selectedParentId, setSelectedParentId] = useState<string | null>(null)

  // Rule form state
  const [ruleFormOpen, setRuleFormOpen] = useState(false)
  const [ruleFormMode, setRuleFormMode] = useState<'add' | 'edit'>('add')
  const [selectedRule, setSelectedRule] = useState<Rule | null>(null)

  // Delete confirmation state
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [categoryToDelete, setCategoryToDelete] = useState<Category | null>(null)
  const [ruleToDelete, setRuleToDelete] = useState<Rule | null>(null)

  // Reset confirmation state
  const [resetDialogOpen, setResetDialogOpen] = useState(false)
  const [resetRulesDialogOpen, setResetRulesDialogOpen] = useState(false)
  const [recategorizeDialogOpen, setRecategorizeDialogOpen] = useState(false)

  const handleAddCategory = (parentId: string | null) => {
    setSelectedCategory(null)
    setSelectedParentId(parentId)
    setCategoryFormMode('add')
    setCategoryFormOpen(true)
  }

  const handleEditCategory = (category: Category) => {
    setSelectedCategory(category)
    setSelectedParentId(category.parentId)
    setCategoryFormMode('edit')
    setCategoryFormOpen(true)
  }

  const handleDeleteCategory = (category: Category) => {
    setCategoryToDelete(category)
    setRuleToDelete(null)
    setDeleteDialogOpen(true)
  }

  // Rule handlers
  const handleAddRule = () => {
    setSelectedRule(null)
    setRuleFormMode('add')
    setRuleFormOpen(true)
  }

  const handleEditRule = (rule: Rule) => {
    setSelectedRule(rule)
    setRuleFormMode('edit')
    setRuleFormOpen(true)
  }

  const handleDeleteRule = (rule: Rule) => {
    setRuleToDelete(rule)
    setCategoryToDelete(null)
    setDeleteDialogOpen(true)
  }

  const confirmDelete = () => {
    if (categoryToDelete) {
      deleteCategory(categoryToDelete.id)
      setCategoryToDelete(null)
      setDeleteDialogOpen(false)
    } else if (ruleToDelete) {
      deleteRule(ruleToDelete.id)
      setRuleToDelete(null)
      setDeleteDialogOpen(false)
    }
  }

  const handleResetCategories = () => {
    resetCategories()
    setResetDialogOpen(false)
  }

  const handleResetRules = () => {
    resetRules()
    setResetRulesDialogOpen(false)
  }

  const handleRecategorize = () => {
    recategorizeAll()
    setRecategorizeDialogOpen(false)
  }

  // Get subcategory count for delete warning
  const getSubcategoryCount = (category: Category) => {
    return getSubcategories(category.id).length
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="mt-2 text-muted-foreground">
          Manage categories and categorization rules
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Tags className="h-5 w-5" />
                  Categories
                </CardTitle>
                <CardDescription className="mt-1.5">
                  Manage spending categories and subcategories
                </CardDescription>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setResetDialogOpen(true)}
              >
                <RotateCcw className="mr-1 h-4 w-4" />
                Reset
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <CategoryList
              onAdd={handleAddCategory}
              onEdit={handleEditCategory}
              onDelete={handleDeleteCategory}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Scroll className="h-5 w-5" />
                  Rules
                </CardTitle>
                <CardDescription className="mt-1.5">
                  Configure auto-categorization rules
                </CardDescription>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setResetRulesDialogOpen(true)}
              >
                <RotateCcw className="mr-1 h-4 w-4" />
                Reset
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <RuleList
              onAdd={handleAddRule}
              onEdit={handleEditRule}
              onDelete={handleDeleteRule}
            />
          </CardContent>
        </Card>
      </div>

      {/* Rule Tester */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FlaskConical className="h-5 w-5" />
            Rule Tester
          </CardTitle>
          <CardDescription>
            Test which rule would match a transaction description
          </CardDescription>
        </CardHeader>
        <CardContent>
          <RuleTester />
        </CardContent>
      </Card>

      {/* Re-categorize Transactions */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <RefreshCw className="h-5 w-5" />
            Re-categorize Transactions
          </CardTitle>
          <CardDescription>
            Apply current rules to all existing transactions
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              After modifying rules, you can re-run categorization on all your transactions.
              Manual category overrides will be preserved.
            </p>
            {hasTransactions ? (
              <div className="flex items-center justify-between rounded-lg border p-4">
                <div className="space-y-1">
                  <p className="text-sm font-medium">
                    {stats.total} transactions loaded
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {stats.categorized} categorized, {stats.uncategorized} uncategorized
                  </p>
                </div>
                <Button onClick={() => setRecategorizeDialogOpen(true)}>
                  <RefreshCw className="mr-2 h-4 w-4" />
                  Re-categorize
                </Button>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground italic">
                No transactions loaded. Upload a CSV to get started.
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Data Management
          </CardTitle>
          <CardDescription>
            Clear data and reset settings
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            All your data is stored locally in your browser. Clearing browser data
            will remove all transactions and custom settings.
          </p>
        </CardContent>
      </Card>

      {/* Category Form Dialog */}
      <CategoryForm
        open={categoryFormOpen}
        onOpenChange={setCategoryFormOpen}
        category={selectedCategory}
        parentId={selectedParentId}
        mode={categoryFormMode}
      />

      {/* Rule Form Dialog */}
      <RuleForm
        open={ruleFormOpen}
        onOpenChange={setRuleFormOpen}
        rule={selectedRule}
        mode={ruleFormMode}
      />

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>
              {categoryToDelete ? 'Delete Category' : 'Delete Rule'}
            </DialogTitle>
            <DialogDescription>
              {categoryToDelete ? (
                <>
                  Are you sure you want to delete &quot;{categoryToDelete.name}&quot;?
                  {getSubcategoryCount(categoryToDelete) > 0 && (
                    <span className="mt-2 block text-destructive">
                      This will also delete {getSubcategoryCount(categoryToDelete)} subcategories.
                    </span>
                  )}
                </>
              ) : ruleToDelete ? (
                <>
                  Are you sure you want to delete the rule &quot;{ruleToDelete.name}&quot;?
                </>
              ) : null}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={confirmDelete}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reset Categories Confirmation Dialog */}
      <Dialog open={resetDialogOpen} onOpenChange={setResetDialogOpen}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Reset Categories</DialogTitle>
            <DialogDescription>
              Are you sure you want to reset all categories to defaults? This will
              remove any custom categories you&apos;ve created.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setResetDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleResetCategories}>
              Reset to Defaults
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reset Rules Confirmation Dialog */}
      <Dialog open={resetRulesDialogOpen} onOpenChange={setResetRulesDialogOpen}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Reset Rules</DialogTitle>
            <DialogDescription>
              Are you sure you want to reset all rules to defaults? This will
              remove any custom rules you&apos;ve created.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setResetRulesDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleResetRules}>
              Reset to Defaults
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Re-categorize Confirmation Dialog */}
      <Dialog open={recategorizeDialogOpen} onOpenChange={setRecategorizeDialogOpen}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Re-categorize Transactions</DialogTitle>
            <DialogDescription>
              This will apply your current rules to all {stats.total} transactions.
              Manual category overrides will be preserved.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRecategorizeDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleRecategorize}>
              <RefreshCw className="mr-2 h-4 w-4" />
              Re-categorize
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
