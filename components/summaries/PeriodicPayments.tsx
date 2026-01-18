'use client'

import { useState } from 'react'
import { format, parseISO } from 'date-fns'
import { Calendar, CreditCard, DollarSign, RepeatIcon, X, AlertCircle, ChevronDown, ChevronUp } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  type PeriodicPayment,
  getFrequencyLabel,
  getFrequencyColor,
  calculateRecurringTotals
} from '@/lib/summaries/periodic'
import { useCategories } from '@/hooks/useCategories'

interface PeriodicPaymentsProps {
  payments: PeriodicPayment[]
  onDismiss?: (paymentId: string) => void
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount)
}

function formatDate(date: Date): string {
  const d = date instanceof Date ? date : parseISO(String(date))
  return format(d, 'MMM d, yyyy')
}

interface PaymentRowProps {
  payment: PeriodicPayment
  onDismiss?: (paymentId: string) => void
  getCategoryName: (categoryId: string | null, subcategoryId: string | null) => string
  getCategoryColor: (categoryId: string | null) => string | null
}

function PaymentRow({ payment, onDismiss, getCategoryName, getCategoryColor }: PaymentRowProps) {
  const categoryName = getCategoryName(payment.categoryId, payment.subcategoryId)
  const categoryColor = getCategoryColor(payment.categoryId)

  return (
    <tr className="border-b hover:bg-muted/50 transition-colors group">
      <td className="py-3 px-4">
        <div className="flex flex-col gap-1">
          <span className="font-medium">{payment.merchant}</span>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: categoryColor || '#94a3b8' }}
            />
            <span>{categoryName}</span>
          </div>
        </div>
      </td>
      <td className="py-3 px-4">
        <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${getFrequencyColor(payment.frequency)}`}>
          {getFrequencyLabel(payment.frequency)}
        </span>
      </td>
      <td className="py-3 px-4 text-right">
        {formatCurrency(payment.averageAmount)}
      </td>
      <td className="py-3 px-4 text-right font-medium">
        {formatCurrency(payment.monthlyCost)}
      </td>
      <td className="py-3 px-4 text-right">
        {formatCurrency(payment.annualCost)}
      </td>
      <td className="py-3 px-4 text-right text-muted-foreground text-sm">
        {formatDate(payment.lastDate)}
      </td>
      <td className="py-3 px-4 text-right">
        {onDismiss && (
          <button
            onClick={() => onDismiss(payment.id)}
            className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-muted rounded"
            title="Dismiss this recurring payment"
            aria-label={`Dismiss ${payment.merchant}`}
          >
            <X className="h-4 w-4 text-muted-foreground hover:text-destructive" />
          </button>
        )}
      </td>
    </tr>
  )
}

export function PeriodicPayments({ payments, onDismiss }: PeriodicPaymentsProps) {
  const { getCategoryById } = useCategories()
  const [showAll, setShowAll] = useState(false)

  const totals = calculateRecurringTotals(payments)

  // Show only top 5 by default, or all if expanded
  const displayedPayments = showAll ? payments : payments.slice(0, 5)
  const hasMore = payments.length > 5

  const getCategoryName = (categoryId: string | null, subcategoryId: string | null): string => {
    if (!categoryId) return 'Uncategorized'

    const parent = getCategoryById(categoryId)
    const sub = subcategoryId ? getCategoryById(subcategoryId) : null

    if (sub && parent) {
      return `${parent.name} > ${sub.name}`
    }
    return parent?.name || 'Unknown'
  }

  const getCategoryColor = (categoryId: string | null): string | null => {
    if (!categoryId) return null
    const category = getCategoryById(categoryId)
    return category?.color || null
  }

  // Empty state
  if (payments.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <RepeatIcon className="h-5 w-5" />
            Recurring Payments
          </CardTitle>
          <CardDescription>
            Detected subscriptions and recurring expenses
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <AlertCircle className="h-10 w-10 text-muted-foreground/50 mb-4" />
            <p className="text-muted-foreground">
              No recurring payments detected
            </p>
            <p className="text-sm text-muted-foreground/75 mt-1">
              Recurring payments are detected when the same merchant appears at regular intervals (at least 3 occurrences).
            </p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <RepeatIcon className="h-5 w-5" />
              Recurring Payments
            </CardTitle>
            <CardDescription>
              {totals.paymentCount} detected subscription{totals.paymentCount !== 1 ? 's' : ''} and recurring expense{totals.paymentCount !== 1 ? 's' : ''}
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Summary Stats */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-lg border bg-muted/50 p-4">
            <div className="flex items-center gap-2 text-muted-foreground">
              <CreditCard className="h-4 w-4" />
              <span className="text-sm">Recurring Count</span>
            </div>
            <p className="mt-2 text-2xl font-bold">{totals.paymentCount}</p>
          </div>
          <div className="rounded-lg border bg-muted/50 p-4">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Calendar className="h-4 w-4" />
              <span className="text-sm">Monthly Total</span>
            </div>
            <p className="mt-2 text-2xl font-bold text-red-600">
              {formatCurrency(totals.monthlyTotal)}
            </p>
          </div>
          <div className="rounded-lg border bg-muted/50 p-4">
            <div className="flex items-center gap-2 text-muted-foreground">
              <DollarSign className="h-4 w-4" />
              <span className="text-sm">Annual Total</span>
            </div>
            <p className="mt-2 text-2xl font-bold text-red-600">
              {formatCurrency(totals.annualTotal)}
            </p>
          </div>
        </div>

        {/* Payments Table */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b text-sm text-muted-foreground">
                <th className="py-2 px-4 text-left font-medium">Merchant</th>
                <th className="py-2 px-4 text-left font-medium">Frequency</th>
                <th className="py-2 px-4 text-right font-medium">Amount</th>
                <th className="py-2 px-4 text-right font-medium">Monthly</th>
                <th className="py-2 px-4 text-right font-medium">Annual</th>
                <th className="py-2 px-4 text-right font-medium">Last Seen</th>
                <th className="py-2 px-4 w-10"></th>
              </tr>
            </thead>
            <tbody>
              {displayedPayments.map((payment) => (
                <PaymentRow
                  key={payment.id}
                  payment={payment}
                  onDismiss={onDismiss}
                  getCategoryName={getCategoryName}
                  getCategoryColor={getCategoryColor}
                />
              ))}
            </tbody>
          </table>
        </div>

        {/* Show More/Less Button */}
        {hasMore && (
          <div className="flex justify-center">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowAll(!showAll)}
              className="text-muted-foreground"
            >
              {showAll ? (
                <>
                  <ChevronUp className="h-4 w-4 mr-1" />
                  Show Less
                </>
              ) : (
                <>
                  <ChevronDown className="h-4 w-4 mr-1" />
                  Show All ({payments.length})
                </>
              )}
            </Button>
          </div>
        )}

        {/* Explanation text */}
        <p className="text-xs text-muted-foreground text-center">
          Recurring payments are automatically detected based on transaction patterns.
          Click the X to dismiss false positives.
        </p>
      </CardContent>
    </Card>
  )
}
