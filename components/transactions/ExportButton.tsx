'use client'

import { Download } from 'lucide-react'
import Papa from 'papaparse'
import { format } from 'date-fns'
import { Button } from '@/components/ui/button'
import type { CategorizedTransaction, Category } from '@/types'

interface ExportButtonProps {
  transactions: CategorizedTransaction[]
  categories: Category[]
  getCategoryById: (id: string) => Category | undefined
  disabled?: boolean
}

export function ExportButton({
  transactions,
  categories,
  getCategoryById,
  disabled = false,
}: ExportButtonProps) {
  const handleExport = () => {
    if (transactions.length === 0) return

    // Get category name with parent if subcategory
    const getCategoryName = (
      categoryId: string | null,
      subcategoryId: string | null
    ): string => {
      if (!categoryId) return 'Uncategorized'

      const category = getCategoryById(categoryId)
      if (!category) return 'Unknown'

      if (subcategoryId) {
        const subcategory = getCategoryById(subcategoryId)
        if (subcategory) {
          return `${category.name} > ${subcategory.name}`
        }
      }

      return category.name
    }

    // Build export data with original columns plus category
    const exportData = transactions.map((tx) => {
      // Start with original row data
      const row: Record<string, string> = { ...tx.originalRow }

      // Add standardized columns
      row['_Date'] = format(tx.date, 'yyyy-MM-dd')
      row['_Description'] = tx.description
      row['_Amount'] = tx.amount.toFixed(2)
      row['_Category'] = getCategoryName(tx.categoryId, tx.subcategoryId)
      row['_CategoryId'] = tx.categoryId || ''
      row['_SubcategoryId'] = tx.subcategoryId || ''
      row['_ManualOverride'] = tx.isManualOverride ? 'Yes' : 'No'

      return row
    })

    // Generate CSV using Papa Parse
    const csv = Papa.unparse(exportData, {
      quotes: true,
      header: true,
    })

    // Create blob and download
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `transactions-export-${format(new Date(), 'yyyy-MM-dd')}.csv`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  return (
    <Button
      variant="outline"
      onClick={handleExport}
      disabled={disabled || transactions.length === 0}
    >
      <Download className="mr-2 h-4 w-4" />
      Export CSV
    </Button>
  )
}
