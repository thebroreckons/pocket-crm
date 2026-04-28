import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'

export async function getAuthUser() {
  const session = await auth()
  if (!session?.user) throw new Error('UNAUTHORIZED')
  return session.user as { id: string; email: string; name?: string }
}

export function handleApiError(error: unknown) {
  if (error instanceof Error && error.message === 'UNAUTHORIZED') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  console.error(error)
  return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
}
