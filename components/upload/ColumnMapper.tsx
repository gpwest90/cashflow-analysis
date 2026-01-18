"use client"

import { useMemo, useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { suggestColumnMapping, isValidMapping } from "@/lib/csv/normalizer"
import type { ColumnMapping, ParseResult } from "@/types"
import { cn } from "@/lib/utils"

interface ColumnMapperProps {
  parseResult: ParseResult
  onMappingComplete: (mapping: ColumnMapping) => void
  onCancel: () => void
}

type AmountMode = 'single' | 'debit_credit'

const EMPTY_VALUE = "__empty__"

export function ColumnMapper({ parseResult, onMappingComplete, onCancel }: ColumnMapperProps) {
  const { headers, data } = parseResult

  // Get suggested mapping from headers
  const suggestedMapping = useMemo(() => suggestColumnMapping(headers), [headers])

  // State for column selections
  const [dateColumn, setDateColumn] = useState<string>(suggestedMapping.dateColumn || '')
  const [descriptionColumn, setDescriptionColumn] = useState<string>(suggestedMapping.descriptionColumn || '')
  const [amountColumn, setAmountColumn] = useState<string>(suggestedMapping.amountColumn || '')
  const [debitColumn, setDebitColumn] = useState<string>(suggestedMapping.debitColumn || '')
  const [creditColumn, setCreditColumn] = useState<string>(suggestedMapping.creditColumn || '')
  const [amountMode, setAmountMode] = useState<AmountMode>(
    suggestedMapping.amountFormat === 'debit_credit' ? 'debit_credit' : 'single'
  )
  const [amountFormat, setAmountFormat] = useState<'standard' | 'inverted'>('standard')

  // Update amount mode when suggestion detects debit/credit columns
  useEffect(() => {
    if (suggestedMapping.amountFormat === 'debit_credit') {
      setAmountMode('debit_credit')
    }
  }, [suggestedMapping])

  // Build the current mapping
  const currentMapping = useMemo((): Partial<ColumnMapping> => {
    const mapping: Partial<ColumnMapping> = {
      dateColumn: dateColumn || undefined,
      descriptionColumn: descriptionColumn || undefined,
    }

    if (amountMode === 'debit_credit') {
      mapping.debitColumn = debitColumn || undefined
      mapping.creditColumn = creditColumn || undefined
      mapping.amountFormat = 'debit_credit'
    } else {
      mapping.amountColumn = amountColumn || undefined
      mapping.amountFormat = amountFormat
    }

    return mapping
  }, [dateColumn, descriptionColumn, amountColumn, debitColumn, creditColumn, amountMode, amountFormat])

  // Check if mapping is complete
  const isMappingValid = isValidMapping(currentMapping)

  // Sample data for preview (first 3 rows)
  const sampleRows = useMemo(() => data.slice(0, 3), [data])

  // Get preview value for a column
  const getPreviewValue = (row: Record<string, string>, column: string | undefined): string => {
    if (!column) return '-'
    return row[column] || '-'
  }

  const handleConfirm = () => {
    if (isMappingValid) {
      onMappingComplete(currentMapping as ColumnMapping)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Map Your Columns</CardTitle>
        <CardDescription>
          Tell us which columns contain the date, description, and amount
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Column Mapping Form */}
        <div className="grid gap-4 sm:grid-cols-2">
          {/* Date Column */}
          <div className="space-y-2">
            <label className="text-sm font-medium">
              Date Column <span className="text-destructive">*</span>
            </label>
            <Select value={dateColumn || EMPTY_VALUE} onValueChange={(v) => setDateColumn(v === EMPTY_VALUE ? '' : v)}>
              <SelectTrigger className={cn(!dateColumn && "text-muted-foreground")}>
                <SelectValue placeholder="Select date column" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={EMPTY_VALUE}>Select date column</SelectItem>
                {headers.map((header) => (
                  <SelectItem key={header} value={header}>
                    {header}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {dateColumn && sampleRows[0] && (
              <p className="text-xs text-muted-foreground">
                Sample: {getPreviewValue(sampleRows[0], dateColumn)}
              </p>
            )}
          </div>

          {/* Description Column */}
          <div className="space-y-2">
            <label className="text-sm font-medium">
              Description Column <span className="text-destructive">*</span>
            </label>
            <Select value={descriptionColumn || EMPTY_VALUE} onValueChange={(v) => setDescriptionColumn(v === EMPTY_VALUE ? '' : v)}>
              <SelectTrigger className={cn(!descriptionColumn && "text-muted-foreground")}>
                <SelectValue placeholder="Select description column" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={EMPTY_VALUE}>Select description column</SelectItem>
                {headers.map((header) => (
                  <SelectItem key={header} value={header}>
                    {header}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {descriptionColumn && sampleRows[0] && (
              <p className="text-xs text-muted-foreground truncate">
                Sample: {getPreviewValue(sampleRows[0], descriptionColumn)}
              </p>
            )}
          </div>
        </div>

        {/* Amount Mode Toggle */}
        <div className="space-y-3">
          <label className="text-sm font-medium">Amount Format</label>
          <div className="flex gap-2">
            <Button
              type="button"
              variant={amountMode === 'single' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setAmountMode('single')}
            >
              Single Amount Column
            </Button>
            <Button
              type="button"
              variant={amountMode === 'debit_credit' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setAmountMode('debit_credit')}
            >
              Separate Debit/Credit
            </Button>
          </div>
        </div>

        {/* Amount Columns */}
        {amountMode === 'single' ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label className="text-sm font-medium">
                Amount Column <span className="text-destructive">*</span>
              </label>
              <Select value={amountColumn || EMPTY_VALUE} onValueChange={(v) => setAmountColumn(v === EMPTY_VALUE ? '' : v)}>
                <SelectTrigger className={cn(!amountColumn && "text-muted-foreground")}>
                  <SelectValue placeholder="Select amount column" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={EMPTY_VALUE}>Select amount column</SelectItem>
                  {headers.map((header) => (
                    <SelectItem key={header} value={header}>
                      {header}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {amountColumn && sampleRows[0] && (
                <p className="text-xs text-muted-foreground">
                  Sample: {getPreviewValue(sampleRows[0], amountColumn)}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Amount Sign Convention</label>
              <Select value={amountFormat} onValueChange={(v) => setAmountFormat(v as 'standard' | 'inverted')}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="standard">
                    Standard (negative = expense)
                  </SelectItem>
                  <SelectItem value="inverted">
                    Inverted (positive = expense)
                  </SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                Choose how your bank formats expenses
              </p>
            </div>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label className="text-sm font-medium">
                Debit/Withdrawal Column <span className="text-destructive">*</span>
              </label>
              <Select value={debitColumn || EMPTY_VALUE} onValueChange={(v) => setDebitColumn(v === EMPTY_VALUE ? '' : v)}>
                <SelectTrigger className={cn(!debitColumn && "text-muted-foreground")}>
                  <SelectValue placeholder="Select debit column" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={EMPTY_VALUE}>Select debit column</SelectItem>
                  {headers.map((header) => (
                    <SelectItem key={header} value={header}>
                      {header}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {debitColumn && sampleRows[0] && (
                <p className="text-xs text-muted-foreground">
                  Sample: {getPreviewValue(sampleRows[0], debitColumn)}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">
                Credit/Deposit Column <span className="text-destructive">*</span>
              </label>
              <Select value={creditColumn || EMPTY_VALUE} onValueChange={(v) => setCreditColumn(v === EMPTY_VALUE ? '' : v)}>
                <SelectTrigger className={cn(!creditColumn && "text-muted-foreground")}>
                  <SelectValue placeholder="Select credit column" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={EMPTY_VALUE}>Select credit column</SelectItem>
                  {headers.map((header) => (
                    <SelectItem key={header} value={header}>
                      {header}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {creditColumn && sampleRows[0] && (
                <p className="text-xs text-muted-foreground">
                  Sample: {getPreviewValue(sampleRows[0], creditColumn)}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Preview Table */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Preview</label>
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
                {sampleRows.map((row, index) => {
                  const dateVal = getPreviewValue(row, dateColumn)
                  const descVal = getPreviewValue(row, descriptionColumn)
                  let amountVal = '-'
                  if (amountMode === 'single') {
                    amountVal = getPreviewValue(row, amountColumn)
                  } else if (debitColumn && creditColumn) {
                    const debit = row[debitColumn]
                    const credit = row[creditColumn]
                    if (debit && debit !== '0' && debit !== '0.00') {
                      amountVal = `-${debit}`
                    } else if (credit && credit !== '0' && credit !== '0.00') {
                      amountVal = `+${credit}`
                    }
                  }

                  return (
                    <tr key={index} className="border-t">
                      <td className="px-3 py-2 text-muted-foreground">{dateVal}</td>
                      <td className="px-3 py-2 truncate max-w-[200px]">{descVal}</td>
                      <td className="px-3 py-2 text-right font-mono">{amountVal}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-muted-foreground">
            Showing {sampleRows.length} of {data.length} rows
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end gap-3">
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleConfirm}
            disabled={!isMappingValid}
          >
            Continue
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
