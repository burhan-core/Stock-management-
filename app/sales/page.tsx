"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Plus, FileText } from "lucide-react"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetFooter,
  SheetClose,
} from "@/components/ui/sheet"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/components/ui/use-toast"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useStock } from "@/lib/stock-context"

export default function SalesPage() {
  const { salesOrders, customers, products, addSalesOrder, updateSalesOrderStatus, isLoading } = useStock()
  const { toast } = useToast()
  const [selectedCustomer, setSelectedCustomer] = useState("")
  const [orderItems, setOrderItems] = useState<Array<{ productId: string; quantity: number }>>([])
  const [selectedProduct, setSelectedProduct] = useState("")
  const [quantity, setQuantity] = useState(1)

  // Calculate statistics from real data
  const pendingOrders = salesOrders.filter((o) => o.status === "Pending").length
  const toShip = salesOrders.filter((o) => o.status === "Processing" || o.status === "Shipped").length
  const returns = salesOrders.filter((o) => o.status === "Cancelled").length

  const handleAddItem = () => {
    if (selectedProduct && quantity > 0) {
      const product = products.find((p) => p.id === selectedProduct)
      if (product && product.stock >= quantity) {
        setOrderItems([...orderItems, { productId: selectedProduct, quantity }])
        setSelectedProduct("")
        setQuantity(1)
        toast({
          title: "Item Added",
          description: `${product.name} added to order.`,
        })
      } else {
        toast({
          title: "Insufficient Stock",
          description: `Only ${product?.stock || 0} units available.`,
          variant: "destructive",
        })
      }
    }
  }

  const handleCreateOrder = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedCustomer || orderItems.length === 0) {
      toast({
        title: "Error",
        description: "Please select a customer and add at least one item.",
        variant: "destructive",
      })
      return
    }

    const customer = customers.find((c) => c.id === selectedCustomer)
    if (!customer) {
      toast({
        title: "Error",
        description: "Customer not found.",
        variant: "destructive",
      })
      return
    }

    try {
      const items = orderItems.map((item) => {
        const product = products.find((p) => p.id === item.productId)
        return {
          productId: item.productId,
          productName: product?.name || "Unknown",
          quantity: item.quantity,
          price: product?.price || 0,
        }
      })

      const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0)

      await addSalesOrder({
        customerId: selectedCustomer,
        customerName: customer.name,
        date: new Date().toISOString(),
        status: "Pending",
        items,
        total,
      })

      setSelectedCustomer("")
      setOrderItems([])
      toast({
        title: "Order Created",
        description: "Sales order created successfully.",
      })
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to create order.",
        variant: "destructive",
      })
    }
  }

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
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Sales Orders</h1>
          <p className="text-muted-foreground">Manage customer orders and fulfillment.</p>
        </div>

        <Sheet>
          <SheetTrigger asChild>
            <Button className="gap-2 bg-primary hover:bg-primary/90">
              <Plus className="h-4 w-4" /> Create Order
            </Button>
          </SheetTrigger>
          <SheetContent className="sm:max-w-md overflow-y-auto">
            <SheetHeader>
              <SheetTitle>Create Sales Order</SheetTitle>
              <SheetDescription>Create a new order for a customer. Add items and shipping details.</SheetDescription>
            </SheetHeader>
            <form onSubmit={handleCreateOrder} className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="customer">Customer</Label>
                <Select value={selectedCustomer} onValueChange={setSelectedCustomer}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select customer" />
                  </SelectTrigger>
                  <SelectContent>
                    {customers.map((customer) => (
                      <SelectItem key={customer.id} value={customer.id}>
                        {customer.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="items">Items</Label>
                <div className="flex gap-2">
                  <Select value={selectedProduct} onValueChange={setSelectedProduct}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select product" />
                    </SelectTrigger>
                    <SelectContent>
                      {products
                        .filter((p) => p.stock > 0)
                        .map((product) => (
                          <SelectItem key={product.id} value={product.id}>
                            {product.name} - Stock: {product.stock}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                  <Input
                    id="quantity"
                    type="number"
                    min="1"
                    value={quantity}
                    onChange={(e) => setQuantity(Number.parseInt(e.target.value) || 1)}
                    className="w-24"
                  />
                  <Button type="button" onClick={handleAddItem} variant="outline">
                    Add
                  </Button>
                </div>
                {orderItems.length > 0 && (
                  <div className="border rounded p-2 space-y-1">
                    {orderItems.map((item, idx) => {
                      const product = products.find((p) => p.id === item.productId)
                      return (
                        <div key={idx} className="flex justify-between text-sm">
                          <span>{product?.name || "Unknown"}</span>
                          <span>
                            {item.quantity} x ${product?.price.toFixed(2) || "0.00"} = $
                            {(item.quantity * (product?.price || 0)).toFixed(2)}
                          </span>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
              <SheetFooter className="mt-4">
                <SheetClose asChild>
                  <Button type="submit">Create Order</Button>
                </SheetClose>
              </SheetFooter>
            </form>
          </SheetContent>
        </Sheet>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="bg-card border-border">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Pending Orders</CardTitle>
            <FileText className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{pendingOrders}</div>
            <p className="text-xs text-muted-foreground">Requires immediate action</p>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">To Ship</CardTitle>
            <FileText className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{toShip}</div>
            <p className="text-xs text-muted-foreground">Ready for fulfillment</p>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Returns</CardTitle>
            <FileText className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{returns}</div>
            <p className="text-xs text-muted-foreground">Processing refunds</p>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle>Recent Orders</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow className="border-border hover:bg-muted/50">
                <TableHead className="text-muted-foreground">Order ID</TableHead>
                <TableHead className="text-muted-foreground">Customer</TableHead>
                <TableHead className="text-muted-foreground">Date</TableHead>
                <TableHead className="text-muted-foreground">Total</TableHead>
                <TableHead className="text-muted-foreground">Status</TableHead>
                <TableHead className="text-muted-foreground text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {salesOrders.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center h-24">
                    No sales orders found.
                  </TableCell>
                </TableRow>
              ) : (
                salesOrders.map((order) => (
                  <TableRow key={order.id} className="border-border hover:bg-muted/50">
                    <TableCell className="font-medium text-foreground">{order.id}</TableCell>
                    <TableCell className="text-foreground">{order.customerName}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {new Date(order.date).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="text-foreground">${order.total.toFixed(2)}</TableCell>
                    <TableCell>
                      <Badge
                        variant="secondary"
                        className={
                          order.status === "Delivered"
                            ? "bg-emerald-500/15 text-emerald-500"
                            : order.status === "Shipped"
                              ? "bg-blue-500/15 text-blue-500"
                              : order.status === "Processing"
                                ? "bg-primary/15 text-primary"
                                : "bg-amber-500/15 text-amber-500"
                        }
                      >
                        {order.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Select
                        value={order.status}
                        onValueChange={(value) =>
                          updateSalesOrderStatus(
                            order.id,
                            value as "Pending" | "Processing" | "Shipped" | "Delivered" | "Cancelled"
                          )
                        }
                      >
                        <SelectTrigger className="w-32">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Pending">Pending</SelectItem>
                          <SelectItem value="Processing">Processing</SelectItem>
                          <SelectItem value="Shipped">Shipped</SelectItem>
                          <SelectItem value="Delivered">Delivered</SelectItem>
                          <SelectItem value="Cancelled">Cancelled</SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
