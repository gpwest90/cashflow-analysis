import { parse, isValid } from 'date-fns'
import type { Transaction, ColumnMapping } from '@/types'

/**
 * Normalize a CSV row into a Transaction object
 */
export function normalizeTransaction(
  row: Record<string, string>,
  mapping: ColumnMapping
): Transaction {
  const dateValue = row[mapping.dateColumn] || ''
  const descriptionValue = row[mapping.descriptionColumn] || ''

  let amount: number
  if (mapping.amountFormat === 'debit_credit' && mapping.debitColumn && mapping.creditColumn) {
    amount = parseDebitCredit(
      row[mapping.debitColumn] || '',
      row[mapping.creditColumn] || ''
    )
  } else {
    const format = mapping.amountFormat === 'debit_credit' ? 'standard' : mapping.amountFormat
    amount = parseAmount(row[mapping.amountColumn] || '', format)
  }

  return {
    id: crypto.randomUUID(),
    date: parseDate(dateValue, mapping.dateFormat),
    description: descriptionValue.trim(),
    amount,
    originalRow: row
  }
}

/**
 * Normalize multiple rows into Transaction objects
 * Returns both successful transactions and any errors
 */
export function normalizeTransactions(
  rows: Record<string, string>[],
  mapping: ColumnMapping
): { transactions: Transaction[]; errors: { row: number; message: string }[] } {
  const transactions: Transaction[] = []
  const errors: { row: number; message: string }[] = []

  rows.forEach((row, index) => {
    try {
      const transaction = normalizeTransaction(row, mapping)

      // Validate the transaction has required fields
      if (!isValid(transaction.date)) {
        errors.push({ row: index + 1, message: `Invalid date: "${row[mapping.dateColumn]}"` })
        return
      }
      if (isNaN(transaction.amount)) {
        errors.push({ row: index + 1, message: `Invalid amount: "${row[mapping.amountColumn]}"` })
        return
      }

      transactions.push(transaction)
    } catch (error) {
      errors.push({
        row: index + 1,
        message: error instanceof Error ? error.message : 'Unknown error'
      })
    }
  })

  return { transactions, errors }
}

/**
 * Parse date string into Date object
 * Supports multiple common formats:
 * - MM/DD/YYYY, MM-DD-YYYY
 * - DD/MM/YYYY, DD-MM-YYYY
 * - YYYY-MM-DD (ISO)
 * - M/D/YY, M/D/YYYY
 * - DD.MM.YYYY (European)
 */
export function parseDate(dateStr: string, formatHint?: string): Date {
  const cleaned = dateStr.trim()

  if (!cleaned) {
    return new Date(NaN)
  }

  // If a specific format is provided, try it first
  if (formatHint) {
    const parsed = parse(cleaned, formatHint, new Date())
    if (isValid(parsed)) {
      return parsed
    }
  }

  // Try common date formats in order of likelihood
  const formats = [
    'yyyy-MM-dd',      // ISO: 2024-01-15
    'MM/dd/yyyy',      // US: 01/15/2024
    'M/d/yyyy',        // US short: 1/5/2024
    'MM-dd-yyyy',      // US with dashes
    'M/d/yy',          // US short year: 1/5/24
    'MM/dd/yy',        // US short year: 01/15/24
    'dd/MM/yyyy',      // European: 15/01/2024
    'd/M/yyyy',        // European short: 5/1/2024
    'dd-MM-yyyy',      // European with dashes
    'dd.MM.yyyy',      // European with dots
    'd.M.yyyy',        // European short with dots
    'yyyy/MM/dd',      // Alternative ISO
    'MMM d, yyyy',     // Jan 15, 2024
    'MMMM d, yyyy',    // January 15, 2024
    'd MMM yyyy',      // 15 Jan 2024
    'd MMMM yyyy',     // 15 January 2024
  ]

  for (const format of formats) {
    try {
      const parsed = parse(cleaned, format, new Date())
      if (isValid(parsed)) {
        // Sanity check: year should be reasonable (1900-2100)
        const year = parsed.getFullYear()
        if (year >= 1900 && year <= 2100) {
          return parsed
        }
      }
    } catch {
      // Continue to next format
    }
  }

  // Last resort: try native Date parsing
  const nativeParsed = new Date(cleaned)
  if (isValid(nativeParsed)) {
    return nativeParsed
  }

  return new Date(NaN)
}

/**
 * Detect the most likely date format from sample values
 */
export function detectDateFormat(samples: string[]): string | undefined {
  const formats = [
    { format: 'yyyy-MM-dd', pattern: /^\d{4}-\d{2}-\d{2}$/ },
    { format: 'MM/dd/yyyy', pattern: /^\d{2}\/\d{2}\/\d{4}$/ },
    { format: 'M/d/yyyy', pattern: /^\d{1,2}\/\d{1,2}\/\d{4}$/ },
    { format: 'MM-dd-yyyy', pattern: /^\d{2}-\d{2}-\d{4}$/ },
    { format: 'dd/MM/yyyy', pattern: /^\d{2}\/\d{2}\/\d{4}$/ },
    { format: 'dd.MM.yyyy', pattern: /^\d{2}\.\d{2}\.\d{4}$/ },
    { format: 'M/d/yy', pattern: /^\d{1,2}\/\d{1,2}\/\d{2}$/ },
  ]

  for (const { format, pattern } of formats) {
    const matches = samples.filter(s => pattern.test(s.trim())).length
    if (matches >= samples.length * 0.8) {
      return format
    }
  }

  return undefined
}

/**
 * Parse amount string into number
 * Handles:
 * - Currency symbols ($, €, £, etc.)
 * - Negative formats: -100, (100), -$100, ($100)
 * - Thousands separators (commas or dots depending on locale)
 * - Decimal separators (dots or commas depending on locale)
 */
export function parseAmount(amountStr: string, format: 'standard' | 'inverted' = 'standard'): number {
  let cleaned = amountStr.trim()

  if (!cleaned) {
    return NaN
  }

  // Check for parentheses indicating negative (accounting format)
  const isParenthesesNegative = /^\(.*\)$/.test(cleaned)
  if (isParenthesesNegative) {
    cleaned = cleaned.slice(1, -1)
  }

  // Check for leading/trailing minus sign
  const hasMinusSign = cleaned.startsWith('-') || cleaned.endsWith('-')
  cleaned = cleaned.replace(/^-|-$/g, '')

  // Remove currency symbols and whitespace
  cleaned = cleaned.replace(/[$€£¥₹₽₿\s]/g, '')

  // Handle locale-specific number formats
  // Detect if comma is decimal separator (European format: 1.234,56)
  // or if dot is decimal separator (US format: 1,234.56)
  const lastComma = cleaned.lastIndexOf(',')
  const lastDot = cleaned.lastIndexOf('.')

  if (lastComma > lastDot && lastComma > cleaned.length - 4) {
    // European format: comma is decimal separator
    // Remove dot thousands separators, replace comma with dot
    cleaned = cleaned.replace(/\./g, '').replace(',', '.')
  } else {
    // US format or no decimals: remove comma thousands separators
    cleaned = cleaned.replace(/,/g, '')
  }

  // Parse the number
  let value = parseFloat(cleaned)

  // Apply negative sign
  if ((hasMinusSign || isParenthesesNegative) && value > 0) {
    value = -value
  }

  // Apply format inversion if needed (some banks show debits as positive)
  if (format === 'inverted') {
    value = -value
  }

  return value
}

/**
 * Parse separate debit/credit columns into a single amount
 * Credit (income) is positive, Debit (expense) is negative
 */
export function parseDebitCredit(debitStr: string, creditStr: string): number {
  const debit = parseAmount(debitStr.trim())
  const credit = parseAmount(creditStr.trim())

  // If debit has a value, it's an expense (negative)
  if (!isNaN(debit) && debit !== 0) {
    return -Math.abs(debit)
  }

  // If credit has a value, it's income (positive)
  if (!isNaN(credit) && credit !== 0) {
    return Math.abs(credit)
  }

  // If both are empty/zero, return 0
  return 0
}

/**
 * Detect the amount format from sample values
 */
export function detectAmountFormat(samples: string[]): 'standard' | 'inverted' {
  // Count negative values
  const negativeCount = samples.filter(s => {
    const cleaned = s.trim()
    return cleaned.startsWith('-') || cleaned.startsWith('(') || cleaned.endsWith('-')
  }).length

  // If most values are negative, format might be inverted
  // (This is a heuristic - user should confirm)
  return negativeCount > samples.length * 0.7 ? 'inverted' : 'standard'
}

/**
 * Try to auto-detect column mapping from headers
 */
export function suggestColumnMapping(headers: string[]): Partial<ColumnMapping> {
  const mapping: Partial<ColumnMapping> = {}
  const lowerHeaders = headers.map(h => h.toLowerCase())

  // Date column detection
  const datePatterns = ['date', 'trans_date', 'transaction_date', 'posting_date', 'posted', 'trans date']
  for (const pattern of datePatterns) {
    const index = lowerHeaders.findIndex(h => h.includes(pattern))
    if (index !== -1) {
      mapping.dateColumn = headers[index]
      break
    }
  }

  // Description column detection
  const descPatterns = ['description', 'desc', 'memo', 'narrative', 'details', 'transaction', 'merchant', 'payee', 'name']
  for (const pattern of descPatterns) {
    const index = lowerHeaders.findIndex(h => h.includes(pattern) && !h.includes('date'))
    if (index !== -1) {
      mapping.descriptionColumn = headers[index]
      break
    }
  }

  // Amount column detection
  const amountPatterns = ['amount', 'sum', 'total', 'value']
  for (const pattern of amountPatterns) {
    const index = lowerHeaders.findIndex(h => h.includes(pattern))
    if (index !== -1) {
      mapping.amountColumn = headers[index]
      break
    }
  }

  // Check for separate debit/credit columns
  const debitIndex = lowerHeaders.findIndex(h => h.includes('debit') || h.includes('withdrawal') || h.includes('out'))
  const creditIndex = lowerHeaders.findIndex(h => h.includes('credit') || h.includes('deposit') || h.includes('in'))

  if (debitIndex !== -1 && creditIndex !== -1) {
    mapping.debitColumn = headers[debitIndex]
    mapping.creditColumn = headers[creditIndex]
    mapping.amountFormat = 'debit_credit'
  } else {
    mapping.amountFormat = 'standard'
  }

  return mapping
}

/**
 * Validate that a column mapping is complete
 */
export function isValidMapping(mapping: Partial<ColumnMapping>): mapping is ColumnMapping {
  if (!mapping.dateColumn || !mapping.descriptionColumn) {
    return false
  }

  if (mapping.amountFormat === 'debit_credit') {
    return !!mapping.debitColumn && !!mapping.creditColumn
  }

  return !!mapping.amountColumn
}
