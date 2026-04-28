import { describe, it, expect, vi, beforeEach } from 'vitest'

// Mock prisma — vi.hoisted to avoid hoisting issues
const { mockPrisma } = vi.hoisted(() => ({
  mockPrisma: {
    contact: {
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

// Mock getAuthUser and handleApiError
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

// We'll test the core business logic by importing and calling the route handlers
// The route handlers use NextRequest/NextResponse which we partially mock
import { GET, POST } from '@/app/api/contacts/route'
import { GET as GET_BY_ID, PATCH, DELETE } from '@/app/api/contacts/[id]/route'

const mockUser = { id: 'user-123', email: 'test@example.com', name: 'Test User' }

// Helper to create a mock NextRequest
function mockRequest(url = 'http://localhost/api/contacts', body?: unknown): Request {
  const req = new Request(url, {
    method: body ? 'POST' : 'GET',
    body: body ? JSON.stringify(body) : undefined,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
  })
  return req
}

describe('Contacts API - GET /api/contacts', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockGetAuthUser.mockResolvedValue(mockUser)
  })

  it('returns contacts for the authenticated user', async () => {
    const mockContacts = [
      {
        id: 'contact-1',
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        deals: [],
        _count: { activities: 0 },
        updatedAt: new Date().toISOString(),
      },
    ]
    mockPrisma.contact.findMany.mockResolvedValue(mockContacts)

    const res = await GET(mockRequest() as any)
    const data = await res.json()

    expect(res.status).toBe(200)
    expect(data).toEqual(mockContacts)
    expect(mockGetAuthUser).toHaveBeenCalled()
    expect(mockPrisma.contact.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ userId: mockUser.id }),
      })
    )
  })

  it('filters contacts by search query', async () => {
    mockPrisma.contact.findMany.mockResolvedValue([])

    await GET(mockRequest('http://localhost/api/contacts?search=acme') as any)

    expect(mockPrisma.contact.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          userId: mockUser.id,
          OR: expect.arrayContaining([
            { firstName: { contains: 'acme' } },
            { lastName: { contains: 'acme' } },
            { email: { contains: 'acme' } },
            { company: { contains: 'acme' } },
          ]),
        }),
      })
    )
  })

  it('returns 401 if user is not authenticated', async () => {
    mockGetAuthUser.mockRejectedValue(new Error('UNAUTHORIZED'))

    const res = await GET(mockRequest() as any)
    const data = await res.json()

    expect(res.status).toBe(401)
    expect(data.error).toBe('Unauthorized')
  })
})

describe('Contacts API - POST /api/contacts', () => {
  const validContact = {
    firstName: 'Jane',
    lastName: 'Smith',
    email: 'jane@example.com',
    phone: '555-0100',
    company: 'ACME Corp',
    title: 'CEO',
    tags: ['vip', 'enterprise'],
    notes: 'Key decision maker',
  }

  beforeEach(() => {
    vi.clearAllMocks()
    mockGetAuthUser.mockResolvedValue(mockUser)
  })

  it('creates a contact with valid data', async () => {
    const created = { id: 'new-contact', ...validContact, userId: mockUser.id }
    mockPrisma.contact.create.mockResolvedValue(created)

    const res = await POST(mockRequest('http://localhost/api/contacts', validContact) as any)
    const data = await res.json()

    expect(res.status).toBe(201)
    expect(data.id).toBe('new-contact')
    expect(mockPrisma.contact.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          firstName: validContact.firstName,
          lastName: validContact.lastName,
          userId: mockUser.id,
          tags: JSON.stringify(validContact.tags),
        }),
      })
    )
  })

  it('returns 400 when first name is missing', async () => {
    const invalid = { ...validContact, firstName: '' }

    const res = await POST(mockRequest('http://localhost/api/contacts', invalid) as any)
    const data = await res.json()

    expect(res.status).toBe(400)
    expect(data.error).toBeDefined()
  })

  it('returns 400 when last name is missing', async () => {
    const invalid = { ...validContact, lastName: '' }

    const res = await POST(mockRequest('http://localhost/api/contacts', invalid) as any)
    const data = await res.json()

    expect(res.status).toBe(400)
    expect(data.error).toBeDefined()
  })

  it('returns 400 when email is invalid format', async () => {
    const invalid = { ...validContact, email: 'not-an-email' }

    const res = await POST(mockRequest('http://localhost/api/contacts', invalid) as any)
    const data = await res.json()

    expect(res.status).toBe(400)
    expect(data.error).toBeDefined()
  })

  it('creates contact without optional fields', async () => {
    const minimal = { firstName: 'Min', lastName: 'User' }
    mockPrisma.contact.create.mockResolvedValue({ id: 'c-1', ...minimal, userId: mockUser.id })

    const res = await POST(mockRequest('http://localhost/api/contacts', minimal) as any)
    const data = await res.json()

    expect(res.status).toBe(201)
    expect(mockPrisma.contact.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          tags: '[]',
          customFields: '{}',
        }),
      })
    )
  })
})

describe('Contacts API - GET /api/contacts/[id]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockGetAuthUser.mockResolvedValue(mockUser)
  })

  it('returns a single contact by id', async () => {
    const contact = {
      id: 'contact-1',
      firstName: 'John',
      lastName: 'Doe',
      userId: mockUser.id,
      deals: [],
      activities: [],
    }
    mockPrisma.contact.findFirst.mockResolvedValue(contact)

    const res = await GET_BY_ID(mockRequest() as any, { params: { id: 'contact-1' } })
    const data = await res.json()

    expect(res.status).toBe(200)
    expect(data).toEqual(contact)
    expect(mockPrisma.contact.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 'contact-1', userId: mockUser.id },
      })
    )
  })

  it('returns 404 when contact not found', async () => {
    mockPrisma.contact.findFirst.mockResolvedValue(null)

    const res = await GET_BY_ID(mockRequest() as any, { params: { id: 'nonexistent' } })
    const data = await res.json()

    expect(res.status).toBe(404)
    expect(data.error).toBe('Contact not found')
  })

  it('does not return another user\'s contact', async () => {
    // Our query already scopes by userId, so findFirst returns null
    mockPrisma.contact.findFirst.mockResolvedValue(null)

    const res = await GET_BY_ID(mockRequest() as any, { params: { id: 'other-user-contact' } })
    const data = await res.json()

    expect(res.status).toBe(404)
    expect(data.error).toBe('Contact not found')
  })
})

describe('Contacts API - DELETE /api/contacts/[id]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockGetAuthUser.mockResolvedValue(mockUser)
  })

  it('deletes a contact', async () => {
    mockPrisma.contact.findFirst.mockResolvedValue({ id: 'contact-1', userId: mockUser.id })
    mockPrisma.contact.delete.mockResolvedValue({ id: 'contact-1' })

    const res = await DELETE(mockRequest() as any, { params: { id: 'contact-1' } })
    const data = await res.json()

    expect(res.status).toBe(200)
    expect(data.success).toBe(true)
    expect(mockPrisma.contact.delete).toHaveBeenCalledWith({ where: { id: 'contact-1' } })
  })

  it('returns 404 when deleting non-existent contact', async () => {
    mockPrisma.contact.findFirst.mockResolvedValue(null)

    const res = await DELETE(mockRequest() as any, { params: { id: 'nonexistent' } })
    const data = await res.json()

    expect(res.status).toBe(404)
    expect(data.error).toBe('Contact not found')
  })
})
