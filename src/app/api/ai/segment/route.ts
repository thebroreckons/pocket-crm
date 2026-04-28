import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import OpenAI from 'openai'
import { prisma } from '@/lib/prisma'
import { getAuthUser, handleApiError } from '@/lib/api-helpers'

const segmentRequestSchema = z.object({
  criteria: z.enum(['industry', 'engagement', 'value', 'stage']).optional(),
  maxContacts: z.number().min(10).max(500).optional(),
})

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser()
    const body = await request.json()
    const { criteria = 'industry', maxContacts = 200 } =
      segmentRequestSchema.parse(body)

    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: 'OpenAI API key not configured' },
        { status: 500 }
      )
    }

    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

    // Fetch contacts with deal data
    const contacts = await prisma.contact.findMany({
      where: { userId: user.id },
      take: maxContacts,
      orderBy: { updatedAt: 'desc' },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        company: true,
        title: true,
        tags: true,
        lastContacted: true,
        createdAt: true,
        deals: {
          select: { id: true, name: true, value: true, stage: true },
        },
        _count: { select: { activities: true } },
      },
    })

    if (contacts.length < 5) {
      return NextResponse.json({
        segments: [
          {
            name: 'All Contacts',
            criteria,
            count: contacts.length,
            contactIds: contacts.map((c) => c.id),
            description: 'All contacts (need more data for segmentation)',
          },
        ],
        generatedAt: new Date().toISOString(),
      })
    }

    // Build a compact representation
    const contactSummary = contacts.map((c) => ({
      id: c.id,
      name: `${c.firstName} ${c.lastName}`,
      company: c.company || 'Unknown',
      title: c.title || 'Unknown',
      tags: JSON.parse(c.tags || '[]'),
      totalDealValue: c.deals.reduce((sum, d) => sum + d.value, 0),
      dealCount: c.deals.length,
      activeDeals: c.deals.filter((d) => !['closed_won', 'closed_lost'].includes(d.stage)).length,
      activityCount: c._count.activities,
      lastContacted: c.lastContacted,
      createdAt: c.createdAt,
    }))

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: `You are a CRM segmentation expert. Group the provided contacts into meaningful segments based on the criteria: "${criteria}". 
For each segment, provide: name, description, and contactIds (array of contact IDs belonging to this segment).
Return a JSON object: { "segments": [{ "name": "...", "description": "...", "contactIds": [...] }] }.
Create 3-6 segments. Ensure every contact appears in exactly one segment.`,
        },
        {
          role: 'user',
          content: `Segment these contacts by ${criteria}:\n${JSON.stringify(contactSummary)}`,
        },
      ],
      response_format: { type: 'json_object' },
      temperature: 0.5,
    })

    const aiContent = response.choices[0]?.message?.content
    if (!aiContent) {
      return NextResponse.json(
        { error: 'Failed to generate segments' },
        { status: 500 }
      )
    }

    const result = JSON.parse(aiContent)

    // Save segmentation as an insight
    await prisma.aiInsight.create({
      data: {
        userId: user.id,
        type: 'segmentation',
        title: `Segmentation by ${criteria}`,
        description: `Contacts segmented into ${result.segments?.length || 0} groups by ${criteria}`,
        data: JSON.stringify(result),
      },
    })

    return NextResponse.json({
      ...result,
      criteria,
      generatedAt: new Date().toISOString(),
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues }, { status: 400 })
    }
    return handleApiError(error)
  }
}
