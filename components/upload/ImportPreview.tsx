"use client"

import { useMemo } from "react"
import { format } from "date-fns"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { AlertCircle, CheckCircle2 } from "lucide-react"
import type { Transaction } from "@/types"
import { cn } from "@/lib/utils"

interface ImportPreviewProps {
  transactions: Transaction[]
  errors: { row: number; message: string }[]
  onConfirm: () => void
  onBack: () => void
}

export function ImportPreview({ transactions, errors, onConfirm, onBack }: ImportPreviewProps) {
  // Get first 10 transactions for preview
  const previewTransactions = useMemo(() => transactions.slice(0, 10), [transactions])

  // Calculate summary stats
  const stats = useMemo(() => {
    const income = transactions.filter(t => t.amount > 0)
    const expenses = transactions.filter(t => t.amount < 0)

    return {
      total: transactions.length,
      income: {
        count: income.length,
        total: income.reduce((sum, t) => sum + t.amount, 0)
      },
      expenses: {
        count: expenses.length,
        total: expenses.reduce((sum, t) => sum + Math.abs(t.amount), 0)
      }
    }
  }, [transactions])

  // Format currency
  const formatAmount = (amount: number): string => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2
    }).format(Math.abs(amount))
  }

  // Format date
  const formatDate = (date: Date): string => {
    try {
      return format(date, 'MMM d, yyyy')
    } catch {
      return 'Invalid date'
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Preview Import</CardTitle>
        <CardDescription>
          Review your transactions before importing
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Summary Stats */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-lg bg-muted/50 p-4">
            <p className="text-sm text-muted-foreground">Total Transactions</p>
            <p className="text-2xl font-bold">{stats.total}</p>
          </div>
          <div className="rounded-lg bg-green-500/10 p-4">
            <p className="text-sm text-green-600 dark:text-green-400">Income</p>
            <p className="text-2xl font-bold text-green-600 dark:text-green-400">
              {formatAmount(stats.income.total)}
            </p>
            <p className="text-xs text-muted-foreground">{stats.income.count} transactions</p>
          </div>
          <div className="rounded-lg bg-red-500/10 p-4">
            <p className="text-sm text-red-600 dark:text-red-400">Expenses</p>
            <p className="text-2xl font-bold text-red-600 dark:text-red-400">
              {formatAmount(stats.expenses.total)}
            </p>
            <p className="text-xs text-muted-foreground">{stats.expenses.count} transactions</p>
          </div>
        </div>

        {/* Errors Warning */}
        {errors.length > 0 && (
          <div className="rounded-lg border border-yellow-500/50 bg-yellow-500/10 p-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-yellow-600 dark:text-yellow-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-yellow-600 dark:text-yellow-400">
                  {errors.length} row{errors.length !== 1 ? 's' : ''} could not be parsed
                </p>
                <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
                  {errors.slice(0, 5).map((error, index) => (
                    <li key={index}>
                      Row {error.row}: {error.message}
                    </li>
                  ))}
                  {errors.length > 5 && (
                    <li className="text-muted-foreground">
                      ...and {errors.length - 5} more
                    </li>
                  )}
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Success Message */}
        {errors.length === 0 && (
          <div className="rounded-lg border border-green-500/50 bg-green-500/10 p-4">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400" />
              <p className="font-medium text-green-600 dark:text-green-400">
                All {stats.total} transactions parsed successfully
              </p>
            </div>
          </div>
        )}

        {/* Preview Table */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Transaction Preview</label>
          <div className="overflow-x-auto rounded-lg border">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-3 py-2 text-left font-medium">Date</th>
                  <th className="px-3 py-2 text-left font-medium">Description</th>
                  <th className="px-3 py-2 text-right font-medium">Amount</th>
                </tr>
              </thead>
              <tbody>
                {previewTransactions.map((transaction) => (
                  <tr key={transaction.id} className="border-t">
                    <td className="px-3 py-2 whitespace-nowrap">
                      {formatDate(transaction.date)}
                    </td>
                    <td className="px-3 py-2 truncate max-w-[300px]">
                      {transaction.description}
                    </td>
                    <td className={cn(
                      "px-3 py-2 text-right font-mono whitespace-nowrap",
                      transaction.amount > 0
                        ? "text-green-600 dark:text-green-400"
                        : "text-red-600 dark:text-red-400"
                    )}>
                      {transaction.amount > 0 ? '+' : '-'}
                      {formatAmount(transaction.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-muted-foreground">
            Showing {previewTransactions.length} of {transactions.length} transactions
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end gap-3">
          <Button type="button" variant="outline" onClick={onBack}>
            Back
          </Button>
          <Button
            type="button"
            onClick={onConfirm}
            disabled={transactions.length === 0}
          >
            Import {transactions.length} Transactions
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
