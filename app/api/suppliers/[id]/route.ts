import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { z } from 'zod'

const updateSupplierSchema = z.object({
  name: z.string().min(1).optional(),
  contactPerson: z.string().min(1).optional(),
  email: z.string().email().optional(),
  phone: z.string().min(1).optional(),
  address: z.string().min(1).optional(),
  rating: z.number().min(0).max(5).optional(),
})

// GET /api/suppliers/[id] - Get a single supplier
export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const supplier = await prisma.supplier.findUnique({
      where: { id: params.id },
    })

    if (!supplier) {
      return NextResponse.json({ error: 'Supplier not found' }, { status: 404 })
    }

    return NextResponse.json(supplier)
  } catch (error) {
    console.error('Error fetching supplier:', error)
    return NextResponse.json({ error: 'Failed to fetch supplier' }, { status: 500 })
  }
}

// PATCH /api/suppliers/[id] - Update a supplier
export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await request.json()
    const validatedData = updateSupplierSchema.parse(body)

    // If email is being updated, check if it already exists
    if (validatedData.email) {
      const existingSupplier = await prisma.supplier.findUnique({
        where: { email: validatedData.email },
      })

      if (existingSupplier && existingSupplier.id !== params.id) {
        return NextResponse.json({ error: 'Email already exists' }, { status: 400 })
      }
    }

    const supplier = await prisma.supplier.update({
      where: { id: params.id },
      data: validatedData,
    })

    return NextResponse.json(supplier)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 })
    }
    if ((error as any).code === 'P2025') {
      return NextResponse.json({ error: 'Supplier not found' }, { status: 404 })
    }
    console.error('Error updating supplier:', error)
    return NextResponse.json({ error: 'Failed to update supplier' }, { status: 500 })
  }
}

// DELETE /api/suppliers/[id] - Delete a supplier
export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await prisma.supplier.delete({
      where: { id: params.id },
    })

    return NextResponse.json({ message: 'Supplier deleted successfully' })
  } catch (error) {
    if ((error as any).code === 'P2025') {
      return NextResponse.json({ error: 'Supplier not found' }, { status: 404 })
    }
    console.error('Error deleting supplier:', error)
    return NextResponse.json({ error: 'Failed to delete supplier' }, { status: 500 })
  }
}



