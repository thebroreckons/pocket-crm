import { describe, it, expect, vi, beforeEach } from 'vitest'

// Mock next-auth before importing the module under test
vi.mock('next-auth', () => ({
  getServerSession: vi.fn(),
}))

// Mock next/server
vi.mock('next/server', () => {
  const jsonResponse = (body: unknown, init?: { status?: number }) => {
    return {
      json: () => Promise.resolve(body),
      status: init?.status ?? 200,
      headers: new Map(),
    }
  }
  return {
    NextResponse: {
      json: vi.fn((body: unknown, init?: { status?: number }) =>
        jsonResponse(body, init)
      ),
    },
  }
})

import { getServerSession } from 'next-auth'
import { getAuthUser, handleApiError } from '@/lib/api-helpers'
import { NextResponse } from 'next/server'

describe('getAuthUser', () => {
  const mockUser = {
    id: 'user-123',
    email: 'test@example.com',
    name: 'Test User',
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('returns the user when session exists with a user', async () => {
    vi.mocked(getServerSession).mockResolvedValue({ user: mockUser })
    const user = await getAuthUser()
    expect(user).toEqual(mockUser)
  })

  it('throws UNAUTHORIZED when session is null', async () => {
    vi.mocked(getServerSession).mockResolvedValue(null)
    await expect(getAuthUser()).rejects.toThrow('UNAUTHORIZED')
  })

  it('throws UNAUTHORIZED when session has no user', async () => {
    vi.mocked(getServerSession).mockResolvedValue({ user: null } as any)
    await expect(getAuthUser()).rejects.toThrow('UNAUTHORIZED')
  })

  it('calls getServerSession with authOptions', async () => {
    vi.mocked(getServerSession).mockResolvedValue({ user: mockUser })
    await getAuthUser()
    expect(getServerSession).toHaveBeenCalledTimes(1)
  })
})

describe('handleApiError', () => {
  it('returns 401 for UNAUTHORIZED errors', () => {
    const error = new Error('UNAUTHORIZED')
    handleApiError(error)
    expect(NextResponse.json).toHaveBeenCalledWith(
      { error: 'Unauthorized' },
      { status: 401 }
    )
  })

  it('returns 500 for generic errors', () => {
    const error = new Error('Something went wrong')
    handleApiError(error)
    expect(NextResponse.json).toHaveBeenCalledWith(
      { error: 'Internal server error' },
      { status: 500 }
    )
  })

  it('returns 500 for non-Error thrown values', () => {
    handleApiError('plain string error')
    expect(NextResponse.json).toHaveBeenCalledWith(
      { error: 'Internal server error' },
      { status: 500 }
    )
  })

  it('returns 500 for null errors', () => {
    handleApiError(null)
    expect(NextResponse.json).toHaveBeenCalledWith(
      { error: 'Internal server error' },
      { status: 500 }
    )
  })
})
