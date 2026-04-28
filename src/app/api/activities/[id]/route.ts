import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { getAuthUser, handleApiError } from '@/lib/api-helpers'

const updateActivitySchema = z.object({
  contactId: z.string().optional().nullable(),
  dealId: z.string().optional().nullable(),
  type: z.enum(['call', 'email', 'meeting', 'note', 'task']).optional(),
  subject: z.string().min(1).optional(),
  body: z.string().optional().nullable(),
  completed: z.boolean().optional(),
  dueDate: z.string().datetime().optional().nullable(),
})

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getAuthUser()
    const body = await request.json()
    const data = updateActivitySchema.parse(body)

    const existing = await prisma.activity.findFirst({
      where: { id: params.id, userId: user.id },
    })

    if (!existing) {
      return NextResponse.json({ error: 'Activity not found' }, { status: 404 })
    }

    // Verify contact belongs to user if changed
    if (data.contactId && data.contactId !== existing.contactId) {
      const contact = await prisma.contact.findFirst({
        where: { id: data.contactId, userId: user.id },
      })
      if (!contact) {
        return NextResponse.json({ error: 'Contact not found' }, { status: 404 })
      }
    }

    // Verify deal belongs to user if changed
    if (data.dealId && data.dealId !== existing.dealId) {
      const deal = await prisma.deal.findFirst({
        where: { id: data.dealId, userId: user.id },
      })
      if (!deal) {
        return NextResponse.json({ error: 'Deal not found' }, { status: 404 })
      }
    }

    const updateData: any = { ...data }
    if (data.dueDate !== undefined) {
      updateData.dueDate = data.dueDate ? new Date(data.dueDate) : null
    }

    const activity = await prisma.activity.update({
      where: { id: params.id },
      data: updateData,
      include: {
        contact: {
          select: { id: true, firstName: true, lastName: true },
        },
        deal: {
          select: { id: true, name: true },
        },
      },
    })

    return NextResponse.json(activity)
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

    const existing = await prisma.activity.findFirst({
      where: { id: params.id, userId: user.id },
    })

    if (!existing) {
      return NextResponse.json({ error: 'Activity not found' }, { status: 404 })
    }

    await prisma.activity.delete({ where: { id: params.id } })

    return NextResponse.json({ success: true })
  } catch (error) {
    return handleApiError(error)
  }
}
