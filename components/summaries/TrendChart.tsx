'use client'

import { useMemo } from 'react'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
  CartesianGrid
} from 'recharts'
import { format, parseISO } from 'date-fns'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { MonthlySummary } from '@/lib/summaries/aggregator'

interface TrendChartProps {
  monthlySummaries: MonthlySummary[]
  onMonthClick?: (month: string) => void
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount)
}

function formatCurrencyShort(amount: number): string {
  if (Math.abs(amount) >= 1000) {
    return `$${(amount / 1000).toFixed(1)}k`
  }
  return `$${amount.toFixed(0)}`
}

function formatMonth(month: string): string {
  try {
    const date = parseISO(`${month}-01`)
    return format(date, 'MMM yyyy')
  } catch {
    return month
  }
}

function formatMonthShort(month: string): string {
  try {
    const date = parseISO(`${month}-01`)
    return format(date, 'MMM')
  } catch {
    return month
  }
}

type ChartDataItem = {
  month: string
  monthLabel: string
  income: number
  expenses: number
  net: number
  [key: string]: string | number
}

interface CustomTooltipProps {
  active?: boolean
  payload?: Array<{
    dataKey: string
    value: number
    color: string
    name: string
  }>
  label?: string
}

function CustomTooltip({ active, payload, label }: CustomTooltipProps) {
  if (active && payload && payload.length > 0 && label) {
    return (
      <div className="rounded-lg border bg-background p-3 shadow-md">
        <div className="mb-2 font-medium">{formatMonth(label)}</div>
        <div className="space-y-1 text-sm">
          {payload.map((entry, index) => (
            <div key={index} className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <div
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: entry.color }}
                />
                <span className="text-muted-foreground">{entry.name}</span>
              </div>
              <span className="font-medium">{formatCurrency(entry.value)}</span>
            </div>
          ))}
        </div>
      </div>
    )
  }
  return null
}

interface LegendPayloadItem {
  value: string
  color: string
}

interface CustomLegendProps {
  payload?: LegendPayloadItem[]
}

function CustomLegend({ payload }: CustomLegendProps) {
  if (!payload) return null

  return (
    <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm">
      {payload.map((entry, index) => (
        <div key={index} className="flex items-center gap-2">
          <div
            className="h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: entry.color }}
          />
          <span className="text-muted-foreground">{entry.value}</span>
        </div>
      ))}
    </div>
  )
}

export function TrendChart({ monthlySummaries, onMonthClick }: TrendChartProps) {
  // Prepare and sort data chronologically (oldest first for trend)
  const chartData: ChartDataItem[] = useMemo(() => {
    return [...monthlySummaries]
      .sort((a, b) => a.month.localeCompare(b.month))
      .map((summary) => ({
        month: summary.month,
        monthLabel: formatMonthShort(summary.month),
        income: summary.totalIncome,
        expenses: summary.totalExpenses,
        net: summary.netCashflow
      }))
  }, [monthlySummaries])

  // Don't render if no data or only one month
  if (chartData.length < 2) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Spending Trend</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex h-64 items-center justify-center text-muted-foreground">
            Need at least 2 months of data to show trends
          </div>
        </CardContent>
      </Card>
    )
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleClick = (data: any) => {
    if (onMonthClick && data?.activePayload?.[0]?.payload?.month) {
      onMonthClick(data.activePayload[0].payload.month)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Spending Trend</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={chartData}
              margin={{ top: 5, right: 20, left: 5, bottom: 5 }}
              onClick={handleClick}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis
                dataKey="month"
                tickFormatter={formatMonthShort}
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12, fill: '#94a3b8' }}
              />
              <YAxis
                tickFormatter={formatCurrencyShort}
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12, fill: '#94a3b8' }}
                width={60}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend
                content={<CustomLegend />}
                verticalAlign="bottom"
                height={36}
              />
              <Line
                type="monotone"
                dataKey="income"
                name="Income"
                stroke="#22c55e"
                strokeWidth={2}
                dot={{ r: 4, fill: '#22c55e' }}
                activeDot={{ r: 6, fill: '#22c55e' }}
              />
              <Line
                type="monotone"
                dataKey="expenses"
                name="Expenses"
                stroke="#ef4444"
                strokeWidth={2}
                dot={{ r: 4, fill: '#ef4444' }}
                activeDot={{ r: 6, fill: '#ef4444' }}
              />
              <Line
                type="monotone"
                dataKey="net"
                name="Net"
                stroke="#3b82f6"
                strokeWidth={2}
                strokeDasharray="5 5"
                dot={{ r: 4, fill: '#3b82f6' }}
                activeDot={{ r: 6, fill: '#3b82f6' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}
