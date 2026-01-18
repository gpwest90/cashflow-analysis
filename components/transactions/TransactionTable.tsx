'use client'

import { format } from 'date-fns'
import { List, Trash2 } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import type { CategorizedTransaction } from '@/types'

interface TransactionTableProps {
  transactions: CategorizedTransaction[]
  onClearData: () => void
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(Math.abs(amount))
}

export function TransactionTable({ transactions, onClearData }: TransactionTableProps) {
  if (transactions.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <List className="h-5 w-5" />
            Transaction List
          </CardTitle>
          <CardDescription>
            Your imported transactions will appear here
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex h-64 items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/25 bg-muted/50">
            <div className="text-center">
              <List className="mx-auto h-10 w-10 text-muted-foreground/50" />
              <p className="mt-2 text-sm text-muted-foreground">
                No transactions yet
              </p>
              <p className="mt-1 text-xs text-muted-foreground/75">
                Upload a CSV file to get started
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  // Calculate totals
  const totalIncome = transactions
    .filter(tx => tx.amount > 0)
    .reduce((sum, tx) => sum + tx.amount, 0)
  const totalExpenses = Math.abs(
    transactions
      .filter(tx => tx.amount < 0)
      .reduce((sum, tx) => sum + tx.amount, 0)
  )

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <List className="h-5 w-5" />
              Transaction List
            </CardTitle>
            <CardDescription>
              {transactions.length} transaction{transactions.length !== 1 ? 's' : ''} imported
            </CardDescription>
          </div>
          <Button variant="destructive" size="sm" onClick={onClearData}>
            <Trash2 className="mr-2 h-4 w-4" />
            Clear Data
          </Button>
        </div>

        {/* Summary stats */}
        <div className="mt-4 flex gap-4 text-sm">
          <div className="rounded-md bg-green-500/10 px-3 py-1.5 text-green-600">
            Income: {formatCurrency(totalIncome)}
          </div>
          <div className="rounded-md bg-red-500/10 px-3 py-1.5 text-red-600">
            Expenses: {formatCurrency(totalExpenses)}
          </div>
          <div className={`rounded-md px-3 py-1.5 ${
            totalIncome - totalExpenses >= 0
              ? 'bg-green-500/10 text-green-600'
              : 'bg-red-500/10 text-red-600'
          }`}>
            Net: {totalIncome - totalExpenses >= 0 ? '+' : '-'}{formatCurrency(Math.abs(totalIncome - totalExpenses))}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[120px]">Date</TableHead>
              <TableHead>Description</TableHead>
              <TableHead className="w-[120px] text-right">Amount</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {transactions.map(tx => (
              <TableRow key={tx.id}>
                <TableCell className="font-mono text-sm">
                  {format(new Date(tx.date), 'MMM d, yyyy')}
                </TableCell>
                <TableCell className="max-w-[400px] truncate">
                  {tx.description}
                </TableCell>
                <TableCell className={`text-right font-mono ${
                  tx.amount >= 0 ? 'text-green-600' : 'text-red-600'
                }`}>
                  {tx.amount >= 0 ? '+' : '-'}{formatCurrency(tx.amount)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
