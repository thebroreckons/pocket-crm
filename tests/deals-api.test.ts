import { describe, it, expect, vi, beforeEach } from 'vitest'

// Mock prisma — vi.hoisted to avoid hoisting issues
const { mockPrisma } = vi.hoisted(() => ({
  mockPrisma: {
    contact: {
      findFirst: vi.fn(),
    },
    deal: {
      findMany: vi.fn(),
      findFirst: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
  },
}))

vi.mock('@/lib/prisma', () => ({
  prisma: mockPrisma,
}))

const mockGetAuthUser = vi.fn()
vi.mock('@/lib/api-helpers', () => ({
  getAuthUser: mockGetAuthUser,
  handleApiError: vi.fn((error: unknown) => {
    if (error instanceof Error && error.message === 'UNAUTHORIZED') {
      return Response.json({ error: 'Unauthorized' }, { status: 401 })
    }
    return Response.json({ error: 'Internal server error' }, { status: 500 })
  }),
}))

import { GET, POST } from '@/app/api/deals/route'
import { GET as GET_BY_ID, PATCH, DELETE } from '@/app/api/deals/[id]/route'

const mockUser = { id: 'user-123', email: 'test@example.com', name: 'Test User' }

function mockRequest(url = 'http://localhost/api/deals', body?: unknown): Request {
  const req = new Request(url, {
    method: body ? 'POST' : 'GET',
    body: body ? JSON.stringify(body) : undefined,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
  })
  return req
}

describe('Deals API - GET /api/deals', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockGetAuthUser.mockResolvedValue(mockUser)
  })

  it('returns deals for the authenticated user', async () => {
    const mockDeals = [
      {
        id: 'deal-1',
        name: 'Big Contract',
        value: 50000,
        stage: 'proposal',
        contact: { id: 'c-1', firstName: 'John', lastName: 'Doe', company: 'ACME' },
        _count: { activities: 3 },
      },
    ]
    mockPrisma.deal.findMany.mockResolvedValue(mockDeals)

    const res = await GET(mockRequest() as any)
    const data = await res.json()

    expect(res.status).toBe(200)
    expect(data).toEqual(mockDeals)
    expect(mockPrisma.deal.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ userId: mockUser.id }),
      })
    )
  })

  it('filters deals by stage', async () => {
    mockPrisma.deal.findMany.mockResolvedValue([])

    await GET(mockRequest('http://localhost/api/deals?stage=lead') as any)

    expect(mockPrisma.deal.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          userId: mockUser.id,
          stage: 'lead',
        }),
      })
    )
  })
})

describe('Deals API - POST /api/deals', () => {
  const mockContact = {
    id: 'contact-1',
    firstName: 'Jane',
    lastName: 'Smith',
    userId: mockUser.id,
  }

  const validDeal = {
    contactId: 'contact-1',
    name: 'Enterprise Deal',
    value: 75000,
    stage: 'qualified' as const,
    probability: 60,
  }

  beforeEach(() => {
    vi.clearAllMocks()
    mockGetAuthUser.mockResolvedValue(mockUser)
    mockPrisma.contact.findFirst.mockResolvedValue(mockContact)
  })

  it('creates a deal with valid data', async () => {
    const created = {
      id: 'deal-new',
      ...validDeal,
      userId: mockUser.id,
      contact: { id: 'contact-1', firstName: 'Jane', lastName: 'Smith', company: null },
    }
    mockPrisma.deal.create.mockResolvedValue(created)

    const res = await POST(mockRequest('http://localhost/api/deals', validDeal) as any)
    const data = await res.json()

    expect(res.status).toBe(201)
    expect(data.id).toBe('deal-new')
    expect(mockPrisma.contact.findFirst).toHaveBeenCalledWith({
      where: { id: 'contact-1', userId: mockUser.id },
    })
    expect(mockPrisma.deal.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          name: 'Enterprise Deal',
          value: 75000,
          userId: mockUser.id,
        }),
      })
    )
  })

  it('returns 404 if contact does not exist', async () => {
    mockPrisma.contact.findFirst.mockResolvedValue(null)

    const res = await POST(mockRequest('http://localhost/api/deals', validDeal) as any)
    const data = await res.json()

    expect(res.status).toBe(404)
    expect(data.error).toBe('Contact not found')
  })

  it('returns 400 when deal name is missing', async () => {
    const invalid = { ...validDeal, name: '' }

    const res = await POST(mockRequest('http://localhost/api/deals', invalid) as any)
    const data = await res.json()

    expect(res.status).toBe(400)
    expect(data.error).toBeDefined()
  })

  it('returns 400 when contactId is missing', async () => {
    const invalid = { name: 'No Contact Deal' }

    const res = await POST(mockRequest('http://localhost/api/deals', invalid) as any)
    const data = await res.json()

    expect(res.status).toBe(400)
    expect(data.error).toBeDefined()
  })

  it('defaults stage to lead when not provided', async () => {
    const dealWithoutStage = { contactId: 'contact-1', name: 'Default Stage Deal' }
    mockPrisma.deal.create.mockResolvedValue({
      id: 'deal-2',
      ...dealWithoutStage,
      userId: mockUser.id,
      stage: 'lead',
      contact: { id: 'contact-1', firstName: 'Jane', lastName: 'Smith', company: null },
    })

    const res = await POST(mockRequest('http://localhost/api/deals', dealWithoutStage) as any)

    expect(res.status).toBe(201)
  })

  it('validates min value of 0', async () => {
    const negativeDeal = { ...validDeal, value: -100 }

    const res = await POST(mockRequest('http://localhost/api/deals', negativeDeal) as any)
    const data = await res.json()

    expect(res.status).toBe(400)
    expect(data.error).toBeDefined()
  })
})

describe('Deals API - PATCH /api/deals/[id] (stage transitions)', () => {
  const existingDeal = {
    id: 'deal-1',
    contactId: 'contact-1',
    name: 'Existing Deal',
    value: 50000,
    stage: 'lead',
    userId: mockUser.id,
  }

  beforeEach(() => {
    vi.clearAllMocks()
    mockGetAuthUser.mockResolvedValue(mockUser)
    mockPrisma.deal.findFirst.mockResolvedValue(existingDeal)
  })

  it('transitions deal from lead to qualified', async () => {
    mockPrisma.deal.update.mockResolvedValue({
      ...existingDeal,
      stage: 'qualified',
      contact: { id: 'contact-1', firstName: 'Jane', lastName: 'Smith', company: null },
    })

    const res = await PATCH(
      mockRequest('http://localhost/api/deals/deal-1', { stage: 'qualified' }) as any,
      { params: { id: 'deal-1' } }
    )
    const data = await res.json()

    expect(res.status).toBe(200)
    expect(data.stage).toBe('qualified')
    expect(mockPrisma.deal.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 'deal-1' },
        data: expect.objectContaining({ stage: 'qualified' }),
      })
    )
  })

  it('transitions deal to closed_won', async () => {
    mockPrisma.deal.update.mockResolvedValue({
      ...existingDeal,
      stage: 'closed_won',
      contact: { id: 'contact-1', firstName: 'Jane', lastName: 'Smith', company: null },
    })

    const res = await PATCH(
      mockRequest('http://localhost/api/deals/deal-1', { stage: 'closed_won' }) as any,
      { params: { id: 'deal-1' } }
    )

    expect(res.status).toBe(200)
    const data = await res.json()
    expect(data.stage).toBe('closed_won')
  })

  it('rejects invalid stage values', async () => {
    const res = await PATCH(
      mockRequest('http://localhost/api/deals/deal-1', { stage: 'invalid_stage' }) as any,
      { params: { id: 'deal-1' } }
    )
    const data = await res.json()

    expect(res.status).toBe(400)
    expect(data.error).toBeDefined()
  })

  it('updates deal value', async () => {
    mockPrisma.deal.update.mockResolvedValue({
      ...existingDeal,
      value: 100000,
      contact: { id: 'contact-1', firstName: 'Jane', lastName: 'Smith', company: null },
    })

    const res = await PATCH(
      mockRequest('http://localhost/api/deals/deal-1', { value: 100000 }) as any,
      { params: { id: 'deal-1' } }
    )
    const data = await res.json()

    expect(res.status).toBe(200)
    expect(data.value).toBe(100000)
  })

  it('rejects negative deal value', async () => {
    const res = await PATCH(
      mockRequest('http://localhost/api/deals/deal-1', { value: -500 }) as any,
      { params: { id: 'deal-1' } }
    )
    const data = await res.json()

    expect(res.status).toBe(400)
    expect(data.error).toBeDefined()
  })

  it('returns 404 when deal not found', async () => {
    mockPrisma.deal.findFirst.mockResolvedValue(null)

    const res = await PATCH(
      mockRequest('http://localhost/api/deals/deal-1', { stage: 'qualified' }) as any,
      { params: { id: 'nonexistent' } }
    )
    const data = await res.json()

    expect(res.status).toBe(404)
    expect(data.error).toBe('Deal not found')
  })
})

describe('Deals API - GET /api/deals/[id]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockGetAuthUser.mockResolvedValue(mockUser)
  })

  it('returns a single deal by id', async () => {
    const deal = {
      id: 'deal-1',
      name: 'Big Contract',
      value: 50000,
      stage: 'proposal',
      userId: mockUser.id,
      contact: { id: 'c-1', firstName: 'John', lastName: 'Doe' },
      activities: [],
    }
    mockPrisma.deal.findFirst.mockResolvedValue(deal)

    const res = await GET_BY_ID(mockRequest() as any, { params: { id: 'deal-1' } })
    const data = await res.json()

    expect(res.status).toBe(200)
    expect(data).toEqual(deal)
    expect(mockPrisma.deal.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 'deal-1', userId: mockUser.id },
      })
    )
  })

  it('returns 404 when deal not found', async () => {
    mockPrisma.deal.findFirst.mockResolvedValue(null)

    const res = await GET_BY_ID(mockRequest() as any, { params: { id: 'nonexistent' } })
    const data = await res.json()

    expect(res.status).toBe(404)
    expect(data.error).toBe('Deal not found')
  })
})

describe('Deals API - DELETE /api/deals/[id]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockGetAuthUser.mockResolvedValue(mockUser)
  })

  it('deletes a deal', async () => {
    mockPrisma.deal.findFirst.mockResolvedValue({ id: 'deal-1', userId: mockUser.id })
    mockPrisma.deal.delete.mockResolvedValue({ id: 'deal-1' })

    const res = await DELETE(mockRequest() as any, { params: { id: 'deal-1' } })
    const data = await res.json()

    expect(res.status).toBe(200)
    expect(data.success).toBe(true)
  })

  it('returns 404 when deleting non-existent deal', async () => {
    mockPrisma.deal.findFirst.mockResolvedValue(null)

    const res = await DELETE(mockRequest() as any, { params: { id: 'nonexistent' } })
    const data = await res.json()

    expect(res.status).toBe(404)
    expect(data.error).toBe('Deal not found')
  })
})
