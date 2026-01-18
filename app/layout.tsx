import type { Metadata } from "next"
import { Header } from "@/components/layout/Header"
import { AppProvider } from "@/contexts/AppContext"
import "./globals.css"

export const metadata: Metadata = {
  title: "Cashflow Analysis",
  description: "Analyze your spending by uploading bank transaction CSV files",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-background font-sans antialiased">
        <AppProvider>
          <div className="relative flex min-h-screen flex-col">
            <Header />
            <main className="flex-1">{children}</main>
          </div>
        </AppProvider>
      </body>
    </html>
  )
}
