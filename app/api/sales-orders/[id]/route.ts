import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { z } from 'zod'

const updateStatusSchema = z.object({
  status: z.enum(['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled']),
})

// GET /api/sales-orders/[id] - Get a single sales order
export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const order = await prisma.salesOrder.findUnique({
      where: { id: params.id },
      include: {
        items: true,
      },
    })

    if (!order) {
      return NextResponse.json({ error: 'Sales order not found' }, { status: 404 })
    }

    return NextResponse.json(order)
  } catch (error) {
    console.error('Error fetching sales order:', error)
    return NextResponse.json({ error: 'Failed to fetch sales order' }, { status: 500 })
  }
}

// PATCH /api/sales-orders/[id] - Update sales order status
export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await request.json()
    const validatedData = updateStatusSchema.parse(body)

    const order = await prisma.salesOrder.update({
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
      return NextResponse.json({ error: 'Sales order not found' }, { status: 404 })
    }
    console.error('Error updating sales order:', error)
    return NextResponse.json({ error: 'Failed to update sales order' }, { status: 500 })
  }
}

// DELETE /api/sales-orders/[id] - Delete a sales order
export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await prisma.salesOrder.delete({
      where: { id: params.id },
    })

    return NextResponse.json({ message: 'Sales order deleted successfully' })
  } catch (error) {
    if ((error as any).code === 'P2025') {
      return NextResponse.json({ error: 'Sales order not found' }, { status: 404 })
    }
    console.error('Error deleting sales order:', error)
    return NextResponse.json({ error: 'Failed to delete sales order' }, { status: 500 })
  }
}



