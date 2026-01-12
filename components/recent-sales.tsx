"use client"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { useStock } from "@/lib/stock-context"
import { useMemo } from "react"

export function RecentSales() {
  const { salesOrders } = useStock()

  const recentSales = useMemo(() => {
    return salesOrders
      .filter((order) => order.status !== "Cancelled")
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 5)
      .map((order) => {
        const initials = order.customerName
          .split(" ")
          .map((n) => n[0])
          .join("")
          .toUpperCase()
          .slice(0, 2)

        return {
          name: order.customerName,
          email: order.id, // Using order ID as identifier
          amount: `+$${order.total.toFixed(2)}`,
          initials,
          date: new Date(order.date).toLocaleDateString(),
        }
      })
  }, [salesOrders])

  if (recentSales.length === 0) {
    return (
      <div className="text-sm text-muted-foreground text-center py-4">No recent sales to display</div>
    )
  }

  return (
    <div className="space-y-8">
      {recentSales.map((sale, i) => (
        <div key={i} className="flex items-center">
          <Avatar className="h-9 w-9">
            <AvatarFallback className="bg-primary/20 text-primary">{sale.initials}</AvatarFallback>
          </Avatar>
          <div className="ml-4 space-y-1">
            <p className="text-sm font-medium leading-none text-foreground">{sale.name}</p>
            <p className="text-xs text-muted-foreground">Order: {sale.email}</p>
          </div>
          <div className="ml-auto text-right">
            <div className="font-medium text-foreground">{sale.amount}</div>
            <div className="text-xs text-muted-foreground">{sale.date}</div>
          </div>
        </div>
      ))}
    </div>
  )
}
