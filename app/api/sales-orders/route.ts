import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { z } from 'zod'

const orderItemSchema = z.object({
  productId: z.string(),
  productName: z.string(),
  quantity: z.number().int().min(1),
  price: z.number().min(0),
})

const salesOrderSchema = z.object({
  customerId: z.string(),
  customerName: z.string(),
  date: z.string().optional(),
  status: z.enum(['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled']).optional(),
  items: z.array(orderItemSchema).min(1),
})

// GET /api/sales-orders - Get all sales orders
export async function GET() {
  try {
    const orders = await prisma.salesOrder.findMany({
      include: {
        items: true,
      },
      orderBy: { createdAt: 'desc' },
    })
    return NextResponse.json(orders)
  } catch (error) {
    console.error('Error fetching sales orders:', error)
    return NextResponse.json({ error: 'Failed to fetch sales orders' }, { status: 500 })
  }
}

// POST /api/sales-orders - Create a new sales order
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = salesOrderSchema.parse(body)

    // Calculate total
    const total = validatedData.items.reduce((sum, item) => sum + item.price * item.quantity, 0)

    // Verify customer exists
    const customer = await prisma.customer.findUnique({
      where: { id: validatedData.customerId },
    })

    if (!customer) {
      return NextResponse.json({ error: 'Customer not found' }, { status: 404 })
    }

    // Create sales order
    const order = await prisma.salesOrder.create({
      data: {
        customerId: validatedData.customerId,
        customerName: validatedData.customerName,
        date: validatedData.date ? new Date(validatedData.date) : new Date(),
        status: validatedData.status || 'Pending',
        total,
        items: {
          create: validatedData.items.map((item) => ({
            productId: item.productId,
            productName: item.productName,
            quantity: item.quantity,
            price: item.price,
          })),
        },
      },
      include: {
        items: true,
      },
    })

    // Update product stock
    for (const item of validatedData.items) {
      const product = await prisma.product.findUnique({
        where: { id: item.productId },
      })

      if (product) {
        const newStock = Math.max(0, product.stock - item.quantity)
        const newStatus =
          newStock === 0 ? 'Out of Stock' : newStock < 10 ? 'Low Stock' : 'In Stock'

        await prisma.product.update({
          where: { id: item.productId },
          data: {
            stock: newStock,
            status: newStatus,
          },
        })
      }
    }

    // Update customer stats
    await prisma.customer.update({
      where: { id: validatedData.customerId },
      data: {
        totalOrders: { increment: 1 },
        totalSpent: { increment: total },
      },
    })

    return NextResponse.json(order, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 })
    }
    console.error('Error creating sales order:', error)
    return NextResponse.json({ error: 'Failed to create sales order' }, { status: 500 })
  }
}

