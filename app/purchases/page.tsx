"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Plus, Truck, AlertCircle, CheckCircle2 } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/components/ui/use-toast"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useStock } from "@/lib/stock-context"

export default function PurchasesPage() {
  const { purchaseOrders, suppliers, products, addPurchaseOrder, updatePurchaseOrderStatus, isLoading } = useStock()
  const { toast } = useToast()
  const [isNewPOOpen, setIsNewPOOpen] = useState(false)
  const [selectedSupplier, setSelectedSupplier] = useState("")
  const [orderItems, setOrderItems] = useState<Array<{ productId: string; quantity: number }>>([])
  const [selectedProduct, setSelectedProduct] = useState("")
  const [quantity, setQuantity] = useState(1)

  // Calculate statistics from real data
  const pendingApprovals = purchaseOrders.filter((po) => po.status === "Draft").length
  const ordered = purchaseOrders.filter((po) => po.status === "Ordered").length
  const receivedToday = purchaseOrders.filter(
    (po) => po.status === "Received" && new Date(po.date).toDateString() === new Date().toDateString()
  ).length

  const handleAddItem = () => {
    if (selectedProduct && quantity > 0) {
      const product = products.find((p) => p.id === selectedProduct)
      if (product) {
        setOrderItems([...orderItems, { productId: selectedProduct, quantity }])
        setSelectedProduct("")
        setQuantity(1)
        toast({
          title: "Item Added",
          description: `${product.name} added to order.`,
        })
      }
    }
  }

  const handleCreatePO = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedSupplier || orderItems.length === 0) {
      toast({
        title: "Error",
        description: "Please select a supplier and add at least one item.",
        variant: "destructive",
      })
      return
    }

    const supplier = suppliers.find((s) => s.id === selectedSupplier)
    if (!supplier) {
      toast({
        title: "Error",
        description: "Supplier not found.",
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

      await addPurchaseOrder({
        supplierId: selectedSupplier,
        supplierName: supplier.name,
        date: new Date().toISOString(),
        status: "Draft",
        items,
        total,
      })

      setIsNewPOOpen(false)
      setSelectedSupplier("")
      setOrderItems([])
      toast({
        title: "Purchase Order Created",
        description: "PO created successfully.",
      })
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to create purchase order.",
        variant: "destructive",
      })
    }
  }

  const handleStatusUpdate = async (id: string, newStatus: "Draft" | "Ordered" | "Received" | "Cancelled") => {
    try {
      await updatePurchaseOrderStatus(id, newStatus)
      toast({
        title: "Status Updated",
        description: `Purchase order status updated to ${newStatus}.`,
      })
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update status.",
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
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Purchase Orders</h1>
          <p className="text-muted-foreground">Manage supplier orders and receipts.</p>
        </div>

        <Dialog open={isNewPOOpen} onOpenChange={setIsNewPOOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2 bg-primary hover:bg-primary/90">
              <Plus className="h-4 w-4" /> Create Purchase Order
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>New Purchase Order</DialogTitle>
              <DialogDescription>Initiate a new order from a supplier.</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleCreatePO} className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="supplier" className="text-right">
                  Supplier
                </Label>
                <Select value={selectedSupplier} onValueChange={setSelectedSupplier}>
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Select supplier" />
                  </SelectTrigger>
                  <SelectContent>
                    {suppliers.map((supplier) => (
                      <SelectItem key={supplier.id} value={supplier.id}>
                        {supplier.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-4 items-center gap-4">
                <Label className="text-right">Items</Label>
                <div className="col-span-3 space-y-2">
                  <div className="flex gap-2">
                    <Select value={selectedProduct} onValueChange={setSelectedProduct}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select product" />
                      </SelectTrigger>
                      <SelectContent>
                        {products.map((product) => (
                          <SelectItem key={product.id} value={product.id}>
                            {product.name} - ${product.price.toFixed(2)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Input
                      type="number"
                      min="1"
                      value={quantity}
                      onChange={(e) => setQuantity(Number.parseInt(e.target.value) || 1)}
                      className="w-24"
                      placeholder="Qty"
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
              </div>

              <DialogFooter>
                <Button type="submit">Create PO</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="bg-card border-border">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Pending Approvals</CardTitle>
            <AlertCircle className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{pendingApprovals}</div>
            <p className="text-xs text-muted-foreground">Orders awaiting authorization</p>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Expected Deliveries</CardTitle>
            <Truck className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{ordered}</div>
            <p className="text-xs text-muted-foreground">Orders placed</p>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Received Today</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{receivedToday}</div>
            <p className="text-xs text-muted-foreground">Items processed into inventory</p>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle>Purchase Order History</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow className="border-border hover:bg-muted/50">
                <TableHead className="text-muted-foreground">PO Number</TableHead>
                <TableHead className="text-muted-foreground">Supplier</TableHead>
                <TableHead className="text-muted-foreground">Date</TableHead>
                <TableHead className="text-muted-foreground">Items</TableHead>
                <TableHead className="text-muted-foreground">Total Amount</TableHead>
                <TableHead className="text-muted-foreground">Status</TableHead>
                <TableHead className="text-muted-foreground text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {purchaseOrders.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center h-24">
                    No purchase orders found.
                  </TableCell>
                </TableRow>
              ) : (
                purchaseOrders.map((po) => (
                  <TableRow key={po.id} className="border-border hover:bg-muted/50">
                    <TableCell className="font-medium text-foreground">{po.id}</TableCell>
                    <TableCell className="text-foreground">{po.supplierName}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {new Date(po.date).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="text-foreground">{po.items.length}</TableCell>
                    <TableCell className="text-foreground">${po.total.toFixed(2)}</TableCell>
                    <TableCell>
                      <Badge
                        variant="secondary"
                        className={
                          po.status === "Received"
                            ? "bg-emerald-500/15 text-emerald-500"
                            : po.status === "Ordered"
                              ? "bg-blue-500/15 text-blue-500"
                              : po.status === "Draft"
                                ? "bg-amber-500/15 text-amber-500"
                                : "bg-muted text-muted-foreground"
                        }
                      >
                        {po.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Select
                        value={po.status}
                        onValueChange={(value) =>
                          handleStatusUpdate(po.id, value as "Draft" | "Ordered" | "Received" | "Cancelled")
                        }
                      >
                        <SelectTrigger className="w-32">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Draft">Draft</SelectItem>
                          <SelectItem value="Ordered">Ordered</SelectItem>
                          <SelectItem value="Received">Received</SelectItem>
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
