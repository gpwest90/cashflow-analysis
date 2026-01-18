"use client"

import { useState, useCallback } from "react"
import { useRouter } from "next/navigation"
import { Upload } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { DropZone } from "@/components/upload/DropZone"
import { ColumnMapper } from "@/components/upload/ColumnMapper"
import { ImportPreview } from "@/components/upload/ImportPreview"
import { parseCSV } from "@/lib/csv/parser"
import { normalizeTransactions } from "@/lib/csv/normalizer"
import { useTransactions } from "@/hooks/useTransactions"
import type { ParseResult, ColumnMapping, Transaction } from "@/types"

type UploadStep = 'upload' | 'map' | 'preview'

export default function UploadPage() {
  const router = useRouter()
  const { appendTransactions } = useTransactions()
  const [step, setStep] = useState<UploadStep>('upload')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [parseResult, setParseResult] = useState<ParseResult | null>(null)
  const [parsedTransactions, setParsedTransactions] = useState<Transaction[]>([])
  const [parseErrors, setParseErrors] = useState<{ row: number; message: string }[]>([])

  // Handle file selection
  const handleFileSelect = useCallback(async (file: File) => {
    setIsLoading(true)
    setError(null)

    try {
      const result = await parseCSV(file)

      if (result.data.length === 0) {
        setError('No data found in CSV file')
        setIsLoading(false)
        return
      }

      if (result.headers.length === 0) {
        setError('No headers found in CSV file')
        setIsLoading(false)
        return
      }

      setParseResult(result)
      setStep('map')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to parse CSV file')
    } finally {
      setIsLoading(false)
    }
  }, [])

  // Handle column mapping complete
  const handleMappingComplete = useCallback((mapping: ColumnMapping) => {
    if (!parseResult) return

    const { transactions: normalizedTransactions, errors } = normalizeTransactions(
      parseResult.data,
      mapping
    )

    setParsedTransactions(normalizedTransactions)
    setParseErrors(errors)
    setStep('preview')
  }, [parseResult])

  // Handle cancel mapping
  const handleCancelMapping = useCallback(() => {
    setParseResult(null)
    setStep('upload')
  }, [])

  // Handle back from preview
  const handleBackFromPreview = useCallback(() => {
    setStep('map')
  }, [])

  // Handle confirm import
  const handleConfirmImport = useCallback(() => {
    // Append transactions to existing ones in app context
    appendTransactions(parsedTransactions)
    router.push('/transactions')
  }, [parsedTransactions, appendTransactions, router])

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mx-auto max-w-2xl">
        {/* Header */}
        {step === 'upload' && (
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-bold tracking-tight">Upload Transactions</h1>
            <p className="mt-2 text-muted-foreground">
              Upload your bank transaction CSV to get started
            </p>
          </div>
        )}

        {/* Step 1: File Upload */}
        {step === 'upload' && (
          <>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Upload className="h-5 w-5" />
                  Import CSV
                </CardTitle>
                <CardDescription>
                  Drag and drop your CSV file or click to select
                </CardDescription>
              </CardHeader>
              <CardContent>
                <DropZone
                  onFileSelect={handleFileSelect}
                  isLoading={isLoading}
                  error={error}
                />
              </CardContent>
            </Card>

            <div className="mt-8">
              <h2 className="text-lg font-semibold">How it works</h2>
              <ol className="mt-4 space-y-3 text-sm text-muted-foreground">
                <li className="flex gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-medium text-primary-foreground">
                    1
                  </span>
                  <span>Upload your bank transaction CSV file</span>
                </li>
                <li className="flex gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-medium text-primary-foreground">
                    2
                  </span>
                  <span>Map columns to date, description, and amount</span>
                </li>
                <li className="flex gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-medium text-primary-foreground">
                    3
                  </span>
                  <span>Transactions are automatically categorized</span>
                </li>
                <li className="flex gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-medium text-primary-foreground">
                    4
                  </span>
                  <span>View summaries and insights</span>
                </li>
              </ol>
            </div>

            <div className="mt-8 rounded-lg bg-muted/50 p-4">
              <p className="text-sm text-muted-foreground">
                <strong>Privacy first:</strong> All processing happens in your browser.
                Your transaction data never leaves your device.
              </p>
            </div>
          </>
        )}

        {/* Step 2: Column Mapping */}
        {step === 'map' && parseResult && (
          <ColumnMapper
            parseResult={parseResult}
            onMappingComplete={handleMappingComplete}
            onCancel={handleCancelMapping}
          />
        )}

        {/* Step 3: Import Preview */}
        {step === 'preview' && (
          <ImportPreview
            transactions={parsedTransactions}
            errors={parseErrors}
            onConfirm={handleConfirmImport}
            onBack={handleBackFromPreview}
          />
        )}
      </div>
    </div>
  )
}
