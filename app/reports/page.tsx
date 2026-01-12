"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { CalendarDateRangePicker } from "@/components/date-range-picker"
import { Download, TrendingUp, TrendingDown, PieChart } from "lucide-react"
import { OverviewChart } from "@/components/overview-chart"
import { useStock } from "@/lib/stock-context"
import { useMemo } from "react"

function RefreshCw(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
      <path d="M21 3v5h-5" />
      <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
      <path d="M8 16H3v5" />
    </svg>
  )
}

export default function ReportsPage() {
  const { products, salesOrders, purchaseOrders, isLoading } = useStock()

  const stats = useMemo(() => {
    // Calculate inventory turnover (simplified)
    const totalSales = salesOrders
      .filter((o) => o.status !== "Cancelled")
      .reduce((sum, order) => sum + order.total, 0)
    const avgInventoryValue = products.reduce((sum, p) => sum + p.price * p.stock, 0) / products.length || 1
    const inventoryTurnover = avgInventoryValue > 0 ? (totalSales / avgInventoryValue).toFixed(1) : "0.0"

    // Calculate gross margin (simplified - assuming 30% cost)
    const totalCost = totalSales * 0.7
    const grossMargin = totalSales > 0 ? ((totalSales - totalCost) / totalSales) * 100 : 0

    // Stockout rate
    const outOfStockItems = products.filter((p) => p.status === "Out of Stock").length
    const stockoutRate = products.length > 0 ? (outOfStockItems / products.length) * 100 : 0

    // Return rate (simplified - using cancelled orders)
    const cancelledOrders = salesOrders.filter((o) => o.status === "Cancelled").length
    const returnRate = salesOrders.length > 0 ? (cancelledOrders / salesOrders.length) * 100 : 0

    // Top selling categories
    const categorySales: Record<string, number> = {}
    salesOrders
      .filter((o) => o.status !== "Cancelled")
      .forEach((order) => {
        order.items.forEach((item) => {
          const product = products.find((p) => p.id === item.productId)
          if (product) {
            categorySales[product.category] = (categorySales[product.category] || 0) + item.quantity * item.price
          }
        })
      })

    const totalCategorySales = Object.values(categorySales).reduce((sum, val) => sum + val, 0)
    const topCategories = Object.entries(categorySales)
      .map(([name, value]) => ({
        name,
        value: totalCategorySales > 0 ? Math.round((value / totalCategorySales) * 100) : 0,
        color:
          name === "Electronics"
            ? "bg-primary"
            : name === "Accessories"
              ? "bg-purple-400"
              : name === "Furniture"
                ? "bg-purple-300"
                : "bg-secondary",
      }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 4)

    return {
      inventoryTurnover,
      grossMargin,
      stockoutRate,
      outOfStockItems,
      returnRate,
      topCategories,
    }
  }, [products, salesOrders])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6 p-6 md:p-8 bg-background min-h-screen">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Reports & Analytics</h1>
          <p className="text-muted-foreground">Detailed insights into inventory, sales, and purchasing trends.</p>
        </div>
        <div className="flex flex-col md:flex-row gap-2">
          <CalendarDateRangePicker />
          <Button className="gap-2 bg-primary hover:bg-primary/90">
            <Download className="h-4 w-4" /> Export Report
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="bg-card border-border">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Inventory Turnover</CardTitle>
            <RefreshCw className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{stats.inventoryTurnover}x</div>
            <p className="text-xs text-muted-foreground mt-1">Based on sales vs inventory value</p>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Gross Margin</CardTitle>
            <TrendingUp className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{stats.grossMargin.toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground mt-1">Estimated from sales data</p>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Stockout Rate</CardTitle>
            <TrendingDown className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{stats.stockoutRate.toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground mt-1">{stats.outOfStockItems} items out of stock</p>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Return Rate</CardTitle>
            <PieChart className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{stats.returnRate.toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground mt-1">Cancelled orders</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle>Sales vs Purchases</CardTitle>
          </CardHeader>
          <CardContent>
            <OverviewChart />
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle>Top Selling Categories</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stats.topCategories.length === 0 ? (
                <p className="text-sm text-muted-foreground">No sales data available</p>
              ) : (
                stats.topCategories.map((cat, i) => (
                  <div key={i} className="space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium text-foreground">{cat.name}</span>
                      <span className="text-muted-foreground">{cat.value}%</span>
                    </div>
                    <div className="w-full bg-secondary h-2 rounded-full overflow-hidden">
                      <div className={`${cat.color} h-full rounded-full`} style={{ width: `${cat.value}%` }} />
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
