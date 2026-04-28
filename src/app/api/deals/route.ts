import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { getAuthUser, handleApiError } from '@/lib/api-helpers'

const createDealSchema = z.object({
  contactId: z.string().min(1, 'Contact is required'),
  name: z.string().min(1, 'Deal name is required'),
  value: z.number().min(0).optional(),
  stage: z.enum(['lead', 'qualified', 'proposal', 'negotiation', 'closed_won', 'closed_lost']).optional(),
  probability: z.number().min(0).max(100).optional(),
  expectedClose: z.string().datetime().optional().nullable(),
  notes: z.string().optional().nullable(),
})

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser()
    const { searchParams } = new URL(request.url)
    const stage = searchParams.get('stage') || ''

    const deals = await prisma.deal.findMany({
      where: {
        userId: user.id,
        ...(stage ? { stage } : {}),
      },
      include: {
        contact: {
          select: { id: true, firstName: true, lastName: true, company: true },
        },
        _count: { select: { activities: true } },
      },
      orderBy: { updatedAt: 'desc' },
    })

    return NextResponse.json(deals)
  } catch (error) {
    return handleApiError(error)
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser()
    const body = await request.json()
    const data = createDealSchema.parse(body)

    // Verify contact belongs to user
    const contact = await prisma.contact.findFirst({
      where: { id: data.contactId, userId: user.id },
    })

    if (!contact) {
      return NextResponse.json({ error: 'Contact not found' }, { status: 404 })
    }

    const deal = await prisma.deal.create({
      data: {
        ...data,
        userId: user.id,
        expectedClose: data.expectedClose ? new Date(data.expectedClose) : null,
      },
      include: {
        contact: {
          select: { id: true, firstName: true, lastName: true, company: true },
        },
      },
    })

    return NextResponse.json(deal, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues }, { status: 400 })
    }
    return handleApiError(error)
  }
}
