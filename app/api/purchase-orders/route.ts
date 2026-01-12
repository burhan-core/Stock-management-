import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { z } from 'zod'

const orderItemSchema = z.object({
  productId: z.string(),
  productName: z.string(),
  quantity: z.number().int().min(1),
  price: z.number().min(0),
})

const purchaseOrderSchema = z.object({
  supplierId: z.string(),
  supplierName: z.string(),
  date: z.string().optional(),
  status: z.enum(['Draft', 'Ordered', 'Received', 'Cancelled']).optional(),
  items: z.array(orderItemSchema).min(1),
})

// GET /api/purchase-orders - Get all purchase orders
export async function GET() {
  try {
    const orders = await prisma.purchaseOrder.findMany({
      include: {
        items: true,
      },
      orderBy: { createdAt: 'desc' },
    })
    return NextResponse.json(orders)
  } catch (error) {
    console.error('Error fetching purchase orders:', error)
    return NextResponse.json({ error: 'Failed to fetch purchase orders' }, { status: 500 })
  }
}

// POST /api/purchase-orders - Create a new purchase order
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = purchaseOrderSchema.parse(body)

    // Calculate total
    const total = validatedData.items.reduce((sum, item) => sum + item.price * item.quantity, 0)

    // Verify supplier exists
    const supplier = await prisma.supplier.findUnique({
      where: { id: validatedData.supplierId },
    })

    if (!supplier) {
      return NextResponse.json({ error: 'Supplier not found' }, { status: 404 })
    }

    // Create purchase order
    const order = await prisma.purchaseOrder.create({
      data: {
        supplierId: validatedData.supplierId,
        supplierName: validatedData.supplierName,
        date: validatedData.date ? new Date(validatedData.date) : new Date(),
        status: validatedData.status || 'Draft',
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

    return NextResponse.json(order, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 })
    }
    console.error('Error creating purchase order:', error)
    return NextResponse.json({ error: 'Failed to create purchase order' }, { status: 500 })
  }
}

