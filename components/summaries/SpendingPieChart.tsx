'use client'

import { useCallback } from 'react'
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { CategorySummary } from '@/lib/summaries/aggregator'

interface SpendingPieChartProps {
  categories: CategorySummary[]
  uncategorized?: { total: number; count: number }
  onCategoryClick?: (categoryId: string | null) => void
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount)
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
  percentage: number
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
          {formatCurrency(data.value)} ({data.percentage.toFixed(1)}%)
        </div>
      </div>
    )
  }
  return null
}

interface LegendPayloadItem {
  value: string
  color: string
  payload?: ChartDataItem
}

interface CustomLegendProps {
  payload?: LegendPayloadItem[]
}

function CustomLegend({ payload }: CustomLegendProps) {
  if (!payload) return null

  return (
    <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 text-sm">
      {payload.map((entry, index) => (
        <div key={index} className="flex items-center gap-1.5">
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

export function SpendingPieChart({
  categories,
  uncategorized,
  onCategoryClick
}: SpendingPieChartProps) {
  // Prepare data for the chart
  const chartData: ChartDataItem[] = categories.map((cat, idx) => ({
    name: cat.categoryName,
    value: cat.total,
    color: cat.color || DEFAULT_COLORS[idx % DEFAULT_COLORS.length],
    categoryId: cat.categoryId,
    percentage: cat.percentage
  }))

  // Add uncategorized if it has value
  if (uncategorized && uncategorized.total > 0) {
    const total = chartData.reduce((sum, item) => sum + item.value, 0) + uncategorized.total
    chartData.push({
      name: 'Uncategorized',
      value: uncategorized.total,
      color: UNCATEGORIZED_COLOR,
      categoryId: null,
      percentage: total > 0 ? (uncategorized.total / total) * 100 : 0
    })
  }

  // Handle slice click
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
          <CardTitle className="text-lg">Spending by Category</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex h-64 items-center justify-center text-muted-foreground">
            No expense data to display
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Spending by Category</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="45%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={2}
                dataKey="value"
                onClick={handleClick}
                style={{ cursor: onCategoryClick ? 'pointer' : 'default' }}
              >
                {chartData.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={entry.color}
                    stroke="transparent"
                  />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend
                content={<CustomLegend />}
                verticalAlign="bottom"
                height={36}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}
