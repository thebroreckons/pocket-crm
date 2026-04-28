import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { getAuthUser, handleApiError } from '@/lib/api-helpers'

const updateContactSchema = z.object({
  firstName: z.string().min(1).optional(),
  lastName: z.string().min(1).optional(),
  email: z.string().email().optional().nullable(),
  phone: z.string().optional().nullable(),
  company: z.string().optional().nullable(),
  title: z.string().optional().nullable(),
  tags: z.array(z.string()).optional(),
  notes: z.string().optional().nullable(),
  customFields: z.record(z.string(), z.any()).optional(),
  lastContacted: z.string().datetime().optional().nullable(),
})

export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getAuthUser()

    const contact = await prisma.contact.findFirst({
      where: { id: params.id, userId: user.id },
      include: {
        deals: true,
        activities: { orderBy: { createdAt: 'desc' }, take: 20 },
      },
    })

    if (!contact) {
      return NextResponse.json({ error: 'Contact not found' }, { status: 404 })
    }

    return NextResponse.json(contact)
  } catch (error) {
    return handleApiError(error)
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getAuthUser()
    const body = await request.json()
    const data = updateContactSchema.parse(body)

    const existing = await prisma.contact.findFirst({
      where: { id: params.id, userId: user.id },
    })

    if (!existing) {
      return NextResponse.json({ error: 'Contact not found' }, { status: 404 })
    }

    const updateData: any = { ...data }
    if (data.tags !== undefined) updateData.tags = JSON.stringify(data.tags)
    if (data.customFields !== undefined) updateData.customFields = JSON.stringify(data.customFields)
    if (data.lastContacted !== undefined) {
      updateData.lastContacted = data.lastContacted ? new Date(data.lastContacted) : null
    }

    const contact = await prisma.contact.update({
      where: { id: params.id },
      data: updateData,
    })

    return NextResponse.json(contact)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues }, { status: 400 })
    }
    return handleApiError(error)
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getAuthUser()

    const existing = await prisma.contact.findFirst({
      where: { id: params.id, userId: user.id },
    })

    if (!existing) {
      return NextResponse.json({ error: 'Contact not found' }, { status: 404 })
    }

    await prisma.contact.delete({ where: { id: params.id } })

    return NextResponse.json({ success: true })
  } catch (error) {
    return handleApiError(error)
  }
}
