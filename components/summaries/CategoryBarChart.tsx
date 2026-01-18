'use client'

import { useCallback } from 'react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell
} from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { CategorySummary } from '@/lib/summaries/aggregator'

interface CategoryBarChartProps {
  categories: CategorySummary[]
  uncategorized?: { total: number; count: number }
  onCategoryClick?: (categoryId: string | null) => void
  maxCategories?: number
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
  if (amount >= 1000) {
    return `$${(amount / 1000).toFixed(1)}k`
  }
  return `$${amount.toFixed(0)}`
}

// Default colors for uncategorized and fallback
const UNCATEGORIZED_COLOR = '#94a3b8'
const DEFAULT_COLORS = [
  '#3b82f6', '#22c55e', '#f59e0b', '#ec4899', '#8b5cf6',
  '#06b6d4', '#14b8a6', '#64748b', '#f43f5e', '#84cc16'
]

type ChartDataItem = {
  name: string
  value: number
  color: string
  categoryId: string | null
  [key: string]: string | number | null
}

interface CustomTooltipProps {
  active?: boolean
  payload?: Array<{
    payload: ChartDataItem
  }>
}

function CustomTooltip({ active, payload }: CustomTooltipProps) {
  if (active && payload && payload.length > 0) {
    const data = payload[0].payload
    return (
      <div className="rounded-lg border bg-background p-3 shadow-md">
        <div className="flex items-center gap-2">
          <div
            className="h-3 w-3 rounded-full"
            style={{ backgroundColor: data.color }}
          />
          <span className="font-medium">{data.name}</span>
        </div>
        <div className="mt-1 text-sm text-muted-foreground">
          {formatCurrency(data.value)}
        </div>
      </div>
    )
  }
  return null
}

export function CategoryBarChart({
  categories,
  uncategorized,
  onCategoryClick,
  maxCategories = 8
}: CategoryBarChartProps) {
  // Sort and limit categories
  const sortedCategories = [...categories].sort((a, b) => b.total - a.total)
  const topCategories = sortedCategories.slice(0, maxCategories)

  // Prepare data for the chart
  const chartData: ChartDataItem[] = topCategories.map((cat, idx) => ({
    name: cat.categoryName,
    value: cat.total,
    color: cat.color || DEFAULT_COLORS[idx % DEFAULT_COLORS.length],
    categoryId: cat.categoryId
  }))

  // Add uncategorized if it has value and is significant
  if (uncategorized && uncategorized.total > 0) {
    chartData.push({
      name: 'Uncategorized',
      value: uncategorized.total,
      color: UNCATEGORIZED_COLOR,
      categoryId: null
    })
  }

  // Sort by value descending for the bar chart
  chartData.sort((a, b) => b.value - a.value)

  // Handle bar click
  const handleClick = useCallback(
    (data: ChartDataItem) => {
      if (onCategoryClick) {
        onCategoryClick(data.categoryId)
      }
    },
    [onCategoryClick]
  )

  // Don't render if no data
  if (chartData.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Top Spending Categories</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex h-64 items-center justify-center text-muted-foreground">
            No expense data to display
          </div>
        </CardContent>
      </Card>
    )
  }

  // Calculate height based on number of categories
  const chartHeight = Math.max(200, chartData.length * 40 + 40)

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Top Spending Categories</CardTitle>
      </CardHeader>
      <CardContent>
        <div style={{ height: chartHeight }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              layout="vertical"
              margin={{ top: 5, right: 30, left: 5, bottom: 5 }}
            >
              <XAxis
                type="number"
                tickFormatter={formatCurrencyShort}
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12, fill: '#94a3b8' }}
              />
              <YAxis
                type="category"
                dataKey="name"
                width={120}
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12, fill: '#64748b' }}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(0, 0, 0, 0.05)' }} />
              <Bar
                dataKey="value"
                radius={[0, 4, 4, 0]}
                onClick={(data) => handleClick(data as unknown as ChartDataItem)}
                style={{ cursor: onCategoryClick ? 'pointer' : 'default' }}
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}
