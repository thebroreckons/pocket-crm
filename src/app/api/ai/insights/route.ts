import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import OpenAI from 'openai'
import { prisma } from '@/lib/prisma'
import { getAuthUser, handleApiError } from '@/lib/api-helpers'

const insightRequestSchema = z.object({
  includeContacts: z.boolean().optional(),
  includeDeals: z.boolean().optional(),
  maxContacts: z.number().min(10).max(500).optional(),
})

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser()
    const body = await request.json()
    const { includeContacts = true, includeDeals = true, maxContacts = 100 } =
      insightRequestSchema.parse(body)

    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: 'OpenAI API key not configured' },
        { status: 500 }
      )
    }

    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

    // Gather user data
    let contacts: any[] = []
    let deals: any[] = []

    if (includeContacts) {
      contacts = await prisma.contact.findMany({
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
          _count: { select: { deals: true, activities: true } },
        },
      })
    }

    if (includeDeals) {
      deals = await prisma.deal.findMany({
        where: { userId: user.id },
        take: maxContacts,
        orderBy: { updatedAt: 'desc' },
        select: {
          id: true,
          name: true,
          value: true,
          stage: true,
          probability: true,
          expectedClose: true,
          createdAt: true,
          contact: { select: { firstName: true, lastName: true, company: true } },
        },
      })
    }

    // Build the prompt
    const dataSummary = {
      totalContacts: contacts.length,
      totalDeals: deals.length,
      totalDealValue: deals.reduce((sum, d) => sum + d.value, 0),
      dealsByStage: deals.reduce<Record<string, number>>((acc, d) => {
        acc[d.stage] = (acc[d.stage] || 0) + 1
        return acc
      }, {}),
      contacts,
      deals,
    }

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content:
            'You are a CRM analytics assistant. Analyze the provided CRM data and generate actionable insights. Return a JSON object with the following structure: { "insights": [{"type": "opportunity"|"warning"|"recommendation"|"segmentation", "title": "...", "description": "...", "priority": "high"|"medium"|"low"}], "summary": "..." }',
        },
        {
          role: 'user',
          content: `Analyze this CRM data and provide insights:\n${JSON.stringify(dataSummary, null, 2)}`,
        },
      ],
      response_format: { type: 'json_object' },
      temperature: 0.7,
    })

    const aiContent = response.choices[0]?.message?.content
    if (!aiContent) {
      return NextResponse.json(
        { error: 'Failed to generate insights' },
        { status: 500 }
      )
    }

    const insights = JSON.parse(aiContent)

    // Save insights to database
    const savedInsights = []
    for (const insight of insights.insights || []) {
      const saved = await prisma.aiInsight.create({
        data: {
          userId: user.id,
          type: insight.type || 'recommendation',
          title: insight.title,
          description: insight.description,
          data: JSON.stringify(insight),
        },
      })
      savedInsights.push(saved)
    }

    return NextResponse.json({
      generatedAt: new Date().toISOString(),
      summary: insights.summary,
      insights: savedInsights,
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues }, { status: 400 })
    }
    return handleApiError(error)
  }
}
