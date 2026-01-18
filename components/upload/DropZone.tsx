"use client"

import { useCallback, useState } from "react"
import { Upload, FileText, AlertCircle, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"

interface DropZoneProps {
  onFileSelect: (file: File) => void
  isLoading?: boolean
  error?: string | null
}

export function DropZone({ onFileSelect, isLoading = false, error = null }: DropZoneProps) {
  const [isDragOver, setIsDragOver] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)

  const validateFile = useCallback((file: File): string | null => {
    // Check file type
    const validTypes = ['text/csv', 'application/vnd.ms-excel', 'text/plain']
    const hasValidExtension = file.name.toLowerCase().endsWith('.csv')

    if (!validTypes.includes(file.type) && !hasValidExtension) {
      return 'Please select a CSV file'
    }

    // Check file size (max 50MB)
    const maxSize = 50 * 1024 * 1024
    if (file.size > maxSize) {
      return 'File size must be less than 50MB'
    }

    return null
  }, [])

  const handleFile = useCallback((file: File) => {
    const validationError = validateFile(file)
    if (validationError) {
      return
    }

    setSelectedFile(file)
    onFileSelect(file)
  }, [validateFile, onFileSelect])

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragOver(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragOver(false)
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragOver(false)

    const files = e.dataTransfer.files
    if (files.length > 0) {
      handleFile(files[0])
    }
  }, [handleFile])

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files && files.length > 0) {
      handleFile(files[0])
    }
  }, [handleFile])

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }

  return (
    <div className="space-y-4">
      <label
        className={cn(
          "flex h-48 cursor-pointer items-center justify-center rounded-lg border-2 border-dashed transition-colors",
          isDragOver
            ? "border-primary bg-primary/5"
            : "border-muted-foreground/25 bg-muted/50 hover:border-muted-foreground/50 hover:bg-muted",
          isLoading && "pointer-events-none opacity-75",
          error && "border-destructive/50 bg-destructive/5"
        )}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <input
          type="file"
          accept=".csv,text/csv,application/vnd.ms-excel"
          onChange={handleInputChange}
          disabled={isLoading}
          className="sr-only"
        />

        <div className="text-center">
          {isLoading ? (
            <>
              <Loader2 className="mx-auto h-10 w-10 animate-spin text-primary" />
              <p className="mt-2 text-sm text-muted-foreground">
                Parsing CSV file...
              </p>
            </>
          ) : error ? (
            <>
              <AlertCircle className="mx-auto h-10 w-10 text-destructive" />
              <p className="mt-2 text-sm text-destructive">{error}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Click or drop a new file to try again
              </p>
            </>
          ) : selectedFile ? (
            <>
              <FileText className="mx-auto h-10 w-10 text-primary" />
              <p className="mt-2 text-sm font-medium">{selectedFile.name}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                {formatFileSize(selectedFile.size)}
              </p>
            </>
          ) : (
            <>
              <Upload className={cn(
                "mx-auto h-10 w-10",
                isDragOver ? "text-primary" : "text-muted-foreground/50"
              )} />
              <p className="mt-2 text-sm text-muted-foreground">
                Drop your CSV file here, or click to browse
              </p>
              <p className="mt-1 text-xs text-muted-foreground/75">
                Supports common bank export formats
              </p>
            </>
          )}
        </div>
      </label>

      {selectedFile && !isLoading && !error && (
        <div className="flex items-center gap-2 rounded-lg bg-muted/50 p-3">
          <FileText className="h-5 w-5 text-muted-foreground" />
          <div className="flex-1 min-w-0">
            <p className="truncate text-sm font-medium">{selectedFile.name}</p>
            <p className="text-xs text-muted-foreground">{formatFileSize(selectedFile.size)}</p>
          </div>
        </div>
      )}
    </div>
  )
}
