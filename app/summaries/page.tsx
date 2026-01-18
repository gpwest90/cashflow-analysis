'use client'

import { useMemo, useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { BarChart3, Upload, Download, Settings } from 'lucide-react'
import Link from 'next/link'
import { useAppContext } from '@/contexts/AppContext'
import { useCategories } from '@/hooks/useCategories'
import { useRules } from '@/hooks/useRules'
import { MonthSelector } from '@/components/summaries/MonthSelector'
import { SummaryStats } from '@/components/summaries/SummaryStats'
import { CategoryBreakdown } from '@/components/summaries/CategoryBreakdown'
import { SpendingPieChart } from '@/components/summaries/SpendingPieChart'
import { CategoryBarChart } from '@/components/summaries/CategoryBarChart'
import { TrendChart } from '@/components/summaries/TrendChart'
import { PeriodicPayments } from '@/components/summaries/PeriodicPayments'
import {
  aggregateByMonth,
  aggregateTotal,
  getAvailableMonths,
  type MonthlySummary
} from '@/lib/summaries/aggregator'
import { detectPeriodicPayments, type PeriodicPayment } from '@/lib/summaries/periodic'
import {
  getDismissedPeriodicPayments,
  addDismissedPeriodicPayment,
  downloadSettings,
  validateImportedSettings,
  type ExportedSettings,
} from '@/lib/storage/local'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default function SummariesPage() {
  const { transactions, isHydrated } = useAppContext()
  const { categories, setCategories } = useCategories()
  const { rules, setRules } = useRules()
  const router = useRouter()

  const [selectedMonth, setSelectedMonth] = useState<string | 'all'>('all')
  const [dismissedMerchants, setDismissedMerchants] = useState<string[]>([])
  const [importError, setImportError] = useState<string | null>(null)
  const [importSuccess, setImportSuccess] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Load dismissed merchants from localStorage on mount
  useEffect(() => {
    if (isHydrated) {
      setDismissedMerchants(getDismissedPeriodicPayments())
    }
  }, [isHydrated])

  // Get available months from transactions
  const availableMonths = useMemo(() => {
    return getAvailableMonths(transactions)
  }, [transactions])

  // Get all monthly summaries for trend chart
  const monthlySummaries = useMemo(() => {
    return aggregateByMonth(transactions, categories)
  }, [transactions, categories])

  // Aggregate data based on selected month
  const summary: MonthlySummary | null = useMemo(() => {
    if (transactions.length === 0) return null

    if (selectedMonth === 'all') {
      return aggregateTotal(transactions, categories)
    }

    return monthlySummaries.find((s) => s.month === selectedMonth) || null
  }, [transactions, categories, selectedMonth, monthlySummaries])

  // Detect periodic payments (uses all transactions regardless of month filter)
  const periodicPayments = useMemo(() => {
    if (transactions.length === 0) return []

    const detected = detectPeriodicPayments(transactions)

    // Filter out dismissed merchants
    return detected.filter(p => !dismissedMerchants.includes(p.merchant))
  }, [transactions, dismissedMerchants])

  // Handle dismissing a periodic payment
  const handleDismissPayment = (paymentId: string) => {
    const payment = periodicPayments.find(p => p.id === paymentId)
    if (payment) {
      addDismissedPeriodicPayment(payment.merchant)
      setDismissedMerchants(prev => [...prev, payment.merchant])
    }
  }

  // Handle export settings
  const handleExportSettings = () => {
    downloadSettings(categories, rules)
  }

  // Handle import settings
  const handleImportSettings = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    setImportError(null)
    setImportSuccess(false)

    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string
        const data = JSON.parse(content)

        if (!validateImportedSettings(data)) {
          setImportError('Invalid settings file format')
          return
        }

        const settings = data as ExportedSettings
        setCategories(settings.categories)
        setRules(settings.rules)
        setImportSuccess(true)

        // Clear success message after 3 seconds
        setTimeout(() => setImportSuccess(false), 3000)
      } catch {
        setImportError('Failed to parse settings file')
      }
    }
    reader.onerror = () => {
      setImportError('Failed to read file')
    }
    reader.readAsText(file)

    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  // Handle category click - navigate to transactions with filter
  const handleCategoryClick = (categoryId: string | null, subcategoryId?: string | null) => {
    const params = new URLSearchParams()

    if (categoryId === null) {
      // Uncategorized filter
      params.set('uncategorized', 'true')
    } else if (subcategoryId) {
      // Filter by both parent and subcategory
      params.set('categories', `${categoryId},${subcategoryId}`)
    } else {
      // Filter by parent category
      params.set('categories', categoryId)
    }

    router.push(`/transactions?${params.toString()}`)
  }

  // Show loading state during hydration
  if (!isHydrated) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight">Summaries</h1>
          <p className="mt-2 text-muted-foreground">Loading...</p>
        </div>
      </div>
    )
  }

  // Empty state when no transactions
  if (transactions.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight">Summaries</h1>
          <p className="mt-2 text-muted-foreground">
            View spending summaries and insights
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              No Data Available
            </CardTitle>
            <CardDescription>
              Upload your transaction data to see spending summaries
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex h-48 flex-col items-center justify-center gap-4 rounded-lg border-2 border-dashed border-muted-foreground/25 bg-muted/50">
              <Upload className="h-10 w-10 text-muted-foreground/50" />
              <p className="text-sm text-muted-foreground">
                Import a CSV file to get started
              </p>
              <Button asChild>
                <Link href="/">
                  Upload CSV
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Summaries</h1>
          <p className="mt-2 text-muted-foreground">
            View spending summaries and insights
          </p>
        </div>

        <MonthSelector
          availableMonths={availableMonths}
          selectedMonth={selectedMonth}
          onMonthChange={setSelectedMonth}
        />
      </div>

      {summary ? (
        <div className="space-y-6">
          {/* Stat Cards */}
          <SummaryStats
            totalIncome={summary.totalIncome}
            totalExpenses={summary.totalExpenses}
            netCashflow={summary.netCashflow}
            transactionCount={summary.transactionCount}
          />

          {/* Charts Grid */}
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Pie Chart */}
            <SpendingPieChart
              categories={summary.byCategory}
              uncategorized={summary.uncategorized}
              onCategoryClick={(categoryId) => handleCategoryClick(categoryId)}
            />

            {/* Bar Chart */}
            <CategoryBarChart
              categories={summary.byCategory}
              uncategorized={summary.uncategorized}
              onCategoryClick={(categoryId) => handleCategoryClick(categoryId)}
            />
          </div>

          {/* Trend Chart (only show when viewing all time or we have multiple months) */}
          {monthlySummaries.length >= 2 && (
            <TrendChart
              monthlySummaries={monthlySummaries}
              onMonthClick={(month) => setSelectedMonth(month)}
            />
          )}

          {/* Category Breakdown Table */}
          <CategoryBreakdown
            categories={summary.byCategory}
            uncategorized={summary.uncategorized}
            onCategoryClick={handleCategoryClick}
          />

          {/* Periodic Payments (only show in all-time view) */}
          {selectedMonth === 'all' && (
            <PeriodicPayments
              payments={periodicPayments}
              onDismiss={handleDismissPayment}
            />
          )}

          {/* Export/Import Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                Settings Backup
              </CardTitle>
              <CardDescription>
                Export your categories and rules to save them, or import previously saved settings
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-3">
                <Button onClick={handleExportSettings} variant="outline">
                  <Download className="mr-2 h-4 w-4" />
                  Export Settings
                </Button>
                <div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".json"
                    onChange={handleImportSettings}
                    className="hidden"
                    id="import-settings"
                  />
                  <Button
                    variant="outline"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload className="mr-2 h-4 w-4" />
                    Import Settings
                  </Button>
                </div>
              </div>
              {importError && (
                <p className="mt-3 text-sm text-destructive">{importError}</p>
              )}
              {importSuccess && (
                <p className="mt-3 text-sm text-green-600">Settings imported successfully!</p>
              )}
              <p className="mt-3 text-xs text-muted-foreground">
                Exported file includes {categories.length} categories and {rules.length} rules
              </p>
            </CardContent>
          </Card>
        </div>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>No Data for Selected Period</CardTitle>
            <CardDescription>
              There are no transactions for the selected month
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              variant="outline"
              onClick={() => setSelectedMonth('all')}
            >
              View All Time
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
