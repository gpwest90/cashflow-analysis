'use client'

import { TrendingUp, TrendingDown, Wallet } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface SummaryStatsProps {
  totalIncome: number
  totalExpenses: number
  netCashflow: number
  transactionCount?: number
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount)
}

export function SummaryStats({
  totalIncome,
  totalExpenses,
  netCashflow,
  transactionCount
}: SummaryStatsProps) {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {/* Income Card */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Total Income
          </CardTitle>
          <TrendingUp className="h-4 w-4 text-green-600" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-green-600">
            {formatCurrency(totalIncome)}
          </div>
          {transactionCount !== undefined && (
            <p className="text-xs text-muted-foreground mt-1">
              From deposits and credits
            </p>
          )}
        </CardContent>
      </Card>

      {/* Expenses Card */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Total Expenses
          </CardTitle>
          <TrendingDown className="h-4 w-4 text-red-600" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-red-600">
            {formatCurrency(totalExpenses)}
          </div>
          {transactionCount !== undefined && (
            <p className="text-xs text-muted-foreground mt-1">
              From purchases and debits
            </p>
          )}
        </CardContent>
      </Card>

      {/* Net Cashflow Card */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Net Cashflow
          </CardTitle>
          <Wallet className={`h-4 w-4 ${netCashflow >= 0 ? 'text-green-600' : 'text-red-600'}`} />
        </CardHeader>
        <CardContent>
          <div className={`text-2xl font-bold ${netCashflow >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {netCashflow >= 0 ? '+' : ''}{formatCurrency(netCashflow)}
          </div>
          {transactionCount !== undefined && (
            <p className="text-xs text-muted-foreground mt-1">
              {transactionCount} transaction{transactionCount !== 1 ? 's' : ''}
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
