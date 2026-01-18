'use client'

import { ChevronLeft, ChevronRight, Calendar } from 'lucide-react'
import { format, parseISO } from 'date-fns'
import { Button } from '@/components/ui/button'

interface MonthSelectorProps {
  availableMonths: string[] // YYYY-MM format, sorted newest first
  selectedMonth: string | 'all'
  onMonthChange: (month: string | 'all') => void
}

export function MonthSelector({
  availableMonths,
  selectedMonth,
  onMonthChange
}: MonthSelectorProps) {
  // Find current index in available months
  const currentIndex = selectedMonth === 'all'
    ? -1
    : availableMonths.indexOf(selectedMonth)

  const canGoPrevious = selectedMonth !== 'all' && currentIndex < availableMonths.length - 1
  const canGoNext = selectedMonth === 'all' || currentIndex > 0

  const handlePrevious = () => {
    if (canGoPrevious) {
      onMonthChange(availableMonths[currentIndex + 1])
    }
  }

  const handleNext = () => {
    if (selectedMonth === 'all' && availableMonths.length > 0) {
      onMonthChange(availableMonths[0])
    } else if (currentIndex > 0) {
      onMonthChange(availableMonths[currentIndex - 1])
    }
  }

  const formatMonthDisplay = (month: string | 'all'): string => {
    if (month === 'all') return 'All Time'
    try {
      const date = parseISO(`${month}-01`)
      return format(date, 'MMMM yyyy')
    } catch {
      return month
    }
  }

  return (
    <div className="flex items-center gap-2">
      <Button
        variant="outline"
        size="icon"
        onClick={handlePrevious}
        disabled={!canGoPrevious}
        aria-label="Previous month"
      >
        <ChevronLeft className="h-4 w-4" />
      </Button>

      <div className="flex min-w-[180px] items-center justify-center gap-2 rounded-md border bg-background px-4 py-2">
        <Calendar className="h-4 w-4 text-muted-foreground" />
        <span className="font-medium">{formatMonthDisplay(selectedMonth)}</span>
      </div>

      <Button
        variant="outline"
        size="icon"
        onClick={handleNext}
        disabled={!canGoNext}
        aria-label="Next month"
      >
        <ChevronRight className="h-4 w-4" />
      </Button>

      {selectedMonth !== 'all' && (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onMonthChange('all')}
          className="ml-2"
        >
          View All
        </Button>
      )}

      {/* Month dropdown for quick selection */}
      {availableMonths.length > 2 && (
        <select
          value={selectedMonth}
          onChange={(e) => onMonthChange(e.target.value as string | 'all')}
          className="ml-2 rounded-md border bg-background px-2 py-1.5 text-sm"
        >
          <option value="all">All Time</option>
          {availableMonths.map((month) => (
            <option key={month} value={month}>
              {formatMonthDisplay(month)}
            </option>
          ))}
        </select>
      )}
    </div>
  )
}
