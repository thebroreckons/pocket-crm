import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { getAuthUser, handleApiError } from '@/lib/api-helpers'

const createContactSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  email: z.string().email().optional().nullable(),
  phone: z.string().optional().nullable(),
  company: z.string().optional().nullable(),
  title: z.string().optional().nullable(),
  tags: z.array(z.string()).optional(),
  notes: z.string().optional().nullable(),
  customFields: z.record(z.string(), z.any()).optional(),
})

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser()
    const { searchParams } = new URL(request.url)
    const search = searchParams.get('search') || ''

    const contacts = await prisma.contact.findMany({
      where: {
        userId: user.id,
        ...(search
          ? {
              OR: [
                { firstName: { contains: search } },
                { lastName: { contains: search } },
                { email: { contains: search } },
                { company: { contains: search } },
              ],
            }
          : {}),
      },
      include: {
        deals: { select: { id: true, name: true, value: true, stage: true } },
        _count: { select: { activities: true } },
      },
      orderBy: { updatedAt: 'desc' },
    })

    return NextResponse.json(contacts)
  } catch (error) {
    return handleApiError(error)
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser()
    const body = await request.json()
    const data = createContactSchema.parse(body)

    const contact = await prisma.contact.create({
      data: {
        ...data,
        userId: user.id,
        tags: JSON.stringify(data.tags || []),
        customFields: JSON.stringify(data.customFields || {}),
      },
    })

    return NextResponse.json(contact, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues }, { status: 400 })
    }
    return handleApiError(error)
  }
}
