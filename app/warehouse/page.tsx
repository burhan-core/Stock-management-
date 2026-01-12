"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Box, MapPin, Move, RefreshCw } from "lucide-react"
import { useStock } from "@/lib/stock-context"
import { useMemo } from "react"

export default function WarehousePage() {
  const { products, salesOrders, purchaseOrders, isLoading } = useStock()

  // Organize products by category (zones)
  const zones = useMemo(() => {
    const categories = Array.from(new Set(products.map((p) => p.category)))
    return categories.map((category) => {
      const categoryProducts = products.filter((p) => p.category === category)
      const totalStock = categoryProducts.reduce((sum, p) => sum + p.stock, 0)
      const totalValue = categoryProducts.reduce((sum, p) => sum + p.price * p.stock, 0)
      const avgStock = categoryProducts.length > 0 ? totalStock / categoryProducts.length : 0
      const maxStock = Math.max(...categoryProducts.map((p) => p.stock), 0)
      const capacity = maxStock > 0 ? Math.round((avgStock / maxStock) * 100) : 0

      return {
        id: category.substring(0, 2).toUpperCase(),
        name: `Zone ${category.substring(0, 1)} - ${category}`,
        category,
        capacity: `${capacity}%`,
        status: "Active",
        bins: categoryProducts.length,
        totalStock,
        totalValue,
      }
    })
  }, [products])

  // Get recent movements from orders
  const recentMovements = useMemo(() => {
    const movements: Array<{
      item: string
      from: string
      to: string
      time: string
      user: string
    }> = []

    // Add sales order movements (outgoing)
    salesOrders
      .slice(-5)
      .reverse()
      .forEach((order) => {
        order.items.forEach((item) => {
          const product = products.find((p) => p.id === item.productId)
          if (product) {
            movements.push({
              item: product.name,
              from: `Zone ${product.category.substring(0, 1)}`,
              to: "Shipping",
              time: new Date(order.date).toLocaleString(),
              user: order.customerName,
            })
          }
        })
      })

    // Add purchase order movements (incoming)
    purchaseOrders
      .filter((po) => po.status === "Received")
      .slice(-3)
      .reverse()
      .forEach((order) => {
        order.items.forEach((item) => {
          const product = products.find((p) => p.id === item.productId)
          if (product) {
            movements.push({
              item: product.name,
              from: "Receiving",
              to: `Zone ${product.category.substring(0, 1)}`,
              time: new Date(order.date).toLocaleString(),
              user: order.supplierName,
            })
          }
        })
      })

    return movements.slice(0, 5)
  }, [salesOrders, purchaseOrders, products])

  // Calculate zone usage
  const zoneUsage = useMemo(() => {
    const totalStock = products.reduce((sum, p) => sum + p.stock, 0)
    return zones.map((zone) => ({
      name: zone.name.split(" - ")[1] || zone.category,
      percentage: totalStock > 0 ? Math.round((zone.totalStock / totalStock) * 100) : 0,
      color:
        zone.category === "Electronics"
          ? "bg-primary"
          : zone.category === "Accessories"
            ? "bg-purple-400"
            : zone.category === "Furniture"
              ? "bg-purple-300"
              : "bg-secondary",
    }))
  }, [zones, products])

  const totalOccupied = zoneUsage.reduce((sum, zone) => sum + zone.percentage, 0)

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
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Warehouse Operations</h1>
          <p className="text-muted-foreground">Manage storage locations, stock movements, and zones.</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            className="gap-2 border-primary/20 hover:bg-primary/10 hover:text-primary bg-transparent"
          >
            <RefreshCw className="h-4 w-4" /> Cycle Count
          </Button>
          <Button className="gap-2 bg-primary hover:bg-primary/90">
            <Move className="h-4 w-4" /> Transfer Stock
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {zones.length === 0 ? (
          <Card className="col-span-4">
            <CardContent className="pt-6">
              <p className="text-center text-muted-foreground">No products found. Add products to see zones.</p>
            </CardContent>
          </Card>
        ) : (
          zones.map((loc) => (
            <Card key={loc.id} className="bg-card border-border hover:border-primary/50 transition-colors">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">{loc.id}</CardTitle>
                <MapPin className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-lg font-bold text-foreground mb-2">{loc.name}</div>
                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">Capacity</span>
                    <span className="text-foreground font-medium">{loc.capacity}</span>
                  </div>
                  <div className="w-full bg-secondary h-2 rounded-full overflow-hidden">
                    <div className="bg-primary h-full rounded-full" style={{ width: loc.capacity }} />
                  </div>
                  <div className="flex justify-between items-center mt-2">
                    <span className="text-xs text-muted-foreground">{loc.bins} Products</span>
                    <Badge variant="secondary" className="text-[10px]">
                      {loc.status}
                    </Badge>
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">
                    Stock: {loc.totalStock} units | Value: ${loc.totalValue.toFixed(2)}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="md:col-span-2 bg-card border-border">
          <CardHeader>
            <CardTitle>Recent Movements</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentMovements.length === 0 ? (
                <p className="text-sm text-muted-foreground">No recent movements</p>
              ) : (
                recentMovements.map((move, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between border-b border-border pb-4 last:border-0 last:pb-0"
                  >
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <Box className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium text-foreground">{move.item}</p>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <span>{move.from}</span>
                          <Move className="h-3 w-3" />
                          <span>{move.to}</span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right text-xs">
                      <p className="text-foreground font-medium">{move.user}</p>
                      <p className="text-muted-foreground">{move.time}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle>Zone Usage</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {zoneUsage.map((zone, i) => (
                <div key={i} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className={`w-3 h-3 rounded-full ${zone.color}`} />
                    <span className="text-sm text-muted-foreground">{zone.name}</span>
                  </div>
                  <span className="text-sm font-medium text-foreground">{zone.percentage}%</span>
                </div>
              ))}
              {zoneUsage.length === 0 && (
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-secondary" />
                    <span className="text-sm text-muted-foreground">Empty</span>
                  </div>
                  <span className="text-sm font-medium text-foreground">0%</span>
                </div>
              )}
              <div className="pt-4 flex justify-center">
                <div className="h-32 w-32 rounded-full border-8 border-primary/20 border-t-primary flex items-center justify-center">
                  <div className="text-center">
                    <span className="block text-xl font-bold text-foreground">{totalOccupied}%</span>
                    <span className="text-[10px] text-muted-foreground">Occupied</span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
