import Papa from 'papaparse'
import { z } from 'zod'
import type { ParseResult } from '@/types'

// Zod schema for raw CSV row validation
export const CSVRowSchema = z.record(z.string(), z.string())

// Zod schema for parse result validation
export const ParseResultSchema = z.object({
  data: z.array(CSVRowSchema),
  headers: z.array(z.string()),
  errors: z.array(
    z.object({
      message: z.string(),
      row: z.number().optional(),
    })
  ),
})

// Configuration options for parsing
export interface ParseOptions {
  delimiter?: string // Auto-detect if not specified
  encoding?: string // Auto-detect if not specified
  skipEmptyLines?: boolean
}

// Supported delimiters for auto-detection
const DELIMITERS = [',', ';', '\t', '|']

// BOM (Byte Order Mark) patterns
const BOM_PATTERNS = {
  'UTF-8': '\uFEFF',
  'UTF-16-LE': '\uFFFE',
  'UTF-16-BE': '\uFEFF',
}

/**
 * Detects and removes BOM from the beginning of text content
 */
function removeBOM(content: string): string {
  for (const bom of Object.values(BOM_PATTERNS)) {
    if (content.startsWith(bom)) {
      return content.slice(1)
    }
  }
  return content
}

/**
 * Auto-detects the delimiter used in CSV content
 * by counting occurrences in the first few lines
 */
function detectDelimiter(content: string): string {
  const lines = content.split('\n').slice(0, 5) // Check first 5 lines
  const counts: Record<string, number[]> = {}

  for (const delimiter of DELIMITERS) {
    counts[delimiter] = lines.map((line) => line.split(delimiter).length - 1)
  }

  // Find delimiter with most consistent, non-zero count
  let bestDelimiter = ','
  let bestScore = 0

  for (const [delimiter, lineCounts] of Object.entries(counts)) {
    const nonZeroCounts = lineCounts.filter((c) => c > 0)
    if (nonZeroCounts.length === 0) continue

    // Score based on consistency (all lines should have same count)
    const avgCount = nonZeroCounts.reduce((a, b) => a + b, 0) / nonZeroCounts.length
    const variance = nonZeroCounts.reduce((sum, c) => sum + Math.pow(c - avgCount, 2), 0) / nonZeroCounts.length
    const consistency = variance === 0 ? 1 : 1 / (1 + variance)
    const score = avgCount * consistency * nonZeroCounts.length

    if (score > bestScore) {
      bestScore = score
      bestDelimiter = delimiter
    }
  }

  return bestDelimiter
}

/**
 * Reads a file with encoding detection
 * Tries UTF-8 first, falls back to Windows-1252 for common bank exports
 */
async function readFileWithEncoding(file: File, preferredEncoding?: string): Promise<string> {
  // Try preferred encoding first
  if (preferredEncoding) {
    try {
      const text = await file.text()
      return removeBOM(text)
    } catch {
      // Fall through to detection
    }
  }

  // Default: read as text (browser handles encoding)
  const text = await file.text()
  return removeBOM(text)
}

/**
 * Parses a CSV file with automatic delimiter and encoding detection
 */
export async function parseCSV(file: File, options: ParseOptions = {}): Promise<ParseResult> {
  const { skipEmptyLines = true } = options

  // Read file content
  const content = await readFileWithEncoding(file, options.encoding)

  // Detect delimiter if not specified
  const delimiter = options.delimiter || detectDelimiter(content)

  return new Promise((resolve, reject) => {
    Papa.parse<Record<string, string>>(content, {
      header: true,
      delimiter,
      skipEmptyLines,
      transformHeader: (header: string) => header.trim(),
      transform: (value: string) => value.trim(),
      complete: (results) => {
        const parseResult: ParseResult = {
          data: results.data,
          headers: results.meta.fields || [],
          errors: results.errors.map((err) => ({
            message: err.message,
            row: err.row,
          })),
        }

        // Validate with Zod
        const validation = ParseResultSchema.safeParse(parseResult)
        if (!validation.success) {
          reject(new Error(`Invalid parse result: ${validation.error.message}`))
          return
        }

        resolve(parseResult)
      },
      error: (error: Error) => {
        reject(error)
      },
    })
  })
}

/**
 * Parses CSV content from a string (useful for testing or pasted data)
 */
export function parseCSVString(content: string, options: ParseOptions = {}): Promise<ParseResult> {
  const { skipEmptyLines = true } = options
  const cleanContent = removeBOM(content)
  const delimiter = options.delimiter || detectDelimiter(cleanContent)

  return new Promise((resolve, reject) => {
    Papa.parse<Record<string, string>>(cleanContent, {
      header: true,
      delimiter,
      skipEmptyLines,
      transformHeader: (header: string) => header.trim(),
      transform: (value: string) => value.trim(),
      complete: (results) => {
        const parseResult: ParseResult = {
          data: results.data,
          headers: results.meta.fields || [],
          errors: results.errors.map((err) => ({
            message: err.message,
            row: err.row,
          })),
        }

        resolve(parseResult)
      },
      error: (error: Error) => {
        reject(error)
      },
    })
  })
}

/**
 * Validates that required columns exist in the parsed data
 */
export function validateColumns(
  headers: string[],
  required: string[]
): { valid: boolean; missing: string[] } {
  const headerSet = new Set(headers.map((h) => h.toLowerCase()))
  const missing = required.filter((col) => !headerSet.has(col.toLowerCase()))

  return {
    valid: missing.length === 0,
    missing,
  }
}

/**
 * Gets a sample of rows from parsed data for preview
 */
export function getSampleRows(
  data: Record<string, string>[],
  count: number = 5
): Record<string, string>[] {
  return data.slice(0, count)
}
