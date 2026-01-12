import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { z } from 'zod'

const updateStatusSchema = z.object({
  status: z.enum(['Draft', 'Ordered', 'Received', 'Cancelled']),
})

// GET /api/purchase-orders/[id] - Get a single purchase order
export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const order = await prisma.purchaseOrder.findUnique({
      where: { id: params.id },
      include: {
        items: true,
      },
    })

    if (!order) {
      return NextResponse.json({ error: 'Purchase order not found' }, { status: 404 })
    }

    return NextResponse.json(order)
  } catch (error) {
    console.error('Error fetching purchase order:', error)
    return NextResponse.json({ error: 'Failed to fetch purchase order' }, { status: 500 })
  }
}

// PATCH /api/purchase-orders/[id] - Update purchase order status
export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await request.json()
    const validatedData = updateStatusSchema.parse(body)

    // Get the current order to check if status is changing to "Received"
    const currentOrder = await prisma.purchaseOrder.findUnique({
      where: { id: params.id },
      include: {
        items: true,
      },
    })

    if (!currentOrder) {
      return NextResponse.json({ error: 'Purchase order not found' }, { status: 404 })
    }

    // If status is changing to "Received" and it wasn't "Received" before, update stock
    if (validatedData.status === 'Received' && currentOrder.status !== 'Received') {
      for (const item of currentOrder.items) {
        const product = await prisma.product.findUnique({
          where: { id: item.productId },
        })

        if (product) {
          const newStock = product.stock + item.quantity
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
    }

    // Update the order status
    const order = await prisma.purchaseOrder.update({
      where: { id: params.id },
      data: {
        status: validatedData.status,
      },
      include: {
        items: true,
      },
    })

    return NextResponse.json(order)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 })
    }
    if ((error as any).code === 'P2025') {
      return NextResponse.json({ error: 'Purchase order not found' }, { status: 404 })
    }
    console.error('Error updating purchase order:', error)
    return NextResponse.json({ error: 'Failed to update purchase order' }, { status: 500 })
  }
}

// DELETE /api/purchase-orders/[id] - Delete a purchase order
export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await prisma.purchaseOrder.delete({
      where: { id: params.id },
    })

    return NextResponse.json({ message: 'Purchase order deleted successfully' })
  } catch (error) {
    if ((error as any).code === 'P2025') {
      return NextResponse.json({ error: 'Purchase order not found' }, { status: 404 })
    }
    console.error('Error deleting purchase order:', error)
    return NextResponse.json({ error: 'Failed to delete purchase order' }, { status: 500 })
  }
}



