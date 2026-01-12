"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect, useCallback } from "react"

// Types
export type Product = {
  id: string
  name: string
  sku: string
  category: string
  stock: number
  price: number
  status: "In Stock" | "Low Stock" | "Out of Stock"
  lastUpdated: string
  createdAt?: string
}

export type Customer = {
  id: string
  name: string
  email: string
  phone: string
  address: string
  totalOrders: number
  totalSpent: number
  createdAt?: string
  updatedAt?: string
}

export type Supplier = {
  id: string
  name: string
  contactPerson: string
  email: string
  phone: string
  address: string
  rating: number
  createdAt?: string
  updatedAt?: string
}

export type OrderItem = {
  id?: string
  productId: string
  productName: string
  quantity: number
  price: number
}

export type SalesOrder = {
  id: string
  customerId: string
  customerName: string
  date: string
  status: "Pending" | "Processing" | "Shipped" | "Delivered" | "Cancelled"
  total: number
  items: OrderItem[]
  createdAt?: string
  updatedAt?: string
}

export type PurchaseOrder = {
  id: string
  supplierId: string
  supplierName: string
  date: string
  status: "Draft" | "Ordered" | "Received" | "Cancelled"
  total: number
  items: OrderItem[]
  createdAt?: string
  updatedAt?: string
}

type StockContextType = {
  products: Product[]
  customers: Customer[]
  suppliers: Supplier[]
  salesOrders: SalesOrder[]
  purchaseOrders: PurchaseOrder[]
  isLoading: boolean
  addProduct: (product: Omit<Product, "id" | "lastUpdated">) => Promise<void>
  updateProduct: (id: string, product: Partial<Product>) => Promise<void>
  deleteProduct: (id: string) => Promise<void>
  addCustomer: (customer: Omit<Customer, "id" | "totalOrders" | "totalSpent">) => Promise<void>
  updateCustomer: (id: string, customer: Partial<Customer>) => Promise<void>
  deleteCustomer: (id: string) => Promise<void>
  addSupplier: (supplier: Omit<Supplier, "id">) => Promise<void>
  updateSupplier: (id: string, supplier: Partial<Supplier>) => Promise<void>
  deleteSupplier: (id: string) => Promise<void>
  addSalesOrder: (order: Omit<SalesOrder, "id">) => Promise<void>
  updateSalesOrderStatus: (id: string, status: SalesOrder["status"]) => Promise<void>
  addPurchaseOrder: (order: Omit<PurchaseOrder, "id">) => Promise<void>
  updatePurchaseOrderStatus: (id: string, status: PurchaseOrder["status"]) => Promise<void>
  refreshData: () => Promise<void>
}

const StockContext = createContext<StockContextType | undefined>(undefined)

// Helper function to convert Decimal to number
const toNumber = (value: any): number => {
  if (typeof value === 'number') return value
  if (typeof value === 'string') return parseFloat(value)
  if (value && typeof value === 'object' && 'toNumber' in value) return value.toNumber()
  return 0
}

// Helper function to format date
const formatDate = (date: string | Date): string => {
  if (!date) return new Date().toISOString().split('T')[0]
  const d = typeof date === 'string' ? new Date(date) : date
  return d.toISOString().split('T')[0]
}

export function StockProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>([])
  const [customers, setCustomers] = useState<Customer[]>([])
  const [suppliers, setSuppliers] = useState<Supplier[]>([])
  const [salesOrders, setSalesOrders] = useState<SalesOrder[]>([])
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>([])
  const [isLoading, setIsLoading] = useState(true)

  // Fetch all data from API
  const fetchData = useCallback(async () => {
    try {
      setIsLoading(true)
      const [productsRes, customersRes, suppliersRes, salesRes, purchasesRes] = await Promise.all([
        fetch('/api/products'),
        fetch('/api/customers'),
        fetch('/api/suppliers'),
        fetch('/api/sales-orders'),
        fetch('/api/purchase-orders'),
      ])

      if (productsRes.ok) {
        const productsData = await productsRes.json()
        setProducts(
          productsData.map((p: any) => ({
            ...p,
            price: toNumber(p.price),
            lastUpdated: formatDate(p.lastUpdated || p.updatedAt || p.createdAt),
          }))
        )
      }

      if (customersRes.ok) {
        const customersData = await customersRes.json()
        setCustomers(
          customersData.map((c: any) => ({
            ...c,
            totalSpent: toNumber(c.totalSpent),
          }))
        )
      }

      if (suppliersRes.ok) {
        const suppliersData = await suppliersRes.json()
        setSuppliers(
          suppliersData.map((s: any) => ({
            ...s,
            rating: toNumber(s.rating),
          }))
        )
      }

      if (salesRes.ok) {
        const salesData = await salesRes.json()
        setSalesOrders(
          salesData.map((o: any) => ({
            ...o,
            total: toNumber(o.total),
            date: formatDate(o.date || o.createdAt),
            items: o.items?.map((item: any) => ({
              ...item,
              price: toNumber(item.price),
            })) || [],
          }))
        )
      }

      if (purchasesRes.ok) {
        const purchasesData = await purchasesRes.json()
        setPurchaseOrders(
          purchasesData.map((o: any) => ({
            ...o,
            total: toNumber(o.total),
            date: formatDate(o.date || o.createdAt),
            items: o.items?.map((item: any) => ({
              ...item,
              price: toNumber(item.price),
            })) || [],
          }))
        )
      }
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setIsLoading(false)
    }
  }, [])

  // Load data on mount
  useEffect(() => {
    fetchData()
  }, [fetchData])

  const refreshData = useCallback(async () => {
    await fetchData()
  }, [fetchData])

  const addProduct = async (product: Omit<Product, "id" | "lastUpdated">) => {
    try {
      const response = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(product),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to add product')
      }

      const newProduct = await response.json()
      setProducts((prev) => [
        ...prev,
        {
          ...newProduct,
          price: toNumber(newProduct.price),
          lastUpdated: formatDate(newProduct.lastUpdated || newProduct.updatedAt || newProduct.createdAt),
        },
      ])
    } catch (error) {
      console.error('Error adding product:', error)
      throw error
    }
  }

  const updateProduct = async (id: string, updatedProduct: Partial<Product>) => {
    try {
      const response = await fetch(`/api/products/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedProduct),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to update product')
      }

      const updated = await response.json()
      setProducts((prev) =>
        prev.map((p) =>
          p.id === id
            ? {
                ...updated,
                price: toNumber(updated.price),
                lastUpdated: formatDate(updated.lastUpdated || updated.updatedAt || updated.createdAt),
              }
            : p
        )
      )
    } catch (error) {
      console.error('Error updating product:', error)
      throw error
    }
  }

  const deleteProduct = async (id: string) => {
    try {
      const response = await fetch(`/api/products/${id}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to delete product')
      }

      setProducts((prev) => prev.filter((p) => p.id !== id))
    } catch (error) {
      console.error('Error deleting product:', error)
      throw error
    }
  }

  const addCustomer = async (customer: Omit<Customer, "id" | "totalOrders" | "totalSpent">) => {
    try {
      const response = await fetch('/api/customers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(customer),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to add customer')
      }

      const newCustomer = await response.json()
      setCustomers((prev) => [
        ...prev,
        {
          ...newCustomer,
          totalSpent: toNumber(newCustomer.totalSpent),
        },
      ])
    } catch (error) {
      console.error('Error adding customer:', error)
      throw error
    }
  }

  const updateCustomer = async (id: string, updatedCustomer: Partial<Customer>) => {
    try {
      const response = await fetch(`/api/customers/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedCustomer),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to update customer')
      }

      const updated = await response.json()
      setCustomers((prev) =>
        prev.map((c) =>
          c.id === id
            ? {
                ...updated,
                totalSpent: toNumber(updated.totalSpent),
              }
            : c
        )
      )
    } catch (error) {
      console.error('Error updating customer:', error)
      throw error
    }
  }

  const deleteCustomer = async (id: string) => {
    try {
      const response = await fetch(`/api/customers/${id}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to delete customer')
      }

      setCustomers((prev) => prev.filter((c) => c.id !== id))
    } catch (error) {
      console.error('Error deleting customer:', error)
      throw error
    }
  }

  const addSupplier = async (supplier: Omit<Supplier, "id">) => {
    try {
      const response = await fetch('/api/suppliers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(supplier),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to add supplier')
      }

      const newSupplier = await response.json()
      setSuppliers((prev) => [
        ...prev,
        {
          ...newSupplier,
          rating: toNumber(newSupplier.rating),
        },
      ])
    } catch (error) {
      console.error('Error adding supplier:', error)
      throw error
    }
  }

  const updateSupplier = async (id: string, updatedSupplier: Partial<Supplier>) => {
    try {
      const response = await fetch(`/api/suppliers/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedSupplier),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to update supplier')
      }

      const updated = await response.json()
      setSuppliers((prev) =>
        prev.map((s) =>
          s.id === id
            ? {
                ...updated,
                rating: toNumber(updated.rating),
              }
            : s
        )
      )
    } catch (error) {
      console.error('Error updating supplier:', error)
      throw error
    }
  }

  const deleteSupplier = async (id: string) => {
    try {
      const response = await fetch(`/api/suppliers/${id}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to delete supplier')
      }

      setSuppliers((prev) => prev.filter((s) => s.id !== id))
    } catch (error) {
      console.error('Error deleting supplier:', error)
      throw error
    }
  }

  const addSalesOrder = async (order: Omit<SalesOrder, "id">) => {
    try {
      const response = await fetch('/api/sales-orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(order),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to add sales order')
      }

      const newOrder = await response.json()
      setSalesOrders((prev) => [
        ...prev,
        {
          ...newOrder,
          total: toNumber(newOrder.total),
          date: formatDate(newOrder.date || newOrder.createdAt),
          items: newOrder.items?.map((item: any) => ({
            ...item,
            price: toNumber(item.price),
          })) || [],
        },
      ])

      // Refresh products and customers to get updated stock and stats
      await refreshData()
    } catch (error) {
      console.error('Error adding sales order:', error)
      throw error
    }
  }

  const updateSalesOrderStatus = async (id: string, status: SalesOrder["status"]) => {
    try {
      const response = await fetch(`/api/sales-orders/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to update sales order status')
      }

      const updated = await response.json()
      setSalesOrders((prev) =>
        prev.map((o) =>
          o.id === id
            ? {
                ...updated,
                total: toNumber(updated.total),
                date: formatDate(updated.date || updated.createdAt),
                items: updated.items?.map((item: any) => ({
                  ...item,
                  price: toNumber(item.price),
                })) || [],
              }
            : o
        )
      )
    } catch (error) {
      console.error('Error updating sales order status:', error)
      throw error
    }
  }

  const addPurchaseOrder = async (order: Omit<PurchaseOrder, "id">) => {
    try {
      const response = await fetch('/api/purchase-orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(order),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to add purchase order')
      }

      const newOrder = await response.json()
      setPurchaseOrders((prev) => [
        ...prev,
        {
          ...newOrder,
          total: toNumber(newOrder.total),
          date: formatDate(newOrder.date || newOrder.createdAt),
          items: newOrder.items?.map((item: any) => ({
            ...item,
            price: toNumber(item.price),
          })) || [],
        },
      ])
    } catch (error) {
      console.error('Error adding purchase order:', error)
      throw error
    }
  }

  const updatePurchaseOrderStatus = async (id: string, status: PurchaseOrder["status"]) => {
    try {
      const response = await fetch(`/api/purchase-orders/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to update purchase order status')
      }

      const updated = await response.json()
      setPurchaseOrders((prev) =>
        prev.map((o) =>
          o.id === id
            ? {
                ...updated,
                total: toNumber(updated.total),
                date: formatDate(updated.date || updated.createdAt),
                items: updated.items?.map((item: any) => ({
                  ...item,
                  price: toNumber(item.price),
                })) || [],
              }
            : o
        )
      )

      // If status changed to "Received", refresh products to get updated stock
      if (status === 'Received') {
        await refreshData()
      }
    } catch (error) {
      console.error('Error updating purchase order status:', error)
      throw error
    }
  }

  return (
    <StockContext.Provider
      value={{
        products,
        customers,
        suppliers,
        salesOrders,
        purchaseOrders,
        isLoading,
        addProduct,
        updateProduct,
        deleteProduct,
        addCustomer,
        updateCustomer,
        deleteCustomer,
        addSupplier,
        updateSupplier,
        deleteSupplier,
        addSalesOrder,
        updateSalesOrderStatus,
        addPurchaseOrder,
        updatePurchaseOrderStatus,
        refreshData,
      }}
    >
      {children}
    </StockContext.Provider>
  )
}

export function useStock() {
  const context = useContext(StockContext)
  if (context === undefined) {
    throw new Error("useStock must be used within a StockProvider")
  }
  return context
}
