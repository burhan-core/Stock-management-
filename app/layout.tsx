import type React from "react"
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { SidebarProvider } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/app-sidebar"
import { Toaster } from "@/components/ui/toaster"
import { StockProvider } from "@/lib/stock-context" // Added import

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "Stock Maintenance System",
  description: "Comprehensive inventory management solution",
    generator: 'v0.app'
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} antialiased`}>
        <StockProvider>
          <SidebarProvider>
            <div className="flex min-h-screen w-full">
              <AppSidebar />
              <main className="flex-1 overflow-auto bg-background">{children}</main>
            </div>
            <Toaster />
          </SidebarProvider>
        </StockProvider>
      </body>
    </html>
  )
}
