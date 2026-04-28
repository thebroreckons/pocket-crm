import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import Stripe from 'stripe'
import { getAuthUser, handleApiError } from '@/lib/api-helpers'

const checkoutSchema = z.object({
  plan: z.enum(['starter', 'pro', 'business']),
})

const PLAN_PRICE_MAP: Record<string, string> = {
  starter: process.env.STRIPE_PRICE_STARTER || 'price_starter',
  pro: process.env.STRIPE_PRICE_PRO || 'price_pro',
  business: process.env.STRIPE_PRICE_BUSINESS || 'price_business',
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser()
    const body = await request.json()
    const { plan } = checkoutSchema.parse(body)

    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '')

    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      payment_method_types: ['card'],
      line_items: [
        {
          price: PLAN_PRICE_MAP[plan],
          quantity: 1,
        },
      ],
      metadata: {
        userId: user.id,
        plan,
      },
      success_url: `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/dashboard?checkout=success`,
      cancel_url: `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/dashboard?checkout=cancel`,
    })

    return NextResponse.json({ url: session.url })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues }, { status: 400 })
    }
    return handleApiError(error)
  }
}
