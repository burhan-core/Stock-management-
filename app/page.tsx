"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { OverviewChart } from "@/components/overview-chart"
import { RecentSales } from "@/components/recent-sales"
import { AlertCircle, ArrowUpRight, Box, DollarSign, PackageCheck, ShoppingCart } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { useStock } from "@/lib/stock-context"
import { useMemo } from "react"

export default function Dashboard() {
  const { products, salesOrders, purchaseOrders, isLoading } = useStock()

  // Calculate real statistics
  const stats = useMemo(() => {
    const totalRevenue = salesOrders
      .filter((o) => o.status !== "Cancelled")
      .reduce((sum, order) => sum + order.total, 0)

    const lowStockItems = products.filter((p) => p.status === "Low Stock" || p.status === "Out of Stock")

    const activeOrders = salesOrders.filter(
      (o) => o.status === "Pending" || o.status === "Processing" || o.status === "Shipped"
    ).length

    const totalProducts = products.length

    const criticalAlerts = products.filter((p) => p.stock < 10 && p.stock > 0)

    const pendingReceipts = purchaseOrders.filter((po) => po.status === "Ordered" || po.status === "Draft")

    return {
      totalRevenue,
      lowStockItems: lowStockItems.length,
      activeOrders,
      totalProducts,
      criticalAlerts,
      pendingReceipts,
    }
  }, [products, salesOrders, purchaseOrders])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6 p-6 md:p-8 bg-background min-h-screen">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Dashboard</h1>
          <p className="text-muted-foreground">Overview of inventory performance and daily operations.</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">
            Last updated: {new Date().toLocaleString()}
          </span>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="bg-card border-border shadow-sm hover:border-primary/50 transition-colors">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">${stats.totalRevenue.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground mt-1">From all completed orders</p>
          </CardContent>
        </Card>
        <Card className="bg-card border-border shadow-sm hover:border-primary/50 transition-colors">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Low Stock Alerts</CardTitle>
            <AlertCircle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{stats.lowStockItems}</div>
            <p className="text-xs text-muted-foreground mt-1">Items below reorder point</p>
          </CardContent>
        </Card>
        <Card className="bg-card border-border shadow-sm hover:border-primary/50 transition-colors">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Active Orders</CardTitle>
            <ShoppingCart className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{stats.activeOrders}</div>
            <p className="text-xs text-muted-foreground mt-1">Orders in progress</p>
          </CardContent>
        </Card>
        <Card className="bg-card border-border shadow-sm hover:border-primary/50 transition-colors">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Products</CardTitle>
            <Box className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{stats.totalProducts}</div>
            <p className="text-xs text-muted-foreground mt-1">Products in inventory</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        {/* Main Chart */}
        <Card className="col-span-4 bg-card border-border">
          <CardHeader>
            <CardTitle>Inventory Value & Sales Trend</CardTitle>
            <CardDescription>Monthly performance for the current fiscal year.</CardDescription>
          </CardHeader>
          <CardContent className="pl-2">
            <OverviewChart />
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card className="col-span-3 bg-card border-border">
          <CardHeader>
            <CardTitle>Recent Operations</CardTitle>
            <CardDescription>Latest transactions and movements.</CardDescription>
          </CardHeader>
          <CardContent>
            <RecentSales />
          </CardContent>
        </Card>
      </div>

      {/* Alerts Section */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-amber-500" />
              Critical Stock Alerts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stats.criticalAlerts.length === 0 ? (
                <p className="text-sm text-muted-foreground">No critical stock alerts</p>
              ) : (
                stats.criticalAlerts.slice(0, 5).map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between border-b border-border pb-2 last:border-0 last:pb-0"
                  >
                    <div>
                      <p className="font-medium text-foreground">{item.name}</p>
                      <p className="text-xs text-muted-foreground">SKU: {item.sku}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <p className="text-sm font-bold text-destructive">{item.stock} Units</p>
                        <p className="text-xs text-muted-foreground">Status: {item.status}</p>
                      </div>
                      <Badge variant="destructive">Low Stock</Badge>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PackageCheck className="h-5 w-5 text-emerald-500" />
              Pending Receipts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stats.pendingReceipts.length === 0 ? (
                <p className="text-sm text-muted-foreground">No pending receipts</p>
              ) : (
                stats.pendingReceipts.slice(0, 5).map((po) => (
                  <div
                    key={po.id}
                    className="flex items-center justify-between border-b border-border pb-2 last:border-0 last:pb-0"
                  >
                    <div>
                      <p className="font-medium text-foreground">{po.id}</p>
                      <p className="text-xs text-muted-foreground">{po.supplierName}</p>
                    </div>
                    <div className="text-right">
                      <Badge variant="outline" className="mb-1">
                        {po.status}
                      </Badge>
                      <p className="text-xs text-muted-foreground">{po.items.length} Items</p>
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
